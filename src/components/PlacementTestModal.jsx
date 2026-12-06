import React, { useEffect, useMemo, useRef, useState } from 'react';
import defaultQuestions from '../data/placementTestQuestions.js';
import courses from '../data/courses.js';
import teachers from '../data/teachers.js';
import { quizService } from '../services/quizService.js';
import {
  MAX_QUESTIONS,
  MIN_QUESTIONS,
  createPlacementSession,
  getPlacementResult,
  readPreviousQuestionIds,
  recordAnswer,
  saveCompletedQuestionIds,
  selectNextQuestion,
  shouldFinish
} from '../utils/adaptivePlacementEngine.js';

const LEVEL_RANK = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 5 };

function getLocalized(value, language) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value[language] || value.uk || value.en || '';
}

function matchesLevelRange(rangeStr, targetLevel) {
  const targetRank = LEVEL_RANK[targetLevel] || 3;
  if (!rangeStr) return true;
  const parts = String(rangeStr).split(/[–-]/).map((part) => LEVEL_RANK[part.trim()] || 0);
  const min = parts[0] || 1;
  const max = parts[parts.length - 1] || min;
  return targetRank >= min && targetRank <= max;
}

function pickRecommendedCourseAndTeacher(level, language) {
  const matchingCourses = courses.filter((course) => matchesLevelRange(course.level, level));
  const matchingTeachers = teachers.filter((teacher) => matchesLevelRange(teacher.level, level));
  const bestCourse = (matchingCourses.length ? matchingCourses : courses)
    .slice()
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))[0];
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
  const [test, setTest] = useState(() => {
    const session = createPlacementSession(defaultQuestions, readPreviousQuestionIds());
    return { session, question: selectNextQuestion(session) };
  });
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [result, setResult] = useState(null);
  const [matchedPlan, setMatchedPlan] = useState(null);
  const dialogRef = useRef(null);
  const answeredCount = test.session.responses.length;
  const questionNumber = answeredCount + 1;
  const progress = Math.min(100, (answeredCount / MAX_QUESTIONS) * 100);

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

  function requestClose() {
    if (
      !result
      && answeredCount > 0
      && !window.confirm(t.placementTestConfirmClose || 'Close the test and lose your progress?')
    ) return;
    onClose?.();
  }

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === 'Escape') requestClose();
    }

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  });

  function finishTest(session) {
    const finalResult = getPlacementResult(session);
    saveCompletedQuestionIds(session.usedQuestionIds);
    setResult(finalResult);
    setMatchedPlan(pickRecommendedCourseAndTeacher(finalResult.level, language));
    void (async () => {
      try {
        await quizService.submitPlacementResult({
          correctAnswers: finalResult.correctAnswers,
          totalQuestions: finalResult.totalQuestions,
          level: finalResult.level
        });
      } catch {
        // The local result remains available when the optional API is offline.
      }
    })();
  }

  function advance() {
    if (selectedAnswer === null || !test.question) return;

    const nextSession = recordAnswer(test.session, test.question, selectedAnswer);
    if (shouldFinish(nextSession)) {
      setTest({ session: nextSession, question: null });
      finishTest(nextSession);
      return;
    }

    const nextQuestion = selectNextQuestion(nextSession);
    if (!nextQuestion) {
      setTest({ session: nextSession, question: null });
      finishTest(nextSession);
      return;
    }

    setTest({ session: nextSession, question: nextQuestion });
    setSelectedAnswer(null);
  }

  function retry() {
    const session = createPlacementSession(defaultQuestions, readPreviousQuestionIds());
    setTest({ session, question: selectNextQuestion(session) });
    setSelectedAnswer(null);
    setResult(null);
    setMatchedPlan(null);
  }

  function handleOpenRecommendedCourse() {
    const courseId = matchedPlan?.course?.id;
    onClose?.();
    if (onOpenCourse && courseId) {
      onOpenCourse(courseId);
    } else if (onNavigate && courseId) {
      onNavigate('/courses', { openItemId: courseId });
    }
  }

  function handleOpenRecommendedTeacher() {
    const teacherId = matchedPlan?.teacher?.id;
    onClose?.();
    if (onOpenTeacher && teacherId) {
      onOpenTeacher(teacherId);
    } else if (onNavigate && teacherId) {
      onNavigate('/teachers', { openItemId: teacherId });
    } else if (onFindTeacher) {
      onFindTeacher();
    }
  }

  const questionPrompt = useMemo(() => {
    const prompt = test.question?.prompt;
    return typeof prompt === 'object'
      ? (prompt[language] || prompt.uk || prompt.en || '')
      : (prompt || test.question?.question || '');
  }, [test.question, language]);
  const categoryLabels = t.placementTestCategories || {};
  const percentage = result ? Math.round(result.accuracy * 100) : 0;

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
          {!result && (
            <>
              <p className="placement-test-count">
                {t.placementTestQuestion
                  ? t.placementTestQuestion(questionNumber, MIN_QUESTIONS, MAX_QUESTIONS)
                  : `Question ${questionNumber} (${MIN_QUESTIONS}–${MAX_QUESTIONS})`}
              </p>
              <div
                className="placement-test-progress"
                role="progressbar"
                aria-label={t.placementTestProgress}
                aria-valuemin="0"
                aria-valuemax={MAX_QUESTIONS}
                aria-valuenow={answeredCount}
              >
                <span style={{ width: `${progress}%` }} />
              </div>
            </>
          )}
        </header>

        {result ? (
          <div className="placement-test-result">
            <p className="section-eyebrow">{t.placementTestEstimatedLevel}</p>
            <p className="placement-test-level">{result.level}</p>
            <p className="placement-test-score">
              {result.correctAnswers}/{result.totalQuestions} · {percentage}%
            </p>
            <p className="placement-test-level-description">
              {t.placementTestLevelDescriptions?.[result.level]}
            </p>
            <p className="placement-test-determined">
              {t.placementTestDeterminedIn
                ? t.placementTestDeterminedIn(result.totalQuestions)
                : `Determined in ${result.totalQuestions} questions`}
            </p>

            <div className="placement-test-skills">
              {Object.entries(result.skills).map(([category, skill]) => (
                <article className="placement-test-skill-card" key={category}>
                  <span>{categoryLabels[category] || category}</span>
                  <strong>{skill.level}</strong>
                  <small>
                    {skill.correctAnswers}/{skill.totalQuestions} · {Math.round(skill.accuracy * 100)}%
                  </small>
                </article>
              ))}
            </div>

            {result.weaknesses.length > 0 && (
              <div className="placement-test-weakness">
                <strong>
                  {result.weaknesses.length > 1
                    ? (t.placementTestWeaknessTitlePlural || t.placementTestWeaknessTitle)
                    : t.placementTestWeaknessTitle}
                </strong>
                <p>
                  {t.placementTestWeaknessText}{' '}
                  {result.weaknesses.map((category) => categoryLabels[category] || category).join(', ')}
                </p>
              </div>
            )}

            {matchedPlan && (
              <div className="placement-test-recommendations">
                <p className="section-eyebrow">
                  {language === 'en' ? 'Recommended for your level' : 'Рекомендовано під ваш рівень'}
                </p>

                {matchedPlan.course && (
                  <div className="placement-test-recommendation">
                    <div>
                      <div className="placement-test-recommendation-meta">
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
                  <div className="placement-test-recommendation">
                    <div>
                      <div className="placement-test-recommendation-meta">
                        {language === 'en' ? 'Teacher' : 'Викладач'} · {matchedPlan.teacher.level}
                      </div>
                      <strong>{matchedPlan.teacher.name}</strong>
                      <div className="placement-test-recommendation-specialty">{matchedPlan.teacher.specialty}</div>
                    </div>
                    <button className="secondary-button" type="button" onClick={handleOpenRecommendedTeacher}>
                      {t.viewTeacherProfile || (language === 'en' ? 'View profile' : 'Профіль викладача')}
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="placement-test-actions placement-test-result-actions">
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
        ) : test.question ? (
          <div
            className="placement-test-question"
            onCopy={(event) => event.preventDefault()}
            onCut={(event) => event.preventDefault()}
            onContextMenu={(event) => event.preventDefault()}
            onSelectStart={(event) => event.preventDefault()}
            onDragStart={(event) => event.preventDefault()}
          >
            <span className="placement-test-category-tag">
              {categoryLabels[test.question.category] || test.question.category}
            </span>
            {test.question.passage && (
              <div className="placement-test-passage">
                {getLocalized(test.question.passage, language)}
              </div>
            )}
            <h3>{questionPrompt}</h3>
            <fieldset className="placement-test-options">
              <legend className="visually-hidden">{t.placementTestChooseAnswer}</legend>
              {test.question.options.map((option, index) => (
                <label
                  className={`placement-test-option${selectedAnswer === index ? ' is-selected' : ''}`}
                  key={typeof option === 'string' ? option : option.text || index}
                >
                  <input
                    type="radio"
                    name={`placement-question-${test.question.id}`}
                    checked={selectedAnswer === index}
                    onChange={() => setSelectedAnswer(index)}
                  />
                  <span>{typeof option === 'string' ? option : option.text}</span>
                </label>
              ))}
            </fieldset>

            <div className="placement-test-actions placement-test-question-actions">
              <button
                className="auth-submit"
                type="button"
                disabled={selectedAnswer === null}
                onClick={advance}
              >
                {questionNumber >= MAX_QUESTIONS ? t.placementTestFinish : t.placementTestNext}
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
