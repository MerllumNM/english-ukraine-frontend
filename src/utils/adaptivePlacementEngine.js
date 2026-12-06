export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
export const LEVEL_RANK = Object.freeze({ A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 5 });
export const CATEGORIES = ['grammar', 'vocabulary', 'reading'];
export const MIN_QUESTIONS = 12;
export const MAX_QUESTIONS = 24;
export const LAST_QUESTION_IDS_KEY = 'lingo-last-placement-ids';
export const WEAKNESS_ACCURACY_THRESHOLD = 0.7;
export const WEAKNESS_ACCURACY_GAP = 0.25;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function normalizeLevel(level) {
  return level === 'C2' ? 'C1' : LEVELS.includes(level) ? level : 'B1';
}

export function levelFromTheta(theta) {
  if (theta < 1.5) return 'A1';
  if (theta < 2.5) return 'A2';
  if (theta < 3.5) return 'B1';
  if (theta < 4.5) return 'B2';
  return 'C1';
}

export function capOverallTheta(theta, skills) {
  const highestSkillRank = Math.max(
    ...Object.values(skills).map((skill) => LEVEL_RANK[skill.level]),
    1
  );
  const highestSkillTheta = highestSkillRank === 5 ? 5 : highestSkillRank + 0.49;
  return Math.min(theta, highestSkillTheta);
}

function logOnePlusExp(value) {
  return value > 0
    ? value + Math.log1p(Math.exp(-value))
    : Math.log1p(Math.exp(value));
}

export function estimateTheta(responses, priorMean = 3, priorSd = 1.5) {
  if (!responses.length) return clamp(priorMean, 1, 5);

  let bestTheta = 3;
  let bestLogLikelihood = -Infinity;
  for (let step = 0; step <= 200; step += 1) {
    const theta = 1 + step * 0.02;
    let logLikelihood = -0.5 * ((theta - priorMean) / priorSd) ** 2;

    for (const response of responses) {
      const difficulty = LEVEL_RANK[normalizeLevel(response.level)];
      const logit = 1.25 * (theta - difficulty);
      logLikelihood += response.isCorrect
        ? -logOnePlusExp(-logit)
        : -logOnePlusExp(logit);
    }

    if (logLikelihood > bestLogLikelihood) {
      bestLogLikelihood = logLikelihood;
      bestTheta = theta;
    }
  }
  return Number(bestTheta.toFixed(2));
}

function getCategoryLevelCeiling(responses) {
  return LEVELS.reduce((ceiling, level) => {
    const levelResponses = responses.filter((response) => response.level === level);
    if (levelResponses.length < 4) return ceiling;

    const correctCount = levelResponses.filter((response) => response.isCorrect).length;
    if (correctCount / levelResponses.length > 0.5) return ceiling;

    return Math.min(ceiling, Math.max(1, LEVEL_RANK[level] - 1));
  }, 5);
}

export function getWeakCategories(skills, bestRank, bestAccuracy) {
  return CATEGORIES.filter((category) => {
    const skill = skills[category];
    return skill.accuracy < WEAKNESS_ACCURACY_THRESHOLD
      && (
        bestRank - skill.levelRank >= 1
        || bestAccuracy - skill.accuracy >= WEAKNESS_ACCURACY_GAP
      );
  });
}

export function createPlacementSession(questions, previousQuestionIds = []) {
  return {
    questions: questions.map((question) => ({
      ...question,
      level: normalizeLevel(question.level)
    })),
    responses: [],
    usedQuestionIds: [],
    previousQuestionIds: new Set(previousQuestionIds),
    theta: 3,
    thetaHistory: [3],
    masteryFloor: 1
  };
}

function categoryCounts(session) {
  return CATEGORIES.reduce((counts, category) => {
    counts[category] = session.responses.filter((response) => response.category === category).length;
    return counts;
  }, {});
}

function randomItem(items, random) {
  return items[Math.floor(random() * items.length)];
}

export function selectNextQuestion(session, random = Math.random) {
  if (session.responses.length >= MAX_QUESTIONS) return null;

  const unused = session.questions.filter(
    (question) => !session.usedQuestionIds.includes(question.id)
  );
  if (!unused.length) return null;

  const pool = unused.filter((question) => LEVEL_RANK[question.level] >= session.masteryFloor);
  if (!pool.length) return null;
  const counts = categoryCounts(session);
  const availableCategories = CATEGORIES.filter((category) =>
    pool.some((question) => question.category === category)
  );
  const leastAsked = Math.min(...availableCategories.map((category) => counts[category]));
  const category = randomItem(
    availableCategories.filter((candidate) => counts[candidate] === leastAsked),
    random
  );
  const categoryQuestions = pool.filter((question) => question.category === category);
  const targetRank = clamp(Math.max(Math.round(session.theta), session.masteryFloor), 1, 5);
  const nearestDistance = Math.min(
    ...categoryQuestions.map((question) => Math.abs(LEVEL_RANK[question.level] - targetRank))
  );
  const nearestQuestions = categoryQuestions.filter(
    (question) => Math.abs(LEVEL_RANK[question.level] - targetRank) === nearestDistance
  );
  const notInPreviousAttempt = nearestQuestions.filter(
    (question) => !session.previousQuestionIds.has(question.id)
  );

  return randomItem(notInPreviousAttempt.length ? notInPreviousAttempt : nearestQuestions, random);
}

export function recordAnswer(session, question, answerIndex) {
  const isCorrect = answerIndex === question.answer;
  const response = {
    questionId: question.id,
    category: question.category,
    level: normalizeLevel(question.level),
    isCorrect
  };
  const responses = [...session.responses, response];
  const correctByLevel = LEVELS.map((level) => ({
    rank: LEVEL_RANK[level],
    count: responses.filter((item) => item.level === level && item.isCorrect).length
  }));
  const provenRank = correctByLevel.reduce(
    (highest, item) => item.count >= 2 ? Math.max(highest, item.rank) : highest,
    session.masteryFloor
  );
  const theta = estimateTheta(responses);

  return {
    ...session,
    responses,
    usedQuestionIds: [...session.usedQuestionIds, question.id],
    theta,
    thetaHistory: [...session.thetaHistory, theta],
    masteryFloor: provenRank
  };
}

export function shouldFinish(session) {
  if (session.responses.length >= MAX_QUESTIONS) return true;
  if (session.responses.length >= session.questions.length) return true;
  if (session.responses.length < MIN_QUESTIONS) return false;

  const counts = categoryCounts(session);
  if (!CATEGORIES.every((category) => counts[category] >= 4)) return false;

  const recentTheta = session.thetaHistory.slice(-5);
  if (recentTheta.length < 5) return false;
  return Math.max(...recentTheta) - Math.min(...recentTheta) <= 0.5;
}

export function getPlacementResult(session) {
  const estimatedTheta = estimateTheta(session.responses);
  const correctAnswers = session.responses.filter((response) => response.isCorrect).length;
  const overallLevelRank = LEVEL_RANK[levelFromTheta(estimatedTheta)];
  const bestAccuracy = Math.max(
    ...CATEGORIES.map((category) => {
      const responses = session.responses.filter((response) => response.category === category);
      return responses.length
        ? responses.filter((response) => response.isCorrect).length / responses.length
        : 0;
    })
  );
  const skills = CATEGORIES.reduce((result, category) => {
    const responses = session.responses.filter((response) => response.category === category);
    const accuracy = responses.length
      ? responses.filter((response) => response.isCorrect).length / responses.length
      : 0;
    const skillTheta = estimateTheta(responses, estimatedTheta, 1);
    const estimatedSkillLevel = levelFromTheta(skillTheta);
    const categoryAccuracyCeiling = responses.length >= 4 && accuracy <= 0.5
      ? Math.max(1, overallLevelRank - 1)
      : 5;
    const levelRank = Math.min(
      LEVEL_RANK[estimatedSkillLevel],
      getCategoryLevelCeiling(responses),
      categoryAccuracyCeiling
    );
    result[category] = {
      level: LEVELS[levelRank - 1],
      levelRank,
      correctAnswers: responses.filter((response) => response.isCorrect).length,
      totalQuestions: responses.length,
      accuracy
    };
    return result;
  }, {});
  const theta = capOverallTheta(estimatedTheta, skills);

  const bestRank = Math.max(...Object.values(skills).map((skill) => skill.levelRank));
  const weaknesses = getWeakCategories(skills, bestRank, bestAccuracy);

  return {
    level: levelFromTheta(theta),
    theta,
    correctAnswers,
    totalQuestions: session.responses.length,
    accuracy: session.responses.length ? correctAnswers / session.responses.length : 0,
    skills,
    weaknesses
  };
}

export function readPreviousQuestionIds() {
  try {
    const stored = window.localStorage.getItem(LAST_QUESTION_IDS_KEY);
    const ids = stored ? JSON.parse(stored) : [];
    return Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function saveCompletedQuestionIds(ids) {
  try {
    window.localStorage.setItem(LAST_QUESTION_IDS_KEY, JSON.stringify(ids));
  } catch {
    return false;
  }
  return true;
}
