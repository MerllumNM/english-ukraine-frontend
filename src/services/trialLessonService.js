const TRIAL_LESSONS_KEY = 'lingo-trial-lessons-v1';
const TRIAL_LESSONS_EVENT = 'lingo-trial-lessons-updated';

function getStorage() {
  if (typeof window === 'undefined' || !window.localStorage) {
    throw new Error('Local storage is unavailable in this browser.');
  }
  return window.localStorage;
}

function readAllTrialLessons() {
  try {
    const raw = getStorage().getItem(TRIAL_LESSONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAllTrialLessons(lessons) {
  getStorage().setItem(TRIAL_LESSONS_KEY, JSON.stringify(lessons));
  window.dispatchEvent(new Event(TRIAL_LESSONS_EVENT));
}

function buildMeetingLink(teacherId, date, timeSlot) {
  const cleanCode = `${String(teacherId || 1).replace(/\W/g, '')}-${String(date || '').replace(/\D/g, '')}-${String(timeSlot || '').replace(/\D/g, '')}`;
  return `https://zoom.us/j/${cleanCode || '8492014590'}`;
}

export function getUserTrialLessons(user) {
  if (!user) return [];
  const normalizedEmail = (user.email || '').trim().toLowerCase();
  const normalizedName = (user.name || '').trim().toLowerCase();

  return readAllTrialLessons()
    .filter((item) => {
      const sameId = user.id && item.userId && String(item.userId) === String(user.id);
      const sameEmail = normalizedEmail && item.userEmail && item.userEmail.toLowerCase() === normalizedEmail;
      const sameName = normalizedName && item.userName && item.userName.toLowerCase() === normalizedName;
      return sameId || sameEmail || sameName;
    })
    .map((item) => ({
      ...item,
      meetingLink: item.meetingLink || buildMeetingLink(item.teacherId, item.date, item.timeSlot)
    }))
    .sort((a, b) => Date.parse(b.createdAt || 0) - Date.parse(a.createdAt || 0));
}

export function bookTrialLesson({ user, teacherId, teacherName, date, timeSlot, format = 'Online', note = '' }) {
  if (!user) {
    throw new Error('Увійдіть в акаунт, щоб записатися на пробний урок.');
  }
  if (!teacherId) {
    throw new Error('Оберіть викладача.');
  }
  if (!date || !String(date).trim()) {
    throw new Error('Оберіть дату пробного уроку.');
  }
  if (!timeSlot || !String(timeSlot).trim()) {
    throw new Error('Оберіть зручний час.');
  }

  const cleanDate = String(date).trim();
  const cleanTime = String(timeSlot).trim();

  const entry = {
    id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    userId: user.id || null,
    userEmail: user.email || '',
    userName: user.name || 'Студент',
    teacherId,
    teacherName: teacherName || 'Викладач',
    date: cleanDate,
    timeSlot: cleanTime,
    format,
    meetingLink: buildMeetingLink(teacherId, cleanDate, cleanTime),
    note: String(note || '').trim(),
    status: 'booked',
    createdAt: new Date().toISOString()
  };

  writeAllTrialLessons([entry, ...readAllTrialLessons()]);
  return entry;
}

export function cancelTrialLesson(lessonId) {
  const updated = readAllTrialLessons().filter((item) => String(item.id) !== String(lessonId));
  writeAllTrialLessons(updated);
}

export function subscribeToTrialLessonChanges(listener) {
  function handleStorage(event) {
    if (event.key === TRIAL_LESSONS_KEY) listener();
  }
  window.addEventListener(TRIAL_LESSONS_EVENT, listener);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(TRIAL_LESSONS_EVENT, listener);
    window.removeEventListener('storage', handleStorage);
  };
}