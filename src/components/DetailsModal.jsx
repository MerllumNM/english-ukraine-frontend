import React, { useEffect, useRef, useState } from 'react';
import SavedButton from './SavedButton.jsx';
import CourseReviewsPanel from './CourseReviewsPanel.jsx';
import RatingStars from './RatingStars.jsx';
import { createReview, getTeacherReviews } from '../services/reviewService.js';
import { bookTrialLesson } from '../services/trialLessonService.js';
import {
  calculateCheckoutSummary,
  initiateCoursePayment,
  validatePromoCode
} from '../services/paymentService.js';

const UAH_RATE = 45;

function getLocalized(value, language) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value[language] || value.uk || value.en || '';
}

function formatModalPrice(eurAmount, isCourse, language, t) {
  if (eurAmount == null || Number.isNaN(Number(eurAmount))) {
    return (t && t.priceNotAvailable) || 'Ціна за запитом';
  }
  const period = isCourse
    ? (language === 'en' ? '/ month' : ((t && t.perMonth) || '/ міс'))
    : (language === 'en' ? '/ lesson' : ((t && t.perLesson) || '/ урок'));
  if (language === 'en') {
    return `${Number(eurAmount)} € ${period}`;
  }
  const uah = Math.round((Number(eurAmount) * UAH_RATE) / 10) * 10;
  return `${uah.toLocaleString('uk-UA')} грн ${period}`;
}

function formatReviewDate(date, language) {
  if (!date) return '';
  return new Intl.DateTimeFormat(language === 'uk' ? 'uk-UA' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date(date));
}

function ListSection({ title, items }) {
  const listItems = Array.isArray(items)
    ? items
    : (items && typeof items === 'object' ? items.uk || items.en || [] : []);
  if (!listItems?.length) return null;
  return (
    <section className="details-section">
      <h3>{title}</h3>
      <ul>{listItems.map((item, index) => <li key={typeof item === 'string' ? item : index}>{item}</li>)}</ul>
    </section>
  );
}

export default function DetailsModal({
  type,
  item,
  language,
  t,
  isSaved,
  onToggleSaved,
  onClose,
  onNavigate,
  user,
  onRequestAuth,
  focusReview = false
}) {
  const dialogRef = useRef(null);
  const firstStarRef = useRef(null);
  const toastTimerRef = useRef(null);

  const [toastText, setToastText] = useState('');
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [reviewMessage, setReviewMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showCheckout, setShowCheckout] = useState(false);
  const [planMonths, setPlanMonths] = useState(1);
  const [studentName, setStudentName] = useState(user?.name || '');
  const [studentEmail, setStudentEmail] = useState(user?.email || '');
  const [studentPhone, setStudentPhone] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [promoStatus, setPromoStatus] = useState({ valid: false, discountRate: 0, message: '' });
  const [checkoutError, setCheckoutError] = useState('');
  const [isPaying, setIsPaying] = useState(false);
  const [paymentReceipt, setPaymentReceipt] = useState(null);

  const [trialDate, setTrialDate] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [trialTimeSlot, setTrialTimeSlot] = useState('18:00');
  const [trialFormat, setTrialFormat] = useState('Online');
  const [trialNote, setTrialNote] = useState('');
  const [trialMessage, setTrialMessage] = useState(null);

  const [liveRating, setLiveRating] = useState(typeof item.rating === 'number' ? item.rating : 5.0);
  const [reviewsCount, setReviewsCount] = useState(item.reviewsCount || 0);
  const [teacherReviews, setTeacherReviews] = useState([]);

  const title = getLocalized(type === 'course' ? item.title : item.name, language);
  const description = getLocalized(item.description, language);
  const fullDescription = getLocalized(item.fullDescription || item.description, language);
  const specialty = getLocalized(item.specialty, language);
  const category = getLocalized(item.category, language);
  const audience = getLocalized(item.audience, language);
  const duration = getLocalized(item.duration, language);
  const format = getLocalized(item.format, language);

  const price = type === 'course' ? item.price : item.hourlyRate;
  const formattedPrice = formatModalPrice(price, type === 'course', language, t);
  const ratingVal = Number(liveRating || 0).toFixed(1);

  const checkoutSummary = calculateCheckoutSummary({
    baseEurPrice: item.price,
    planMonths,
    appliedPromoRate: promoStatus.valid ? promoStatus.discountRate : 0,
    language
  });

  useEffect(() => {
    if (user?.name) setStudentName((prev) => prev || user.name);
    if (user?.email) setStudentEmail((prev) => prev || user.email);
  }, [user]);

  function triggerToast(message) {
    setToastText(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastText(''), 2400);
  }

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();

    function closeOnEscape(event) {
      if (event.key === 'Escape') onClose();
    }

    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [onClose]);

  useEffect(() => {
    if (focusReview && type === 'teacher') {
      firstStarRef.current?.focus();
    }
  }, [focusReview, type]);

  useEffect(() => {
    if (type !== 'teacher' || !item?.id) return;
    let active = true;

    async function loadTeacherReviews() {
      try {
        const res = await getTeacherReviews(item.id);
        if (!active) return;
        const list = Array.isArray(res) ? res : res?.data || [];
        setTeacherReviews(list);
        if (res?.ratingStats) {
          setLiveRating(res.ratingStats.averageRating || item.rating || 5.0);
          setReviewsCount(res.ratingStats.reviewsCount || list.length);
        }
      } catch {
        // Ігноруємо, якщо відгуків ще немає
      }
    }

    loadTeacherReviews();
    return () => { active = false; };
  }, [type, item]);

  function handleApplyPromo() {
    const checked = validatePromoCode(promoInput, language);
    setPromoStatus(checked);
  }

  async function handleToggleSavedWithToast() {
    if (!onToggleSaved) return;
    await onToggleSaved();
    if (user) {
      triggerToast(
        isSaved
          ? (language === 'en' ? 'Removed from saved' : 'Видалено зі збережених')
          : (language === 'en' ? 'Saved to profile' : 'Збережено у профіль')
      );
    }
  }

  async function handleConfirmOrder(event) {
    event.preventDefault();
    if (!user) {
      if (onRequestAuth) onRequestAuth();
      return;
    }

    setCheckoutError('');
    setIsPaying(true);

    try {
      const record = await initiateCoursePayment({
        user,
        course: item,
        courseTitle: title,
        planMonths,
        appliedPromoRate: promoStatus.valid ? promoStatus.discountRate : 0,
        promoCode: promoInput,
        studentName,
        studentEmail,
        studentPhone,
        language
      });

      setShowCheckout(false);
      setPaymentReceipt({
        orderId: record.orderId,
        amount: record.paidAmount,
        months: record.planMonths
      });
      triggerToast(language === 'en' ? 'Payment succeeded ✓' : 'Оплату зараховано ✓');
    } catch (err) {
      setCheckoutError(err.message || (language === 'en' ? 'Payment failed.' : 'Помилка оплати.'));
    } finally {
      setIsPaying(false);
    }
  }

  function handleBookTrial(event) {
    event.preventDefault();
    if (!user) {
      setTrialMessage({
        type: 'info',
        text: language === 'en' ? 'Sign in to book a trial lesson.' : 'Увійдіть в акаунт, щоб записатися на пробний урок.'
      });
      if (onRequestAuth) onRequestAuth();
      return;
    }

    try {
      const booked = bookTrialLesson({
        user,
        teacherId: item.id,
        teacherName: title || 'Викладач',
        date: trialDate,
        timeSlot: trialTimeSlot,
        format: trialFormat,
        note: trialNote
      });
      setTrialNote('');
      setTrialMessage({
        type: 'success',
        link: booked.meetingLink,
        text: language === 'en'
          ? 'Free trial lesson booked! Check your Profile.'
          : 'Безкоштовний пробний урок заброньовано! Посилання та деталі вже в профілі.'
      });
      triggerToast(language === 'en' ? 'Trial lesson booked ✓' : 'Записано на пробний урок ✓');
    } catch (err) {
      setTrialMessage({
        type: 'error',
        text: err.message || (language === 'en' ? 'Failed to book trial lesson.' : 'Не вдалося записатися.')
      });
    }
  }

  function goToProfile() {
    onClose();
    if (onNavigate) {
      onNavigate('/profile');
    } else {
      window.history.pushState({}, '', '/profile');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }

  async function submitReview(event) {
    event.preventDefault();
    if (!reviewRating) {
      setReviewMessage({ type: 'error', text: (t && t.reviewRatingRequired) || 'Оберіть рейтинг від 1 до 5 зірок.' });
      return;
    }
    if (!reviewText.trim()) {
      setReviewMessage({ type: 'error', text: (t && t.reviewTextRequired) || 'Напишіть текст відгуку.' });
      return;
    }
    if (!user) {
      setReviewMessage({ type: 'info', text: (t && t.reviewLoginRequired) || 'Увійдіть в акаунт для відправки відгуку.' });
      if (onRequestAuth) onRequestAuth();
      return;
    }

    setIsSubmitting(true);
    setReviewMessage(null);

    try {
      const result = await createReview({
        teacherId: type === 'teacher' ? item.id : null,
        courseId: type === 'course' ? item.id : null,
        teacherName: item.name || item.title,
        authorName: user.name || user.email || 'Студент',
        rating: reviewRating,
        text: reviewText
      });

      if (result?.updatedRating) {
        setLiveRating(result.updatedRating.averageRating);
        setReviewsCount(result.updatedRating.reviewsCount);
      }

      const createdEntry = {
        id: result?.data?.id || Date.now(),
        rating: reviewRating,
        comment: reviewText.trim(),
        createdAt: new Date().toISOString(),
        user: { name: user.name || user.email || 'Студент' }
      };
      setTeacherReviews((prev) => [createdEntry, ...prev]);

      setReviewRating(0);
      setReviewText('');
      setReviewMessage({ type: 'success', text: (t && t.reviewSubmitSuccess) || 'Відгук успішно додано!' });
      triggerToast(language === 'en' ? 'Review posted ✓' : 'Відгук додано ✓');
    } catch (error) {
      console.error('Unable to save review.', error);
      setReviewMessage({ type: 'error', text: error.message || (t && t.reviewSubmitError) || 'Не вдалося зберегти відгук.' });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="details-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="details-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="details-title"
        tabIndex="-1"
        ref={dialogRef}
      >
        <button className="details-close" type="button" aria-label={(t && t.closeDetails) || 'Закрити'} onClick={onClose}>×</button>
        <div className={`details-hero ${type === 'course' ? 'details-course-hero' : 'details-teacher-hero'}`}>
          {item.image && (
            <img
              src={item.image}
              alt=""
              onError={(event) => { event.currentTarget.style.display = 'none'; }}
            />
          )}
          <div className="details-heading">
            <p className="section-eyebrow">{type === 'course' ? item.school || 'L.e.v.e.l' : specialty || category}</p>
            <h2 id="details-title">{title}</h2>
            <div className="details-summary">
              {type === 'course' && <span>{(t && t.catalogLevel) || 'Рівень'}: {item.level || 'A1–C2'}</span>}
              <span>{type === 'course' ? category : item.level || 'A1–C2'}</span>
              <span className="details-rating">★ {ratingVal} {reviewsCount > 0 ? `(${reviewsCount})` : ''}</span>
              <span>{formattedPrice}</span>
            </div>
            <p>{description}</p>
          </div>
        </div>
        <div className="details-body">
          <div className="details-actions" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
            <SavedButton type={type} isSaved={isSaved} t={t} onToggle={handleToggleSavedWithToast} />
            {type === 'course' && (
              <button
                className="teacher-review-submit"
                type="button"
                onClick={() => {
                  if (!user && onRequestAuth) {
                    onRequestAuth();
                    return;
                  }
                  setShowCheckout((prev) => !prev);
                }}
              >
                {language === 'en' ? 'Buy course' : 'Купити курс'}
              </button>
            )}
          </div>

          {paymentReceipt && (
            <div
              className="teacher-review-message is-success lingo-pop-in"
              role="status"
              style={{ marginTop: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}
            >
              <div>
                <strong>{language === 'en' ? 'Payment confirmed ✓' : 'Оплату підтверджено ✓'}</strong>
                <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>
                  #{paymentReceipt.orderId} · {paymentReceipt.months} {language === 'en' ? 'month(s)' : 'міс.'} · {paymentReceipt.amount}
                </div>
              </div>
              <button type="button" className="secondary-button" onClick={goToProfile}>
                {language === 'en' ? 'Open Profile' : 'Відкрити профіль'}
              </button>
            </div>
          )}

          {type === 'course' && showCheckout && (
            <form
              className="teacher-review-form lingo-pop-in"
              onSubmit={handleConfirmOrder}
              style={{ marginTop: '1rem', padding: '1rem', borderRadius: '14px', border: '1px solid rgba(139, 168, 136, 0.4)' }}
            >
              <strong style={{ display: 'block', marginBottom: '0.65rem' }}>
                {language === 'en' ? 'Choose plan & details' : 'Оберіть тариф і дані покупця'}
              </strong>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
                <button
                  type="button"
                  className={planMonths === 1 ? 'teacher-review-submit' : 'secondary-button'}
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}
                  onClick={() => setPlanMonths(1)}
                >
                  {language === 'en' ? '1 month' : '1 місяць'}
                </button>
                <button
                  type="button"
                  className={planMonths === 3 ? 'teacher-review-submit' : 'secondary-button'}
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}
                  onClick={() => setPlanMonths(3)}
                >
                  {language === 'en' ? '3 months (-10%)' : '3 місяці (-10%)'}
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.6rem', marginBottom: '0.75rem' }}>
                <label style={{ display: 'grid', gap: '0.3rem', fontSize: '0.85rem' }}>
                  <span>{language === 'en' ? 'Full name' : 'Ім’я та прізвище'}</span>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    required
                  />
                </label>
                <label style={{ display: 'grid', gap: '0.3rem', fontSize: '0.85rem' }}>
                  <span>Email</span>
                  <input
                    type="email"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    required
                  />
                </label>
                <label style={{ display: 'grid', gap: '0.3rem', fontSize: '0.85rem' }}>
                  <span>{language === 'en' ? 'Phone (optional)' : 'Телефон (необов’язково)'}</span>
                  <input
                    type="tel"
                    value={studentPhone}
                    onChange={(e) => setStudentPhone(e.target.value)}
                    placeholder="+380..."
                  />
                </label>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder={language === 'en' ? 'Promo code' : 'Промокод'}
                  style={{ flex: '1 1 180px' }}
                />
                <button
                  type="button"
                  className="secondary-button"
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem' }}
                  onClick={handleApplyPromo}
                >
                  {language === 'en' ? 'Apply' : 'Перевірити'}
                </button>
              </div>

              <div style={{ fontSize: '0.78rem', opacity: 0.72, marginBottom: '0.55rem' }}>
                {language === 'en' ? 'Codes: 5OPKA, LINGO10, 42BRATUH' : 'Коди: 5OPKA, LINGO10, 42BRATUH'}
              </div>

              {promoStatus.message && (
                <p
                  className={`teacher-review-message ${promoStatus.valid ? 'is-success' : 'is-error'}`}
                  style={{ marginBottom: '0.75rem', fontSize: '0.85rem' }}
                >
                  {promoStatus.message}
                </p>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0.75rem 0', fontSize: '0.98rem' }}>
                <span>{language === 'en' ? 'Total:' : 'Разом до сплати:'}</span>
                <strong>{checkoutSummary.formattedTotal}</strong>
              </div>

              {checkoutError && (
                <p className="teacher-review-message is-error" role="alert" style={{ marginBottom: '0.75rem' }}>
                  {checkoutError}
                </p>
              )}

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button className="teacher-review-submit" type="submit" disabled={isPaying}>
                  {isPaying
                    ? (language === 'en' ? 'Creating order...' : 'Створення замовлення...')
                    : (language === 'en' ? `Pay ${checkoutSummary.formattedTotal}` : `Оплатити ${checkoutSummary.formattedTotal}`)}
                </button>
                <button className="secondary-button" type="button" onClick={() => setShowCheckout(false)}>
                  {language === 'en' ? 'Cancel' : 'Скасувати'}
                </button>
              </div>
            </form>
          )}

          <section className="details-section">
            <h3>{type === 'course' ? (t && t.aboutItem) || 'Про курс' : (t && t.aboutTeacher) || 'Про викладача'}</h3>
            <p>{fullDescription || description}</p>
          </section>
          <dl className="details-facts">
            {type === 'course' ? (
              <>
                <div><dt>{(t && t.catalogSchool) || 'Школа'}</dt><dd>{item.school || 'L.e.v.e.l'}</dd></div>
                <div><dt>{(t && t.catalogLevel) || 'Рівень'}</dt><dd>{item.level || 'A1–C2'}</dd></div>
                <div><dt>{(t && t.catalogCategory) || 'Категорія'}</dt><dd>{category}</dd></div>
                {duration && <div><dt>{(t && t.courseDuration) || 'Тривалість'}</dt><dd>{duration}</dd></div>}
                {format && <div><dt>{(t && t.courseFormat) || 'Формат'}</dt><dd>{format}</dd></div>}
                {item.lessonCount && <div><dt>{(t && t.courseLessons) || 'Занять'}</dt><dd>{item.lessonCount}</dd></div>}
                {item.price != null && <div><dt>{(t && t.catalogPrice) || 'Ціна'}</dt><dd>{formattedPrice}</dd></div>}
              </>
            ) : (
              <>
                <div><dt>{(t && t.teacherExperience) || 'Досвід'}</dt><dd>{item.experienceYears || 1} {(t && t.years) || 'р.'}</dd></div>
                {item.hourlyRate != null && <div><dt>{(t && t.catalogPrice) || 'Ціна'}</dt><dd>{formattedPrice}</dd></div>}
                <div><dt>{(t && t.catalogLevel) || 'Рівень'}</dt><dd>{item.level || 'A1–C2'}</dd></div>
                {format && <div><dt>{(t && t.teacherFormat) || 'Формат'}</dt><dd>{Array.isArray(format) ? format.join(', ') : format}</dd></div>}
              </>
            )}
          </dl>
          {type === 'course' ? (
            <>
              <ListSection title={(t && t.courseProgram) || 'Програма'} items={item.curriculum} />
              {audience && (
                <section className="details-section">
                  <h3>{(t && t.courseAudience) || 'Для кого'}</h3>
                  <p>{audience}</p>
                </section>
              )}
              <CourseReviewsPanel
                course={item}
                language={language}
                t={t}
                user={user}
                onRequestAuth={onRequestAuth}
              />
            </>
          ) : (
            <>
              <ListSection title={(t && t.teacherLanguages) || 'Мови викладання'} items={item.languages} />
              <ListSection title={(t && t.teacherSpecialties) || 'Спеціалізація'} items={item.specializations} />
              <ListSection title={(t && t.teacherEducation) || 'Освіта'} items={item.education} />

              <section className="details-section" aria-labelledby="trial-lesson-title">
                <h3 id="trial-lesson-title">
                  {language === 'en' ? 'Book a free trial lesson' : 'Записатися на безкоштовний пробний урок'}
                </h3>
                <form className="teacher-review-form" onSubmit={handleBookTrial}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem' }}>
                    <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.9rem' }}>
                      <span>{language === 'en' ? 'Date' : 'Дата'}</span>
                      <input
                        type="date"
                        value={trialDate}
                        onChange={(e) => setTrialDate(e.target.value)}
                        required
                      />
                    </label>
                    <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.9rem' }}>
                      <span>{language === 'en' ? 'Time' : 'Час'}</span>
                      <input
                        type="time"
                        value={trialTimeSlot}
                        onChange={(e) => setTrialTimeSlot(e.target.value)}
                        required
                      />
                    </label>
                    <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.9rem' }}>
                      <span>{language === 'en' ? 'Format' : 'Формат'}</span>
                      <select
                        value={trialFormat}
                        onChange={(e) => setTrialFormat(e.target.value)}
                      >
                        <option value="Online">{language === 'en' ? 'Online' : 'Онлайн'}</option>
                        <option value="Offline">{language === 'en' ? 'Offline' : 'Офлайн'}</option>
                      </select>
                    </label>
                  </div>
                  <label className="teacher-review-label" htmlFor="trial-lesson-note">
                    {language === 'en' ? 'Goal or note (optional)' : 'Ціль або примітка (необов’язково)'}
                  </label>
                  <input
                    id="trial-lesson-note"
                    type="text"
                    maxLength={200}
                    value={trialNote}
                    onChange={(e) => setTrialNote(e.target.value)}
                    placeholder={language === 'en' ? 'e.g. Speaking practice, B1' : 'Наприклад: розмовна практика, рівень B1'}
                  />
                  <div className="teacher-review-form-footer" style={{ marginTop: '0.75rem' }}>
                    <button className="teacher-review-submit" type="submit">
                      {language === 'en' ? 'Book free trial' : 'Записатися безкоштовно'}
                    </button>
                  </div>
                  {trialMessage && (
                    <div
                      className={`teacher-review-message is-${trialMessage.type} lingo-pop-in`}
                      role={trialMessage.type === 'error' ? 'alert' : 'status'}
                      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}
                    >
                      <span>{trialMessage.text}</span>
                      {trialMessage.type === 'success' && (
                        <button type="button" className="secondary-button" onClick={goToProfile}>
                          {language === 'en' ? 'Open Profile' : 'Відкрити профіль'}
                        </button>
                      )}
                    </div>
                  )}
                </form>
              </section>

              <section className="teacher-review-section" aria-labelledby="teacher-review-title">
                <h3 id="teacher-review-title">{(t && t.rateTeacher) || 'Оцінити викладача'}</h3>
                <form className="teacher-review-form" onSubmit={submitReview}>
                  <RatingStars
                    rating={reviewRating}
                    onChange={(nextRating) => {
                      setReviewRating(nextRating);
                      setReviewMessage(null);
                    }}
                    t={t}
                    firstStarRef={firstStarRef}
                  />
                  <label className="teacher-review-label" htmlFor="teacher-review-text">{(t && t.reviewTextLabel) || 'Ваш відгук'}</label>
                  <textarea
                    id="teacher-review-text"
                    value={reviewText}
                    maxLength={1000}
                    rows={4}
                    aria-required="true"
                    onChange={(event) => {
                      setReviewText(event.target.value);
                      setReviewMessage(null);
                    }}
                  />
                  <div className="teacher-review-form-footer">
                    <span className="teacher-review-count">{reviewText.length}/1000</span>
                    <button className="teacher-review-submit" type="submit" disabled={isSubmitting}>
                      {isSubmitting ? ((t && t.submitting) || 'Відправка...') : ((t && t.submitReview) || 'Надіслати')}
                    </button>
                  </div>
                  {reviewMessage && (
                    <p className={`teacher-review-message is-${reviewMessage.type} lingo-pop-in`} role={reviewMessage.type === 'error' ? 'alert' : 'status'}>
                      {reviewMessage.text}
                    </p>
                  )}
                </form>

                {teacherReviews.length > 0 && (
                  <div className="course-reviews-list" style={{ marginTop: '1.25rem' }}>
                    {teacherReviews.map((rev, idx) => {
                      const author = rev.user?.name || rev.authorName || 'Студент';
                      const rating = Number(rev.rating) || 5;
                      const dateStr = formatReviewDate(rev.createdAt || rev.date, language);
                      return (
                        <article className="course-review-card" key={rev.id || idx}>
                          <div className="course-review-card-heading">
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                              <span className="review-avatar" style={{ width: '28px', height: '28px', fontSize: '0.85rem' }} aria-hidden="true">
                                {author.charAt(0).toUpperCase()}
                              </span>
                              <strong>{author}</strong>
                            </span>
                            {dateStr && <time>{dateStr}</time>}
                          </div>
                          <div className="review-stars">
                            {Array.from({ length: 5 }, (_, index) => (
                              <span className={index < rating ? 'is-filled' : ''} key={index} aria-hidden="true">★</span>
                            ))}
                          </div>
                          <p>{rev.comment || rev.text}</p>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          )}
        </div>

        {toastText && (
          <div className="lingo-toast" role="status" aria-live="polite">
            <span className="lingo-toast-dot" aria-hidden="true"></span>
            <span>{toastText}</span>
          </div>
        )}
      </section>
    </div>
  );
}