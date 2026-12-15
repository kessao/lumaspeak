// Spaced Repetition System (SM-2 inspired) for Orange English
// Intervals in minutes for levels 0..5:
// Level 0 (mistake): 10 min
// Level 1: 4 hours (240 min)
// Level 2: 1 day (1440 min)
// Level 3: 3 days (4320 min)
// Level 4: 7 days (10080 min)
// Level 5 (automated!): 21 days (30240 min)

const INTERVALS_MIN = [10, 240, 1440, 4320, 10080, 30240];

export function recordSrsResult(state, cardId, isCorrect) {
  const now = Date.now();
  const prev = state.srs[cardId] || {
    level: 0,
    dueAt: now,
    correctCount: 0,
    wrongCount: 0,
    lastReviewedAt: null
  };

  let nextLevel = prev.level;
  if (isCorrect) {
    nextLevel = Math.min(5, prev.level + 1);
    prev.correctCount += 1;
  } else {
    nextLevel = Math.max(0, prev.level - 2);
    prev.wrongCount += 1;
  }

  const intervalMin = INTERVALS_MIN[nextLevel] ?? 10;
  state.srs[cardId] = {
    level: nextLevel,
    dueAt: now + intervalMin * 60 * 1000,
    correctCount: prev.correctCount,
    wrongCount: prev.wrongCount,
    lastReviewedAt: now
  };
}

export function getAllCards(lessons) {
  const cards = [];
  for (const lesson of lessons) {
    for (const ex of lesson.exercises) {
      if (ex.en && ex.ru) {
        cards.push({
          ...ex,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          lessonNumber: lesson.number
        });
      }
    }
  }
  return cards;
}

export function getDueCards(state, lessons, limit = 12) {
  const now = Date.now();
  const all = getAllCards(lessons);
  const due = [];

  for (const card of all) {
    const rec = state.srs[card.id];
    if (rec && rec.dueAt <= now) {
      due.push({ card, rec, overdueMs: now - rec.dueAt });
    }
  }

  // Prioritize mistakes (low level) and most overdue
  due.sort((a, b) => {
    if (a.rec.level !== b.rec.level) return a.rec.level - b.rec.level;
    return b.overdueMs - a.overdueMs;
  });

  return due.slice(0, limit).map((item) => item.card);
}

export function getSrsSummary(state, lessons) {
  const now = Date.now();
  const all = getAllCards(lessons);
  let learned = 0;
  let mastered = 0;
  let dueCount = 0;
  let weakCount = 0;

  for (const card of all) {
    const rec = state.srs[card.id];
    if (!rec) continue;
    learned += 1;
    if (rec.level >= 4) mastered += 1;
    if (rec.wrongCount > 0 && rec.level <= 1) weakCount += 1;
    if (rec.dueAt <= now) dueCount += 1;
  }

  return {
    total: all.length,
    learned,
    mastered,
    dueCount,
    weakCount
  };
}
