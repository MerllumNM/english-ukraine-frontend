import { apiRequest } from '../api/client';

const REVIEWS_EVENT = 'english-ukraine-reviews-updated';
const TEACHER_REVIEWS_KEY = 'english-ukraine-teacher-reviews-v1';
const CURRENT_USER_KEY = 'lingo-current-user-v1';

function readLocalTeacherReviews() {
  try {
    const raw = window.localStorage.getItem(TEACHER_REVIEWS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalTeacherReviews(reviews) {
  try {
    window.localStorage.setItem(TEACHER_REVIEWS_KEY, JSON.stringify(reviews));
  } catch (error) {
    console.warn('Unable to save local teacher reviews.', error.message);
  }
}

function getStoredUser() {
  try {
    const raw = window.localStorage.getItem(CURRENT_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function mergeReviews(apiReviews, localReviews) {
  const seen = new Set();
  const combined = [...localReviews, ...apiReviews];
  return combined
    .filter((item) => {
      const key = String(item.id || `${item.teacherId}-${item.comment || item.text}-${item.createdAt || item.date}`);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => Date.parse(b.createdAt || b.date || 0) - Date.parse(a.createdAt || a.date || 0));
}

export async function getReviews() {
  const localReviews = readLocalTeacherReviews();
  try {
    const data = await apiRequest('/reviews', { silent: true });
    const apiList = Array.isArray(data) ? data : data?.reviews || data?.data || [];
    return mergeReviews(apiList, localReviews);
  } catch {
    return localReviews;
  }
}

export async function getTeacherReviews(teacherId) {
  const localForTeacher = readLocalTeacherReviews().filter(
    (rev) => String(rev.teacherId) === String(teacherId)
  );
  const numericTeacherId = Number(teacherId);
  if (!Number.isInteger(numericTeacherId) || numericTeacherId <= 0) {
    return localForTeacher;
  }

  try {
    const data = await apiRequest(`/reviews/teacher/${numericTeacherId}`, { silent: true });
    const apiList = Array.isArray(data) ? data : data?.reviews || data?.data || [];
    return mergeReviews(apiList, localForTeacher);
  } catch {
    return localForTeacher;
  }
}

export async function getLatestReviews(limit = 5) {
  const reviews = await getReviews();
  return Array.isArray(reviews) ? reviews.slice(0, limit) : [];
}

export async function createReview({ teacherId, courseId, teacherName, authorName, rating, text }) {
  const token = window.localStorage.getItem('token');
  const storedUser = getStoredUser();

  if (!token && !storedUser && !authorName) {
    throw new Error('Увійдіть в акаунт, щоб залишити відгук.');
  }

  const targetId = teacherId || courseId;
  if (!targetId || String(targetId).trim() === '') {
    throw new Error('Оберіть викладача перед відправкою відгуку.');
  }

  const parsedRating = Number(rating);
  if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
    throw new Error('Оберіть оцінку від 1 до 5 зірок.');
  }

  if (typeof text !== 'string' || text.trim().length < 3) {
    throw new Error('Текст відгуку повинен містити щонайменше 3 символи.');
  }

  if (text.trim().length > 1000) {
    throw new Error('Відгук не може перевищувати 1000 символів.');
  }

  const cleanText = text.trim();
  const resolvedAuthor = authorName || storedUser?.name || storedUser?.email || 'Студент';

  const numericTeacherId = Number(teacherId);
  let apiResult = null;
  if (token && Number.isInteger(numericTeacherId) && numericTeacherId > 0) {
    try {
      apiResult = await apiRequest('/reviews', {
        method: 'POST',
        silent: true,
        body: JSON.stringify({
          teacherId: numericTeacherId,
          rating: parsedRating,
          comment: cleanText,
        }),
      });
    } catch {
      // Фолбек на локальне збереження, якщо бекенд повернув помилку або офлайн
    }
  }

  const newReview = {
    id: apiResult?.data?.id || globalThis.crypto?.randomUUID?.() || `${Date.now()}`,
    teacherId,
    courseId,
    teacherName: teacherName || '',
    authorName: resolvedAuthor,
    userId: storedUser?.id || null,
    user: { name: resolvedAuthor },
    rating: parsedRating,
    comment: cleanText,
    text: cleanText,
    createdAt: new Date().toISOString(),
    date: new Date().toISOString(),
  };

  if (!apiResult) {
    const existing = readLocalTeacherReviews();
    writeLocalTeacherReviews([newReview, ...existing]);
  }

  window.dispatchEvent(new Event(REVIEWS_EVENT));

  return apiResult || { data: newReview };
}

export async function deleteReview(reviewId) {
  const token = window.localStorage.getItem('token');
  const numericReviewId = Number(reviewId);
  if (token && Number.isInteger(numericReviewId) && numericReviewId > 0) {
    try {
      await apiRequest(`/reviews/${numericReviewId}`, { method: 'DELETE', silent: true });
    } catch {
      // Ігноруємо, якщо на бекенді немає запису або сервер офлайн
    }
  }

  const updatedLocal = readLocalTeacherReviews().filter(
    (rev) => String(rev.id) !== String(reviewId)
  );
  writeLocalTeacherReviews(updatedLocal);
  window.dispatchEvent(new Event(REVIEWS_EVENT));
}

export function subscribeToReviewChanges(listener) {
  function handleStorage(event) {
    if (event.key === TEACHER_REVIEWS_KEY) listener();
  }
  window.addEventListener(REVIEWS_EVENT, listener);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(REVIEWS_EVENT, listener);
    window.removeEventListener('storage', handleStorage);
  };
}

const reviewService = {
  getReviews,
  getTeacherReviews,
  getLatestReviews,
  createReview,
  deleteReview,
  subscribeToReviewChanges,
};

export default reviewService;