import test from 'node:test';
import assert from 'node:assert/strict';
import questions from '../data/placementTestQuestions.js';
import {
  CATEGORIES,
  MAX_QUESTIONS,
  MIN_QUESTIONS,
  capOverallTheta,
  createPlacementSession,
  estimateTheta,
  getWeakCategories,
  getPlacementResult,
  levelFromTheta,
  normalizeLevel,
  recordAnswer,
  selectNextQuestion,
  shouldFinish
} from './adaptivePlacementEngine.js';

test('question bank contains 90 unique questions balanced by category and CEFR level', () => {
  assert.equal(questions.length, 90);
  assert.equal(new Set(questions.map((question) => question.id)).size, questions.length);

  for (const category of CATEGORIES) {
    const categoryQuestions = questions.filter((question) => question.category === category);
    assert.equal(categoryQuestions.length, 30);
    for (const level of ['A1', 'A2', 'B1', 'B2', 'C1']) {
      assert.equal(categoryQuestions.filter((question) => question.level === level).length, 6);
    }
  }

  for (const question of questions) {
    assert.ok(['A1', 'A2', 'B1', 'B2', 'C1'].includes(question.level));
    assert.equal(typeof question.prompt.uk, 'string');
    assert.equal(typeof question.prompt.en, 'string');
    assert.equal(question.options.length, 4);
    assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < 4);
    if (question.category === 'reading') assert.ok(question.passage);
  }
});

test('Ukrainian prompts do not reveal grammar topics or word classes', () => {
  const topicHints = /(пасив|умовн(?:ий|ого|ому)|інверс|Past Perfect|Third Conditional|subjunctive|cleft sentence|відносн(?:ий|ого) займенник|модальн(?:е|ого) дієслово|правильний час|ступінь порівняння|допоміжне дієслово|фразове дієслово|сталий вираз|колокація|Оберіть (?:іменник|прикметник|дієслово))/i;

  for (const question of questions) {
    if (question.category === 'grammar') {
      assert.match(question.prompt.uk, /^Заповніть пропуск:/);
    }
    assert.doesNotMatch(question.prompt.uk, topicHints);
  }
});

test('level scale normalizes C2 to the supported C1 ceiling', () => {
  assert.equal(normalizeLevel('C2'), 'C1');
  assert.equal(levelFromTheta(6), 'C1');
});

test('overall level is capped at the highest category level', () => {
  const skills = {
    grammar: { level: 'B2' },
    vocabulary: { level: 'B2' },
    reading: { level: 'A2' }
  };
  const cappedTheta = capOverallTheta(4.8, skills);

  assert.equal(levelFromTheta(cappedTheta), 'B2');
  assert.ok(cappedTheta <= 4.49);
});

test('reported overall result never outranks its strongest category', () => {
  const responses = CATEGORIES.flatMap((category) =>
    Array.from({ length: 8 }, (_, index) => ({
      questionId: `${category}-${index}`,
      category,
      level: 'B2',
      isCorrect: index < 6
    }))
  );
  const result = getPlacementResult({ responses });
  const levelRank = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };
  const highestSkillRank = Math.max(
    ...Object.values(result.skills).map((skill) => levelRank[skill.level])
  );

  assert.ok(levelRank[result.level] <= highestSkillRank);
});

test('theta estimate is independent of answer order and does not inherit early-step bias', () => {
  const responses = [
    ...Array.from({ length: 7 }, () => ({ level: 'B2', isCorrect: true })),
    ...Array.from({ length: 6 }, () => ({ level: 'B2', isCorrect: false }))
  ];
  const forward = estimateTheta(responses);
  const reverse = estimateTheta([...responses].reverse());

  assert.equal(forward, reverse);
  assert.ok(forward >= 3 && forward < 4.5, `Expected a B2-range estimate, got ${forward}`);
});

test('repeated errors on C1 items lower the estimate instead of leaving it at C1', () => {
  const responses = Array.from({ length: 12 }, () => ({
    level: 'C1',
    isCorrect: false
  }));
  assert.ok(estimateTheta(responses) < 4.5);
});

test('consistently correct B2 responses prevent the next item from dropping below B2', () => {
  let session = createPlacementSession(questions);
  const b2Questions = questions.filter((question) => question.level === 'B2').slice(0, 2);

  for (const question of b2Questions) {
    session = recordAnswer(session, question, question.answer);
  }

  const nextQuestion = selectNextQuestion(session, () => 0);
  assert.ok(nextQuestion);
  assert.ok(['B2', 'C1'].includes(nextQuestion.level));
});

test('the engine finishes instead of returning to easier levels after exhausting the mastered level', () => {
  const session = createPlacementSession(questions);
  session.masteryFloor = 5;
  session.usedQuestionIds = questions
    .filter((question) => question.level === 'C1')
    .map((question) => question.id);

  assert.equal(selectNextQuestion(session), null);
});

test('category selection stays balanced and avoids questions from the previous attempt when possible', () => {
  const smallBank = [
    { id: 'g-old', category: 'grammar', level: 'B1', answer: 0 },
    { id: 'g-new', category: 'grammar', level: 'B1', answer: 0 },
    { id: 'v-1', category: 'vocabulary', level: 'B1', answer: 0 },
    { id: 'r-1', category: 'reading', level: 'B1', answer: 0 }
  ];
  const session = createPlacementSession(smallBank, ['g-old', 'v-1', 'r-1']);
  const first = selectNextQuestion(session, () => 0);
  const afterFirst = recordAnswer(session, first, first.answer);
  const second = selectNextQuestion(afterFirst, () => 0);
  const afterSecond = recordAnswer(afterFirst, second, second.answer);
  const third = selectNextQuestion(afterSecond, () => 0);

  assert.equal(first.id, 'g-new');
  assert.notEqual(second.category, first.category);
  assert.notEqual(third.category, first.category);
  assert.notEqual(third.category, second.category);
});

test('anti-repeat preference never pulls the test away from its target difficulty', () => {
  const smallBank = [
    { id: 'b1-old', category: 'grammar', level: 'B1', answer: 0 },
    { id: 'b1-used', category: 'grammar', level: 'B1', answer: 0 },
    { id: 'a2-new', category: 'grammar', level: 'A2', answer: 0 }
  ];
  const session = createPlacementSession(smallBank, ['b1-old', 'b1-used']);

  assert.equal(selectNextQuestion(session, () => 0).level, 'B1');
});

test('test cannot stop before 12 answers and requires four answers per category to stop early', () => {
  const base = createPlacementSession(questions);
  const session = {
    ...base,
    responses: Array.from({ length: 12 }, (_, index) => ({
      questionId: `q-${index}`,
      category: CATEGORIES[Math.floor(index / 4)],
      level: 'B1',
      isCorrect: true
    })),
    thetaHistory: [3, 3, 3, 3, 3]
  };
  assert.equal(shouldFinish(session), true);

  const imbalanced = {
    ...session,
    responses: session.responses.map((response, index) => ({
      ...response,
      category: index < 8 ? 'grammar' : index < 10 ? 'vocabulary' : 'reading'
    }))
  };
  assert.equal(shouldFinish(imbalanced), false);
});

test('weaknesses are reported only for a notably weaker category with low accuracy', () => {
  const responses = CATEGORIES.flatMap((category) =>
    Array.from({ length: 4 }, (_, index) => ({
      questionId: `${category}-${index}`,
      category,
      level: 'B2',
      isCorrect: category !== 'grammar' || index === 0
    }))
  );
  const result = getPlacementResult({
    responses,
    questions,
    thetaHistory: [3],
    usedQuestionIds: [],
    previousQuestionIds: new Set(),
    theta: 3,
    masteryFloor: 1
  });

  assert.deepEqual(result.weaknesses, ['grammar']);
  assert.equal(result.totalQuestions, 12);
});

test('perfect or evenly strong results do not show areas to improve', () => {
  const perfectSkills = {
    grammar: { levelRank: 5, accuracy: 1 },
    vocabulary: { levelRank: 5, accuracy: 1 },
    reading: { levelRank: 5, accuracy: 1 }
  };
  assert.deepEqual(getWeakCategories(perfectSkills, 5, 1), []);

  const evenlyWeakSkills = {
    grammar: { levelRank: 3, accuracy: 0.5 },
    vocabulary: { levelRank: 3, accuracy: 0.5 },
    reading: { levelRank: 3, accuracy: 0.5 }
  };
  assert.deepEqual(getWeakCategories(evenlyWeakSkills, 3, 0.5), []);
});

test('a 25-point accuracy gap or a one-level category gap shows areas to improve', () => {
  const accuracyGapSkills = {
    grammar: { levelRank: 4, accuracy: 0.5 },
    vocabulary: { levelRank: 4, accuracy: 0.75 },
    reading: { levelRank: 4, accuracy: 0.75 }
  };
  assert.deepEqual(getWeakCategories(accuracyGapSkills, 4, 0.75), ['grammar']);

  const levelGapSkills = {
    grammar: { levelRank: 2, accuracy: 0.65 },
    vocabulary: { levelRank: 3, accuracy: 0.75 },
    reading: { levelRank: 3, accuracy: 0.75 }
  };
  assert.deepEqual(getWeakCategories(levelGapSkills, 3, 0.75), ['grammar']);
});

test('a category with four C1 items and at most 50% correct is capped at B2', () => {
  const responses = CATEGORIES.flatMap((category) =>
    Array.from({ length: 4 }, (_, index) => ({
      questionId: `${category}-${index}`,
      category,
      level: 'C1',
      isCorrect: category !== 'grammar' || index < 2
    }))
  );
  const result = getPlacementResult({ responses });

  assert.equal(result.skills.grammar.level, 'B2');
});

test('50% accuracy across four mixed-difficulty category questions cannot remain C1', () => {
  const responses = [
    ...Array.from({ length: 10 }, (_, index) => ({
      questionId: `grammar-${index}`,
      category: 'grammar',
      level: 'C1',
      isCorrect: true
    })),
    ...Array.from({ length: 10 }, (_, index) => ({
      questionId: `reading-${index}`,
      category: 'reading',
      level: 'C1',
      isCorrect: true
    })),
    ...['A1', 'A2', 'B1', 'B2'].map((level, index) => ({
      questionId: `vocabulary-${index}`,
      category: 'vocabulary',
      level,
      isCorrect: index < 2
    }))
  ];
  const result = getPlacementResult({ responses });

  assert.equal(result.level, 'C1');
  assert.ok(['A1', 'A2', 'B1', 'B2'].includes(result.skills.vocabulary.level));
});

test('all supported question counts from 12 through 24 are valid stopping boundaries', () => {
  for (let count = MIN_QUESTIONS; count <= MAX_QUESTIONS; count += 1) {
    const session = {
      ...createPlacementSession(questions),
      responses: Array.from({ length: count }, (_, index) => ({
        questionId: `q-${index}`,
        category: CATEGORIES[index % CATEGORIES.length],
        level: ['A1', 'A2', 'B1', 'B2', 'C1'][index % 5],
        isCorrect: index % 3 !== 0
      })),
      thetaHistory: Array.from({ length: count }, (_, index) => 3 + (index % 2) * 0.25)
    };

    assert.equal(shouldFinish(session), count === MAX_QUESTIONS || (
      count >= MIN_QUESTIONS
      && CATEGORIES.every((category) =>
        session.responses.filter((response) => response.category === category).length >= 4
      )
      && Math.max(...session.thetaHistory.slice(-5)) - Math.min(...session.thetaHistory.slice(-5)) <= 0.5
    ));

    const result = getPlacementResult(session);
    assert.equal(result.totalQuestions, count);
    assert.ok(['A1', 'A2', 'B1', 'B2', 'C1'].includes(result.level));
  }
});

test('adaptive placement completes in range for every CEFR level and answer pattern', () => {
  const levelRank = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };

  for (const targetLevel of ['A1', 'A2', 'B1', 'B2', 'C1']) {
    for (const answerPattern of ['all-correct', 'all-wrong', 'target-level']) {
      let session = createPlacementSession(questions);

      while (true) {
        const question = selectNextQuestion(session, () => 0.2);
        if (!question) break;

        const isCorrect = answerPattern === 'all-correct'
          || (answerPattern === 'target-level'
            && levelRank[question.level] <= levelRank[targetLevel]);
        session = recordAnswer(
          session,
          question,
          isCorrect ? question.answer : (question.answer + 1) % 4
        );

        if (shouldFinish(session)) break;
      }

      assert.ok(
        session.responses.length >= MIN_QUESTIONS,
        `${targetLevel}/${answerPattern} stopped below ${MIN_QUESTIONS}`
      );
      assert.ok(
        session.responses.length <= MAX_QUESTIONS,
        `${targetLevel}/${answerPattern} exceeded ${MAX_QUESTIONS}`
      );

      const result = getPlacementResult(session);
      assert.ok(['A1', 'A2', 'B1', 'B2', 'C1'].includes(result.level));
      assert.equal(result.totalQuestions, session.responses.length);
      CATEGORIES.forEach((category) => {
        assert.ok(['A1', 'A2', 'B1', 'B2', 'C1'].includes(result.skills[category].level));
      });
    }
  }
});
