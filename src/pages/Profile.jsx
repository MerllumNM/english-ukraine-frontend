import React, { useCallback, useEffect, useRef, useState } from 'react';
import teachers from '../data/teachers.js';
import courses from '../data/courses.js';
import TeacherDashboard from '../components/TeacherDashboard.jsx';
import { deleteReview, getReviews, subscribeToReviewChanges } from '../services/reviewService.js';
import { deleteCourseReview, getAllCourseReviews, subscribeToCourseReviewChanges } from '../services/courseReviewService.js';
import { cancelTrialLesson, getUserTrialLessons, subscribeToTrialLessonChanges } from '../services/trialLessonService.js';

const UAH_RATE = 45;
const ENROLLED_COURSES_KEY = 'lingo-enrolled-courses-v1';
const ENROLLED_COURSES_EVENT = 'lingo-enrolled-courses-updated';

function readEnrolledCourses(user) {
  if (!user) return [];
  try {
    const raw = window.localStorage.getItem(ENROLLED_COURSES_KEY);
    const list = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(list)) return [];
    const email = (user.email || '').trim().toLowerCase();
    const name = (user.name || '').trim().toLowerCase();
    return list.filter((item) => (
      (user.id && item.userId && String(item.userId) === String(user.id))
      || (email && item.userEmail && item.userEmail.toLowerCase() === email)
      || (name && item.userName && item.userName.toLowerCase() === name)
    ));
  } catch {
    return [];
  }
}

function removeEnrolledCourseById(entryId) {
  try {
    const raw = window.localStorage.getItem(ENROLLED_COURSES_KEY);
    const list = raw ? JSON.parse(raw) : [];
    const next = (Array.isArray(list) ? list : []).filter((item) => String(item.id) !== String(entryId));
    window.localStorage.setItem(ENROLLED_COURSES_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(ENROLLED_COURSES_EVENT));
  } catch (err) {
    console.error('Unable to remove enrolled course.', err);
  }
}

function getLocalized(value, language) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value[language] || value.uk || value.en || '';
}

function formatSavedPrice(eurAmount, isCourse, language, t) {
  if (eurAmount == null || Number.isNaN(Number(eurAmount))) return '';
  const suffix = isCourse ? (t.perMonth || '/ міс') : (t.perLesson || '/ урок');
  if (language === 'en') return `${Number(eurAmount)} € ${suffix}`;
  const uah = Math.round((Number(eurAmount) * UAH_RATE) / 10) * 10;
  return `${uah.toLocaleString('uk-UA')} грн ${suffix}`;
}

export default function Profile({
  user,
  t,
  language,
  onUpdateProfile,
  onToggleSavedTeacher,
  onToggleSavedCourse,
  teacherCourses = [],
  onNavigate,
  onLogout,
  onHome
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [error, setError] = useState('');
  const [savedError, setSavedError] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savedTab, setSavedTab] = useState('teachers');
  const [brokenImages, setBrokenImages] = useState({});
  const [userReviews, setUserReviews] = useState([]);
  const [trialLessons, setTrialLessons] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const fileInput = useRef(null);

  const savedTeachers = teachers.filter((teacher) => (user?.savedTeachers || []).includes(teacher.id));
  const allCourses = [...courses, ...teacherCourses];
  const savedCourses = allCourses.filter((course) => (user?.savedCourses || []).includes(course.id));

  const loadUserReviews = useCallback(async () => {
    if (!user) {
      setUserReviews([]);
      return;
    }

    const normalizedUserName = (user.name || '').trim().toLowerCase();

    try {
      const [teacherReviewsList, courseReviewsList] = await Promise.all([
        getReviews(),
        Promise.resolve(getAllCourseReviews())
      ]);

      const myTeacherReviews = (Array.isArray(teacherReviewsList) ? teacherReviewsList : [])
        .filter((rev) => {
          const revAuthor = (rev.user?.name || rev.authorName || '').trim().toLowerCase();
          return (rev.userId && rev.userId === user.id) || (normalizedUserName && revAuthor === normalizedUserName);
        })
        .map((rev) => {
          const foundTeacher = teachers.find((item) => String(item.id) === String(rev.teacherId));
          const targetName = getLocalized(rev.teacherName || foundTeacher?.name, language) || (language === 'en' ? 'Teacher' : 'Викладач');
          return {
            id: rev.id || `t-${rev.teacherId}-${rev.createdAt || rev.date}`,
            targetType: 'teacher',
            targetId: rev.teacherId,
            targetName,
            rating: Number(rev.rating) || 5,
            text: rev.comment || rev.text || '',
            date: rev.createdAt || rev.date || new Date().toISOString()
          };
        });

      const myCourseReviews = (Array.isArray(courseReviewsList) ? courseReviewsList : [])
        .filter((rev) => {
          const revAuthor = (rev.authorName || '').trim().toLowerCase();
          return normalizedUserName && revAuthor === normalizedUserName;
        })
        .map((rev) => {
          const foundCourse = [...courses, ...teacherCourses].find((item) => String(item.id) === String(rev.courseId));
          const targetName = getLocalized(foundCourse?.title, language) || (language === 'en' ? 'Course' : 'Курс');
          return {
            id: rev.id || `c-${rev.courseId}-${rev.date}`,
            targetType: 'course',
            targetId: rev.courseId,
            targetName,
            rating: Number(rev.rating) || 5,
            text: rev.text || '',
            date: rev.date || new Date().toISOString()
          };
        });

      const combined = [...myTeacherReviews, ...myCourseReviews].sort(
        (a, b) => Date.parse(b.date || 0) - Date.parse(a.date || 0)
      );

      setUserReviews(combined);
    } catch (loadErr) {
      console.error('Unable to load user reviews.', loadErr);
    }
  }, [user, language, teacherCourses]);

  const loadTrialLessons = useCallback(() => {
    setTrialLessons(getUserTrialLessons(user));
  }, [user]);

  const loadEnrolled = useCallback(() => {
    setEnrolledCourses(readEnrolledCourses(user));
  }, [user]);

  useEffect(() => {
    loadUserReviews();
    loadTrialLessons();
    loadEnrolled();
    const unsubTeachers = subscribeToReviewChanges(loadUserReviews);
    const unsubCourses = subscribeToCourseReviewChanges(loadUserReviews);
    const unsubTrials = subscribeToTrialLessonChanges(loadTrialLessons);
    window.addEventListener(ENROLLED_COURSES_EVENT, loadEnrolled);
    return () => {
      if (typeof unsubTeachers === 'function') unsubTeachers();
      if (typeof unsubCourses === 'function') unsubCourses();
      if (typeof unsubTrials === 'function') unsubTrials();
      window.removeEventListener(ENROLLED_COURSES_EVENT, loadEnrolled);
    };
  }, [loadUserReviews, loadTrialLessons, loadEnrolled]);

  async function saveName(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError(t.profileNameRequired);
      return;
    }
    setError('');
    setIsSaving(true);
    try {
      await onUpdateProfile({ name: name.trim() });
      setIsEditing(false);
    } catch (saveError) {
      setError(saveError.message || t.authGenericError);
    } finally {
      setIsSaving(false);
    }
  }

  async function changeAvatar(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError(t.profileAvatarTypeError);
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError(t.profileAvatarSizeError);
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        await onUpdateProfile({ avatar: reader.result });
        setError('');
      } catch (saveError) {
        setError(saveError.message || t.authGenericError);
      }
    };
    reader.onerror = () => setError(t.profileAvatarReadError);
    reader.readAsDataURL(file);
  }

  async function removeSavedTeacher(teacherId) {
    try {
      await onToggleSavedTeacher(teacherId);
      setSavedError('');
    } catch (saveError) {
      setSavedError(saveError.message || t.authGenericError);
    }
  }

  async function removeSavedCourse(courseId) {
    try {
      await onToggleSavedCourse(courseId);
      setSavedError('');
    } catch (saveError) {
      setSavedError(saveError.message || t.authGenericError);
    }
  }

  async function handleDeleteReview(review) {
    try {
      if (review.targetType === 'teacher') {
        await deleteReview(review.id);
      } else {
        deleteCourseReview(review.id);
      }
      setSavedError('');
    } catch (delError) {
      setSavedError(delError.message || t.authGenericError);
    }
  }

  function handleCancelTrialLesson(lessonId) {
    try {
      cancelTrialLesson(lessonId);
      setSavedError('');
    } catch (cancelErr) {
      setSavedError(cancelErr.message || t.authGenericError);
    }
  }

  async function handleCopyLink(id, link) {
    try {
      await navigator.clipboard?.writeText(link);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      setCopiedId(id);
    }
  }

  return (
    <main className="profile-page">
      <div className="profile-heading">
        <div>
          <p className="section-eyebrow">{t.profileEyebrow}</p>
          <h1>{t.profileTitle}</h1>
        </div>
        <button className="secondary-button" type="button" onClick={onHome}>{t.profileHome}</button>
      </div>

      <section className="profile-card" aria-label={t.profileDetails}>
        <div className="profile-avatar-wrap">
          {user?.avatar ? (
            <img className="profile-avatar" src={user.avatar} alt={t.profileAvatarAlt} />
          ) : (
            <span className="profile-avatar profile-avatar-placeholder" aria-hidden="true">
              {(user?.name?.[0] || 'U').toUpperCase()}
            </span>
          )}
          <button className="avatar-edit" type="button" onClick={() => fileInput.current?.click()}>{t.profileChangeAvatar}</button>
          <input ref={fileInput} className="visually-hidden" type="file" accept="image/*" onChange={changeAvatar} />
        </div>

        <div className="profile-details">
          {isEditing ? (
            <form className="profile-edit-form" onSubmit={saveName}>
              <label>
                {t.authName}
                <input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} required />
              </label>
              <div className="profile-actions">
                <button className="auth-submit" type="submit" disabled={isSaving}>{t.profileSave}</button>
                <button className="secondary-button" type="button" onClick={() => { setName(user?.name || ''); setIsEditing(false); }}>{t.profileCancel}</button>
              </div>
            </form>
          ) : (
            <>
              <h2>{user?.name}</h2>
              <p>{user?.email}</p>
              <button className="secondary-button" type="button" onClick={() => setIsEditing(true)}>{t.profileEdit}</button>
            </>
          )}
          {error && <p className="auth-error" role="alert">{error}</p>}
        </div>
      </section>

      {user?.role === 'teacher' && (
        <TeacherDashboard
          user={user}
          language={language}
          t={t}
          path="/teacher-dashboard"
          embedded
          onNavigate={onNavigate}
        />
      )}

      <section className="profile-section" aria-labelledby="trials-title">
        <h2 id="trials-title">
          {language === 'en' ? 'My trial lessons' : 'Мої пробні уроки'} ({trialLessons.length})
        </h2>
        {trialLessons.length ? (
          <div className="course-reviews-list">
            {trialLessons.map((lesson) => {
              const matchedTeacher = teachers.find((item) => String(item.id) === String(lesson.teacherId));
              const teacherName = getLocalized(matchedTeacher?.name, language) || lesson.teacherName;
              const imgSrc = matchedTeacher?.image || matchedTeacher?.avatarUrl;
              const showImg = imgSrc && !brokenImages[`tr-${lesson.id}`];
              const localizedFormat = lesson.format === 'Offline'
                ? (language === 'en' ? 'Offline' : 'Офлайн')
                : (language === 'en' ? 'Online' : 'Онлайн');

              return (
                <article className="course-review-card" key={lesson.id}>
                  <div className="course-review-card-heading">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                      {showImg ? (
                        <img
                          src={imgSrc}
                          alt={teacherName}
                          style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover', objectPosition: 'center 20%', flexShrink: 0 }}
                          onError={() => setBrokenImages((prev) => ({ ...prev, [`tr-${lesson.id}`]: true }))}
                        />
                      ) : (
                        <span className="review-avatar" style={{ width: '44px', height: '44px', flexShrink: 0 }} aria-hidden="true">
                          {(teacherName?.[0] || 'T').toUpperCase()}
                        </span>
                      )}
                      <span>
                        <strong>{teacherName}</strong>
                        <div style={{ fontSize: '0.85rem', opacity: 0.85 }}>
                          {lesson.date} · {lesson.timeSlot} · {localizedFormat} ·{' '}
                          <strong style={{ color: '#8BA888' }}>
                            {language === 'en' ? 'Free (30 min)' : 'Безкоштовний (30 хв)'}
                          </strong>
                        </div>
                        {lesson.format !== 'Offline' && lesson.meetingLink && (
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.35rem', fontSize: '0.85rem' }}>
                            <a
                              href={lesson.meetingLink}
                              target="_blank"
                              rel="noreferrer"
                              style={{ color: '#8BA888', textDecoration: 'underline', fontWeight: 600 }}
                            >
                              Zoom: {lesson.meetingLink}
                            </a>
                            <button
                              type="button"
                              className="secondary-button"
                              style={{ padding: '0.2rem 0.55rem', fontSize: '0.78rem' }}
                              onClick={() => handleCopyLink(lesson.id, lesson.meetingLink)}
                            >
                              {copiedId === lesson.id
                                ? (language === 'en' ? 'Copied ✓' : 'Скопійовано ✓')
                                : (language === 'en' ? 'Copy link' : 'Копіювати')}
                            </button>
                          </div>
                        )}
                      </span>
                    </span>
                    <button
                      className="profile-saved-remove"
                      type="button"
                      onClick={() => handleCancelTrialLesson(lesson.id)}
                    >
                      {language === 'en' ? 'Cancel' : 'Скасувати'}
                    </button>
                  </div>
                  {lesson.note && <p style={{ marginTop: '0.5rem' }}>{lesson.note}</p>}
                </article>
              );
            })}
          </div>
        ) : (
          <p className="profile-empty">
            {language === 'en'
              ? 'You have not booked any trial lessons yet.'
              : 'Ви ще не записалися на жоден пробний урок.'}
          </p>
        )}
      </section>

      {enrolledCourses.length > 0 && (
        <section className="profile-section" aria-labelledby="enrolled-title">
          <h2 id="enrolled-title">
            {language === 'en' ? 'My enrolled courses' : 'Мої курси'} ({enrolledCourses.length})
          </h2>
          <div className="profile-saved-grid">
            {enrolledCourses.map((entry) => {
              const foundCourse = allCourses.find((c) => String(c.id) === String(entry.courseId));
              const courseTitle = getLocalized(foundCourse?.title, language) || entry.courseTitle;
              const imgSrc = foundCourse?.image || foundCourse?.coverUrl;
              const showImg = imgSrc && !brokenImages[`en-${entry.id}`];

              return (
                <article className="profile-saved-card profile-saved-course" key={entry.id}>
                  {showImg ? (
                    <img
                      src={imgSrc}
                      alt={courseTitle}
                      style={{ width: '76px', height: '76px', borderRadius: '14px', objectFit: 'cover', flexShrink: 0 }}
                      onError={() => setBrokenImages((prev) => ({ ...prev, [`en-${entry.id}`]: true }))}
                    />
                  ) : (
                    <span className="profile-teacher-avatar" style={{ borderRadius: '14px', flexShrink: 0 }} aria-hidden="true">
                      {(courseTitle?.[0] || 'C')}
                    </span>
                  )}
                  <div className="profile-saved-details">
                    <h3>{courseTitle}</h3>
                    <p style={{ fontSize: '0.88rem', opacity: 0.85 }}>
                      {language === 'en' ? 'Paid' : 'Оплачено'} · {entry.paidAmount}
                      {entry.method ? ` · ${entry.method}` : ''}
                      {entry.orderId ? ` · #${entry.orderId}` : ''}
                    </p>
                    <a
                      href={`/courses?open=${entry.courseId}`}
                      onClick={(event) => {
                        event.preventDefault();
                        onNavigate('/courses', { openItemId: entry.courseId });
                      }}
                    >
                      {t.viewCourse}
                    </a>
                  </div>
                  <button
                    className="profile-saved-remove"
                    type="button"
                    onClick={() => removeEnrolledCourseById(entry.id)}
                  >
                    {language === 'en' ? 'Remove' : 'Прибрати'}
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <section className="profile-section" aria-labelledby="saved-title">
        <h2 id="saved-title">{t.profileSaved}</h2>
        <div
          className="profile-saved-tabs"
          role="tablist"
          aria-label={t.profileSaved}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            event.preventDefault();
            const nextTab = savedTab === 'teachers' ? 'courses' : 'teachers';
            setSavedTab(nextTab);
            document.getElementById(`saved-${nextTab}-tab`)?.focus();
          }}
        >
          <button
            id="saved-teachers-tab"
            className="profile-saved-tab"
            type="button"
            role="tab"
            aria-selected={savedTab === 'teachers'}
            tabIndex={savedTab === 'teachers' ? 0 : -1}
            aria-controls="saved-content"
            onClick={() => setSavedTab('teachers')}
          >
            {t.savedTeachersTab} ({savedTeachers.length})
          </button>
          <button
            id="saved-courses-tab"
            className="profile-saved-tab"
            type="button"
            role="tab"
            aria-selected={savedTab === 'courses'}
            tabIndex={savedTab === 'courses' ? 0 : -1}
            aria-controls="saved-content"
            onClick={() => setSavedTab('courses')}
          >
            {t.savedCoursesTab} ({savedCourses.length})
          </button>
        </div>
        {savedError && <p className="auth-error profile-saved-error" role="alert">{savedError}</p>}
        <div
          id="saved-content"
          className="profile-saved-content"
          role="tabpanel"
          aria-labelledby={savedTab === 'teachers' ? 'saved-teachers-tab' : 'saved-courses-tab'}
        >
          {savedTab === 'teachers' ? (
            savedTeachers.length ? (
              <div className="profile-saved-grid">
                {savedTeachers.map((teacher) => {
                  const teacherName = getLocalized(teacher.name, language);
                  const teacherSpec = getLocalized(teacher.specialty, language);
                  const imgSrc = teacher.image || teacher.avatarUrl;
                  const showImg = imgSrc && !brokenImages[`t-${teacher.id}`];
                  const priceText = formatSavedPrice(teacher.hourlyRate, false, language, t);

                  return (
                    <article className="profile-saved-card profile-saved-teacher" key={teacher.id}>
                      {showImg ? (
                        <img
                          className="profile-teacher-avatar"
                          src={imgSrc}
                          alt={teacherName}
                          style={{ objectFit: 'cover' }}
                          onError={() => setBrokenImages((prev) => ({ ...prev, [`t-${teacher.id}`]: true }))}
                        />
                      ) : (
                        <span className={`profile-teacher-avatar ${teacher.photoClass || ''}`} aria-hidden="true">
                          {(teacherName?.[0] || 'T')}
                        </span>
                      )}
                      <div className="profile-saved-details">
                        <h3>{teacherName}</h3>
                        <p>{teacherSpec}</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', fontSize: '0.88rem', opacity: 0.85, margin: '0.25rem 0 0.4rem' }}>
                          {teacher.level && <span>{t.courseLevel}: <strong>{teacher.level}</strong></span>}
                          {teacher.rating && <span>★ {Number(teacher.rating).toFixed(1)}</span>}
                          {priceText && <span>· {priceText}</span>}
                        </div>
                        <a
                          href={`/teachers?open=${teacher.id}`}
                          onClick={(event) => {
                            event.preventDefault();
                            onNavigate('/teachers', { openItemId: teacher.id });
                          }}
                        >
                          {t.viewTeacherProfile}
                        </a>
                      </div>
                      <button
                        className="profile-saved-remove"
                        type="button"
                        aria-label={`${t.removeSaved} ${teacherName}`}
                        onClick={() => removeSavedTeacher(teacher.id)}
                      >
                        {t.removeSaved}
                      </button>
                    </article>
                  );
                })}
              </div>
            ) : <p className="profile-empty">{t.profileNoTeachers}</p>
          ) : savedCourses.length ? (
            <div className="profile-saved-grid">
              {savedCourses.map((course) => {
                const courseTitle = getLocalized(course.title, language);
                const courseDesc = getLocalized(course.description, language);
                const imgSrc = course.image || course.coverUrl;
                const showImg = imgSrc && !brokenImages[`c-${course.id}`];
                const priceText = formatSavedPrice(course.price, true, language, t);

                return (
                  <article className="profile-saved-card profile-saved-course" key={course.id}>
                    {showImg ? (
                      <img
                        src={imgSrc}
                        alt={courseTitle}
                        style={{ width: '76px', height: '76px', borderRadius: '14px', objectFit: 'cover', flexShrink: 0 }}
                        onError={() => setBrokenImages((prev) => ({ ...prev, [`c-${course.id}`]: true }))}
                      />
                    ) : (
                      <span
                        className="profile-teacher-avatar"
                        style={{ borderRadius: '14px', flexShrink: 0 }}
                        aria-hidden="true"
                      >
                        {(courseTitle?.[0] || 'C')}
                      </span>
                    )}
                    <div className="profile-saved-details">
                      <h3>{courseTitle}</h3>
                      <p>{courseDesc}</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', fontSize: '0.88rem', opacity: 0.85, margin: '0.25rem 0 0.4rem' }}>
                        <span className="profile-course-level">{t.courseLevel}: <strong>{course.level}</strong></span>
                        {priceText && <span>· {priceText}</span>}
                      </div>
                      <a
                        href={`/courses?open=${course.id}`}
                        onClick={(event) => {
                          event.preventDefault();
                          onNavigate('/courses', { openItemId: course.id });
                        }}
                      >
                        {t.viewCourse}
                      </a>
                    </div>
                    <button
                      className="profile-saved-remove"
                      type="button"
                      aria-label={`${t.removeSaved} ${courseTitle}`}
                      onClick={() => removeSavedCourse(course.id)}
                    >
                      {t.removeSaved}
                    </button>
                  </article>
                );
              })}
            </div>
          ) : <p className="profile-empty">{t.profileNoCourses}</p>}
        </div>
      </section>

      <section className="profile-section" aria-labelledby="reviews-title">
        <h2 id="reviews-title">{t.profileReviews} ({userReviews.length})</h2>
        {userReviews.length ? (
          <div className="course-reviews-list">
            {userReviews.map((review) => (
              <article className="course-review-card" key={review.id}>
                <div className="course-review-card-heading">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <strong>{review.targetName}</strong>
                    <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>
                      ({review.targetType === 'teacher' ? t.savedTeachersTab : t.savedCoursesTab})
                    </span>
                  </span>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem' }}>
                    {review.date && (
                      <time>
                        {new Intl.DateTimeFormat(language === 'uk' ? 'uk-UA' : 'en-GB', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        }).format(new Date(review.date))}
                      </time>
                    )}
                    <button
                      className="profile-saved-remove"
                      type="button"
                      aria-label={`${t.removeSaved} ${review.targetName}`}
                      onClick={() => handleDeleteReview(review)}
                    >
                      {t.removeSaved}
                    </button>
                  </div>
                </div>
                <div className="review-stars">
                  {Array.from({ length: 5 }, (_, idx) => (
                    <span className={idx < review.rating ? 'is-filled' : ''} key={idx}>★</span>
                  ))}
                </div>
                <p>{review.text}</p>
              </article>
            ))}
          </div>
        ) : <p className="profile-empty">{t.profileNoReviews}</p>}
      </section>

      <button className="profile-logout" type="button" onClick={onLogout}>{t.authLogout}</button>
    </main>
  );
}