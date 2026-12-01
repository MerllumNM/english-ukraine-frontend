import { apiRequest } from '../api/client';

const TOKEN_KEY = 'token';
const USER_KEY = 'user';
const SESSION_KEY = 'lingo-current-user-v1';

function toPublicUser(user) {
  if (!user) return null;
  return {
    ...user,
    id: user.id || user._id || '',
    role: String(user.role || '').toLowerCase() === 'teacher' ? 'teacher' : 'student',
    savedTeachers: Array.isArray(user.savedTeachers) ? user.savedTeachers : [],
    savedCourses: Array.isArray(user.savedCourses) ? user.savedCourses : [],
  };
}

async function syncFavoritesFromServer(user) {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token || !user) return user;

  try {
    const res = await apiRequest('/favorites', { silent: true });
    const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
    const serverTeacherIds = list
      .map((item) => item.teacherId ?? item.teacher?.id)
      .filter((id) => id != null);

    const merged = Array.from(new Set([...(user.savedTeachers || []), ...serverTeacherIds]));
    const updated = toPublicUser({ ...user, savedTeachers: merged });
    localStorage.setItem(USER_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return user;
  }
}

export async function register({ name, email, password, role = 'student' }) {
  await apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, role }),
  });

  // Бекенд /register не повертає JWT токен, тому одразу виконуємо вхід
  return login({ email, password });
}

export async function login({ email, password }) {
  const data = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  const token = data.token || data.accessToken;
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }

  const rawUser = data.user || (data.id || data.email ? data : null);
  let user = toPublicUser(rawUser);

  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(SESSION_KEY, String(user.id));
    user = await syncFavoritesFromServer(user);
  }

  return user || data;
}

export function getCurrentUser() {
  const userStr = localStorage.getItem(USER_KEY);
  if (!userStr) return null;
  try {
    return toPublicUser(JSON.parse(userStr));
  } catch {
    return null;
  }
}

export async function refreshCurrentUser() {
  const token = localStorage.getItem(TOKEN_KEY);
  const localUser = getCurrentUser();
  if (!token) return localUser;

  try {
    const data = await apiRequest('/auth/me', { silent: true });
    const freshUser = toPublicUser({ ...(localUser || {}), ...(data.user || data) });
    localStorage.setItem(USER_KEY, JSON.stringify(freshUser));
    return await syncFavoritesFromServer(freshUser);
  } catch {
    return localUser;
  }
}

export function logout() {
  apiRequest('/auth/logout', { method: 'POST', silent: true }).catch(() => {});
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(SESSION_KEY);
}

export function updateProfile(userId, changes) {
  const user = getCurrentUser();
  if (!user) return null;
  const updatedUser = toPublicUser({ ...user, ...changes });
  localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
  return updatedUser;
}

export async function toggleSavedTeacher(userId, teacherId) {
  const user = getCurrentUser();
  if (!user) throw new Error('Увійдіть в акаунт, щоб зберігати викладачів.');

  const savedTeachers = Array.isArray(user.savedTeachers) ? user.savedTeachers : [];
  const isAlreadySaved = savedTeachers.some((id) => String(id) === String(teacherId));
  const nextSavedTeachers = isAlreadySaved
    ? savedTeachers.filter((id) => String(id) !== String(teacherId))
    : [...savedTeachers, teacherId];

  const numericId = Number(teacherId);
  if (Number.isInteger(numericId) && numericId > 0 && localStorage.getItem(TOKEN_KEY)) {
    try {
      if (isAlreadySaved) {
        await apiRequest(`/favorites/${numericId}`, { method: 'DELETE', silent: true });
      } else {
        await apiRequest('/favorites', {
          method: 'POST',
          silent: true,
          body: JSON.stringify({ teacherId: numericId }),
        });
      }
    } catch {
      // Зберігаємо стан у профілі користувача навіть якщо запису ще немає в БД
    }
  }

  return updateProfile(userId, { savedTeachers: nextSavedTeachers });
}

export async function toggleSavedCourse(userId, courseId) {
  const user = getCurrentUser();
  if (!user) throw new Error('Увійдіть в акаунт, щоб зберігати курси.');

  const savedCourses = Array.isArray(user.savedCourses) ? user.savedCourses : [];
  const isAlreadySaved = savedCourses.some((id) => String(id) === String(courseId));
  const nextSavedCourses = isAlreadySaved
    ? savedCourses.filter((id) => String(id) !== String(courseId))
    : [...savedCourses, courseId];

  return updateProfile(userId, { savedCourses: nextSavedCourses });
}

export const authService = {
  register,
  login,
  getCurrentUser,
  refreshCurrentUser,
  logout,
  updateProfile,
  toggleSavedTeacher,
  toggleSavedCourse,
};

export default authService;