import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import defaultQuestions from '../data/placementTestQuestions.js';
import courses from '../data/courses.js';
import teachers from '../data/teachers.js';
import { quizService } from '../services/quizService.js';

const LEVEL_RANK = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };

function getResultLevel(correctAnswers) {
  if (correctAnswers <= 2) return 'A1';
  if (correctAnswers <= 4) return 'A2';
  if (correctAnswers <= 6) return 'B1';
  if (correctAnswers <= 8) return 'B2';
  return 'C1';
}

function getLocalized(value, language) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value[language] || value.uk || value.en || '';
}

function matchesLevelRange(rangeStr, targetLevel) {
  const targetRank = LEVEL_RANK[targetLevel] || 3;
  if (!rangeStr) return true;
  const parts = String(rangeStr).split(/[–-]/).map((s) => LEVEL_RANK[s.trim()] || 0);
  const min = parts[0] || 1;
  const max = parts[parts.length - 1] || min;
  return targetRank >= min && targetRank <= max;
}

function pickRecommendedCourseAndTeacher(level, language) {
  const matchingCourses = courses.filter((c) => matchesLevelRange(c.level, level));
  const bestCourse = (matchingCourses.length ? matchingCourses : courses)
    .slice()
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))[0];

  const matchingTeachers = teachers.filter((t) => matchesLevelRange(t.level, level));
  const bestTeacher = (matchingTeachers.length ? matchingTeachers : teachers)
    .slice()
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))[0];

  return {
    course: bestCourse
      ? {
          id: bestCourse.id,
          title: getLocalized(bestCourse.title, language),
          level: bestCourse.level
        }
      : null,
    teacher: bestTeacher
      ? {
          id: bestTeacher.id,
          name: getLocalized(bestTeacher.name, language),
          specialty: getLocalized(bestTeacher.specialty, language),
          level: bestTeacher.level
        }
      : null
  };
}

export default function PlacementTestModal({
  language = 'uk',
  t = {},
  onClose,
  onFindTeacher,
  onOpenCourse,
  onOpenTeacher,
  onNavigate
}) {
  const [questions, setQuestions] = useState(defaultQuestions);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState(() => Array(defaultQuestions.length).fill(null));
  const [result, setResult] = useState(null);
  const [matchedPlan, setMatchedPlan] = useState(null);
  const dialogRef = useRef(null);

  const loadQuestions = useCallback(async () => {
    setIsLoading(true);
    setApiError('');
    try {
      const data = await quizService.getQuizQuestions();
      if (Array.isArray(data) && data.length > 0) {
        setQuestions(data);
        setAnswers(Array(data.length).fill(null));
      } else if (data?.questions && Array.isArray(data.questions) && data.questions.length > 0) {
        setQuestions(data.questions);
        setAnswers(Array(data.questions.length).fill(null));
      } else {
        setQuestions(defaultQuestions);
        setAnswers(Array(defaultQuestions.length).fill(null));
      }
    } catch {
      setQuestions(defaultQuestions);
      setAnswers(Array(defaultQuestions.length).fill(null));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const question = questions[currentQuestion] || questions[0];
  const answeredCount = answers.filter((answer) => answer !== null).length;
  const progress = result ? 100 : questions.length > 0 ? ((currentQuestion + 1) / questions.length) * 100 : 0;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, []);

  const requestClose = useCallback(() => {
    if (!result && answeredCount > 0 && !window.confirm(t.placementTestConfirmClose)) return;
    onClose();
  }, [answeredCount, onClose, result, t.placementTestConfirmClose]);

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === 'Escape') requestClose();
    }

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [requestClose]);

  function selectAnswer(optionIndex) {
    setAnswers((currentAnswers) => {
      const nextAnswers = [...currentAnswers];
      nextAnswers[currentQuestion] = optionIndex;
      return nextAnswers;
    });
  }

  async function advance() {
    if (answers[currentQuestion] === null) return;

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((index) => index + 1);
      return;
    }

    setIsSubmitting(true);
    setApiError('');

    const correctAnswers = answers.reduce(
      (total, answer, index) => total + (answer === questions[index]?.answer ? 1 : 0),
      0
    );

    let finalScore = correctAnswers;
    try {
      const apiResponse = await quizService.submitQuizAnswers(answers);
      if (typeof apiResponse?.correctAnswers === 'number') {
        finalScore = apiResponse.correctAnswers;
      }
    } catch {
      // Використовуємо локальний підрахунок
    } finally {
      const finalLevel = getResultLevel(finalScore);
      setResult({ correctAnswers: finalScore, level: finalLevel });
      setMatchedPlan(pickRecommendedCourseAndTeacher(finalLevel, language));
      setIsSubmitting(false);
    }
  }

  function retry() {
    setCurrentQuestion(0);
    setAnswers(Array(questions.length).fill(null));
    setResult(null);
    setMatchedPlan(null);
  }

  function handleOpenRecommendedCourse() {
    const courseId = matchedPlan?.course?.id;
    onClose();
    if (onOpenCourse && courseId) {
      onOpenCourse(courseId);
    } else if (onNavigate && courseId) {
      onNavigate('/courses', { openItemId: courseId });
    }
  }

  function handleOpenRecommendedTeacher() {
    const teacherId = matchedPlan?.teacher?.id;
    onClose();
    if (onOpenTeacher && teacherId) {
      onOpenTeacher(teacherId);
    } else if (onNavigate && teacherId) {
      onNavigate('/teachers', { openItemId: teacherId });
    } else if (onFindTeacher) {
      onFindTeacher();
    }
  }

  const questionPrompt = useMemo(() => {
    if (!question) return '';
    return typeof question.prompt === 'object'
      ? (question.prompt[language] || question.prompt.uk || question.prompt.en)
      : (question.prompt || question.question || '');
  }, [question, language]);

  return (
    <div
      className="placement-test-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <section
        className="placement-test-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="placement-test-title"
        tabIndex="-1"
        ref={dialogRef}
      >
        <button
          className="placement-test-close"
          type="button"
          aria-label={t.closeDetails || 'Закрити'}
          onClick={requestClose}
        >
          ×
        </button>
        <header className="placement-test-header">
          <p className="section-eyebrow">{t.placementTestEyebrow}</p>
          <h2 id="placement-test-title">{result ? t.placementTestResultTitle : t.placementTestTitle}</h2>
          {!result && !isLoading && (
            <>
              <p className="placement-test-count">
                {t.placementTestQuestion(currentQuestion + 1, questions.length)}
              </p>
              <div
                className="placement-test-progress"
                role="progressbar"
                aria-label={t.placementTestProgress}
                aria-valuemin="0"
                aria-valuemax={questions.length}
                aria-valuenow={currentQuestion + 1}
              >
                <span style={{ width: `${progress}%` }} />
              </div>
            </>
          )}
        </header>

        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <p style={{ fontSize: '1.1rem', opacity: 0.8 }}>{t.loading || 'Завантаження питань тесту...'}</p>
          </div>
        ) : result ? (
          <div className="placement-test-result">
            <p className="placement-test-score">
              <strong>{result.correctAnswers}/{questions.length}</strong>
              <span>{t.placementTestCorrectAnswers}</span>
            </p>
            <p className="placement-test-percentage">
              {Math.round((result.correctAnswers / questions.length) * 100)}%
            </p>
            <p className="section-eyebrow">{t.placementTestEstimatedLevel}</p>
            <p className="placement-test-level">{result.level}</p>
            <p className="placement-test-level-description">{t.placementTestLevelDescriptions?.[result.level]}</p>
            <p className="placement-test-scale">Шкала: 0–2 — A1, 3–4 — A2, 5–6 — B1, 7–8 — B2, 9–10 — C1.</p>

            {matchedPlan && (
              <div
                className="placement-test-recommendations"
                style={{
                  marginTop: '1.25rem',
                  padding: '1rem',
                  borderRadius: '14px',
                  border: '1px solid rgba(139, 168, 136, 0.35)',
                  textAlign: 'left',
                  display: 'grid',
                  gap: '0.75rem'
                }}
              >
                <p className="section-eyebrow" style={{ margin: 0 }}>
                  {language === 'en' ? 'Recommended for your level' : 'Рекомендовано під ваш рівень'}
                </p>

                {matchedPlan.course && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontSize: '0.8rem', opacity: 0.75 }}>
                        {language === 'en' ? 'Course' : 'Курс'} · {matchedPlan.course.level}
                      </div>
                      <strong>{matchedPlan.course.title}</strong>
                    </div>
                    <button className="secondary-button" type="button" onClick={handleOpenRecommendedCourse}>
                      {t.viewCourse || (language === 'en' ? 'View course' : 'Переглянути курс')}
                    </button>
                  </div>
                )}

                {matchedPlan.teacher && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontSize: '0.8rem', opacity: 0.75 }}>
                        {language === 'en' ? 'Teacher' : 'Викладач'} · {matchedPlan.teacher.level}
                      </div>
                      <strong>{matchedPlan.teacher.name}</strong>
                      <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>{matchedPlan.teacher.specialty}</div>
                    </div>
                    <button className="secondary-button" type="button" onClick={handleOpenRecommendedTeacher}>
                      {t.viewTeacherProfile || (language === 'en' ? 'View profile' : 'Профіль викладача')}
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="placement-test-actions" style={{ marginTop: '1.5rem' }}>
              <button className="secondary-button" type="button" onClick={retry}>
                {t.placementTestRetry}
              </button>
              <button
                className="auth-submit"
                type="button"
                onClick={onFindTeacher || handleOpenRecommendedTeacher}
              >
                {t.placementTestFindTeacher}
              </button>
            </div>
          </div>
        ) : (
          <div className="placement-test-question">
            <span className="placement-test-level-tag">{question.level || 'A1'}</span>
            <h3>{questionPrompt}</h3>
            <fieldset className="placement-test-options">
              <legend className="visually-hidden">{t.placementTestChooseAnswer}</legend>
              {question.options.map((option, index) => (
                <label
                  className={`placement-test-option${answers[currentQuestion] === index ? ' is-selected' : ''}`}
                  key={typeof option === 'string' ? option : option.text || index}
                >
                  <input
                    type="radio"
                    name={`placement-question-${currentQuestion}`}
                    checked={answers[currentQuestion] === index}
                    onChange={() => selectAnswer(index)}
                  />
                  <span>{typeof option === 'string' ? option : option.text}</span>
                </label>
              ))}
            </fieldset>

            {apiError && <p className="auth-error" style={{ marginTop: '1rem' }}>{apiError}</p>}

            <div className="placement-test-actions">
              <button
                className="secondary-button"
                type="button"
                disabled={currentQuestion === 0 || isSubmitting}
                onClick={() => setCurrentQuestion((index) => index - 1)}
              >
                {t.placementTestPrevious}
              </button>
              <button
                className="auth-submit"
                type="button"
                disabled={answers[currentQuestion] === null || isSubmitting}
                onClick={advance}
              >
                {isSubmitting
                  ? (t.submitting || 'Обробка...')
                  : currentQuestion === questions.length - 1
                  ? t.placementTestFinish
                  : t.placementTestNext}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}