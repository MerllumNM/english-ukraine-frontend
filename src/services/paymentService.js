const ENROLLED_COURSES_KEY = 'lingo-enrolled-courses-v1';
const ENROLLED_COURSES_EVENT = 'lingo-enrolled-courses-updated';
const UAH_RATE = 45;

const PROMO_CODES = {
  '5OPKA': 0.05,
  LINGO10: 0.07,
  '42BRATUH': 0.042
};

export function formatCourseAmount(eurAmount, language) {
  if (eurAmount == null || Number.isNaN(Number(eurAmount))) return '';
  if (language === 'en') {
    return `${Number(eurAmount).toFixed(0)} €`;
  }
  const uah = Math.round((Number(eurAmount) * UAH_RATE) / 10) * 10;
  return `${uah.toLocaleString('uk-UA')} грн`;
}

export function validatePromoCode(promoCode, language = 'uk') {
  const cleanCode = String(promoCode || '').trim().toUpperCase();
  if (!cleanCode) {
    return { valid: false, discountRate: 0, code: '', message: '' };
  }

  const rate = PROMO_CODES[cleanCode];
  if (!rate) {
    return {
      valid: false,
      discountRate: 0,
      code: cleanCode,
      message: language === 'en' ? 'Invalid promo code.' : 'Промокод не знайдено.'
    };
  }

  const percent = Math.round(rate * 100);
  return {
    valid: true,
    discountRate: rate,
    code: cleanCode,
    message: language === 'en'
      ? `Promo ${cleanCode} applied (-${percent}%)`
      : `Промокод ${cleanCode} застосовано (-${percent}%)`
  };
}

export function calculateCheckoutSummary({
  baseEurPrice,
  planMonths = 1,
  appliedPromoRate = 0,
  language = 'uk'
}) {
  const unitEur = Number(baseEurPrice) || 0;
  const months = planMonths === 3 ? 3 : 1;
  const baseEur = unitEur * months;
  const bundleDiscount = months === 3 ? 0.1 : 0;
  const promoRate = Number(appliedPromoRate) || 0;
  const effectiveDiscount = Math.min(0.2, Math.max(bundleDiscount, promoRate));

  const discountedEur = baseEur * (1 - effectiveDiscount);
  const totalEur = Math.max(1, Math.round(discountedEur));
  const totalUah = Math.round((totalEur * UAH_RATE) / 10) * 10;

  return {
    months,
    totalEur,
    totalUah,
    formattedTotal: formatCourseAmount(totalEur, language)
  };
}

export function getEnrolledCourses(user) {
  if (!user || typeof window === 'undefined' || !window.localStorage) return [];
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

export function removeEnrolledCourse(entryId) {
  if (typeof window === 'undefined' || !window.localStorage) return;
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

export function subscribeToEnrolledCourses(listener) {
  function onStorage(event) {
    if (event.key === ENROLLED_COURSES_KEY) listener();
  }
  window.addEventListener(ENROLLED_COURSES_EVENT, listener);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(ENROLLED_COURSES_EVENT, listener);
    window.removeEventListener('storage', onStorage);
  };
}

export async function initiateCoursePayment({
  user,
  course,
  courseTitle,
  planMonths = 1,
  appliedPromoRate = 0,
  promoCode = '',
  studentName = '',
  studentEmail = '',
  studentPhone = '',
  language = 'uk'
}) {
  if (!user) {
    throw new Error(language === 'en' ? 'Please sign in first.' : 'Спочатку увійдіть в акаунт.');
  }

  const cleanName = String(studentName || user.name || '').trim();
  const cleanEmail = String(studentEmail || user.email || '').trim();
  const cleanPhone = String(studentPhone || '').trim();

  if (cleanName.length < 2) {
    throw new Error(language === 'en' ? 'Enter your full name.' : 'Вкажіть ім’я та прізвище.');
  }
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error(language === 'en' ? 'Enter a valid email.' : 'Вкажіть коректний email.');
  }
  if (cleanPhone && cleanPhone.replace(/\D/g, '').length < 9) {
    throw new Error(language === 'en' ? 'Enter a valid phone number.' : 'Вкажіть коректний номер телефону.');
  }

  const summary = calculateCheckoutSummary({
    baseEurPrice: course?.price,
    planMonths,
    appliedPromoRate,
    language
  });

  await new Promise((resolve) => setTimeout(resolve, 400));

  const orderId = `PAY-${Math.floor(100000 + Math.random() * 900000)}`;
  const record = {
    id: globalThis.crypto?.randomUUID?.() || `${Date.now()}`,
    orderId,
    status: 'paid',
    method: 'WayForPay / Card',
    planMonths: summary.months,
    promoCode: appliedPromoRate > 0 ? String(promoCode || '').trim().toUpperCase() : '',
    studentName: cleanName,
    studentEmail: cleanEmail,
    studentPhone: cleanPhone,
    userId: user.id || null,
    userEmail: user.email || cleanEmail,
    userName: user.name || cleanName,
    courseId: course.id,
    courseTitle: courseTitle || 'Курс',
    paidAmount: summary.formattedTotal,
    paidAt: new Date().toISOString()
  };

  const raw = window.localStorage.getItem(ENROLLED_COURSES_KEY);
  const list = raw ? JSON.parse(raw) : [];
  const nextList = Array.isArray(list) ? list : [];
  const filtered = nextList.filter(
    (existing) => !(String(existing.courseId) === String(course.id)
      && ((user.id && existing.userId && String(existing.userId) === String(user.id))
        || (user.email && existing.userEmail === user.email)))
  );

  window.localStorage.setItem(ENROLLED_COURSES_KEY, JSON.stringify([record, ...filtered]));
  window.dispatchEvent(new Event(ENROLLED_COURSES_EVENT));

  return record;
}