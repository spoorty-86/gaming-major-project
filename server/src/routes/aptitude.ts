import { Router } from 'express';
import { requireAuth, type AuthedRequest } from '../auth.js';
import { db } from '../db.js';
import { addRewards, awardAchievement } from '../progression.js';
import {
  APTITUDE_QUESTION_BANK,
  APTITUDE_TOPIC_META_MAP,
  type AptitudeQuestionItem,
} from '../curriculum/aptitudeData.js';

const router = Router();

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

router.get('/questions', requireAuth, (req: AuthedRequest, res) => {
  const section = String(req.query.section || 'all');
  const difficulty = String(req.query.difficulty || 'all');
  const topicSlug = String(req.query.topicSlug || 'all');
  const company = String(req.query.company || 'all');
  const count = Math.min(40, Math.max(1, Number(req.query.count || 10)));

  let pool: AptitudeQuestionItem[] = [...APTITUDE_QUESTION_BANK];

  if (section !== 'all') {
    pool = pool.filter((q) => q.section === section);
  }
  if (difficulty !== 'all') {
    pool = pool.filter((q) => q.difficulty === difficulty);
  }
  if (topicSlug !== 'all') {
    pool = pool.filter((q) => q.topicSlug === topicSlug);
  }
  if (company !== 'all') {
    const companyMatches = pool.filter((q) => q.companyTag.toLowerCase() === company.toLowerCase());
    if (companyMatches.length >= 5) {
      pool = companyMatches;
    } else {
      const rest = shuffle(pool.filter((q) => q.companyTag.toLowerCase() !== company.toLowerCase()));
      pool = [...companyMatches, ...rest];
    }
  }

  const selected = shuffle(pool).slice(0, count);
  res.json({
    disclaimer:
      'Practice questions inspired by common campus placement assessment patterns. These are original educational practice items, not official or leaked company exam papers.',
    questions: selected.map((q) => ({
      id: q.id,
      topicSlug: q.topicSlug,
      topicName: q.topicName,
      section: q.section,
      difficulty: q.difficulty,
      companyTag: q.companyTag,
      question: q.question,
      options: q.options,
    })),
  });
});

router.post('/submit', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const {
    mode = 'practice',
    section = 'all',
    difficulty = 'all',
    companyTag = null,
    timeTakenSec = 60,
    answers = [],
  } = req.body as {
    mode?: string;
    section?: string;
    difficulty?: string;
    companyTag?: string | null;
    timeTakenSec?: number;
    answers?: Array<{ questionId: string; selectedOption: string }>;
  };

  if (!Array.isArray(answers) || answers.length === 0) {
    res.status(400).json({ error: 'At least one answer is required.' });
    return;
  }

  const qMap = new Map(APTITUDE_QUESTION_BANK.map((q) => [q.id, q]));
  let correctCount = 0;
  const topicStats: Record<string, { topicName: string; total: number; correct: number }> = {};

  const results = answers.map((ans) => {
    const q = qMap.get(ans.questionId);
    if (!q) {
      return {
        questionId: ans.questionId,
        correct: false,
        selectedOption: ans.selectedOption,
        correctAnswer: '',
        solution: 'Question not found.',
        shortcut: '',
      };
    }

    const isCorrect = ans.selectedOption === q.correctAnswer;
    if (isCorrect) correctCount++;

    if (!topicStats[q.topicSlug]) {
      topicStats[q.topicSlug] = { topicName: q.topicName, total: 0, correct: 0 };
    }
    topicStats[q.topicSlug].total++;
    if (isCorrect) topicStats[q.topicSlug].correct++;

    return {
      questionId: q.id,
      topicName: q.topicName,
      question: q.question,
      correct: isCorrect,
      selectedOption: ans.selectedOption,
      correctAnswer: q.correctAnswer,
      solution: q.solution,
      shortcut: q.shortcut,
    };
  });

  const totalQuestions = answers.length;
  const accuracyPct = Math.round((correctCount / totalQuestions) * 100);
  const xpAwarded = correctCount * 10 + (accuracyPct >= 70 ? 30 : 0);
  const coinAwarded = correctCount * 4 + (accuracyPct >= 70 ? 15 : 0);

  db.prepare(
    `INSERT INTO aptitude_practice_attempts
     (user_id, mode, section, difficulty, company_tag, total_questions, correct_count, accuracy_pct, time_taken_sec, xp_awarded, coin_awarded, topic_breakdown_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    userId,
    mode,
    section,
    difficulty,
    companyTag,
    totalQuestions,
    correctCount,
    accuracyPct,
    Math.max(1, Math.round(timeTakenSec)),
    xpAwarded,
    coinAwarded,
    JSON.stringify(topicStats)
  );

  if (xpAwarded > 0 || coinAwarded > 0) {
    addRewards(userId, xpAwarded, coinAwarded, 'aptitude_practice', null, `Aptitude ${mode} (${accuracyPct}%)`);
  }
  if (accuracyPct >= 70 && totalQuestions >= 10) {
    awardAchievement(userId, 'aptitude_master');
  }

  res.json({
    totalQuestions,
    correctCount,
    incorrectCount: totalQuestions - correctCount,
    accuracyPct,
    avgTimePerQuestionSec: Number((Math.max(1, timeTakenSec) / totalQuestions).toFixed(1)),
    xpAwarded,
    coinAwarded,
    topicStats,
    results,
  });
});

router.get('/progress', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.user!.userId;

  const worldRow = db.prepare("SELECT id FROM worlds WHERE slug = 'aptitude'").get() as { id: number } | undefined;
  let completedTopics = 0;
  let totalTopics = 54;

  if (worldRow) {
    const totals = db
      .prepare('SELECT COUNT(*) as cnt FROM topics WHERE world_id = ?')
      .get(worldRow.id) as { cnt: number };
    totalTopics = totals.cnt || 54;

    const done = db
      .prepare(
        `SELECT COUNT(*) as cnt FROM student_lesson_progress slp
         JOIN topics t ON t.id = slp.topic_id
         WHERE slp.user_id = ? AND t.world_id = ? AND slp.is_completed = 1`
      )
      .get(userId, worldRow.id) as { cnt: number };
    completedTopics = done.cnt || 0;
  }

  const attempts = db
    .prepare(
      `SELECT id, mode, section, difficulty, company_tag, total_questions, correct_count, accuracy_pct, time_taken_sec, xp_awarded, coin_awarded, topic_breakdown_json, created_at
       FROM aptitude_practice_attempts
       WHERE user_id = ?
       ORDER BY id DESC`
    )
    .all(userId) as Array<{
    id: number;
    mode: string;
    section: string;
    difficulty: string;
    company_tag: string | null;
    total_questions: number;
    correct_count: number;
    accuracy_pct: number;
    time_taken_sec: number;
    xp_awarded: number;
    coin_awarded: number;
    topic_breakdown_json: string;
    created_at: string;
  }>;

  let questionsAttempted = 0;
  let correctAnswers = 0;
  let totalTimeSec = 0;
  const aggregatedTopics: Record<string, { topicName: string; total: number; correct: number }> = {};

  for (const a of attempts) {
    questionsAttempted += a.total_questions;
    correctAnswers += a.correct_count;
    totalTimeSec += a.time_taken_sec;
    try {
      const parsed = JSON.parse(a.topic_breakdown_json) as Record<
        string,
        { topicName: string; total: number; correct: number }
      >;
      for (const [slug, stat] of Object.entries(parsed)) {
        if (!aggregatedTopics[slug]) {
          aggregatedTopics[slug] = { topicName: stat.topicName, total: 0, correct: 0 };
        }
        aggregatedTopics[slug].total += stat.total;
        aggregatedTopics[slug].correct += stat.correct;
      }
    } catch {
      // Ignore malformed breakdown
    }
  }

  const topicList = Object.entries(aggregatedTopics).map(([slug, st]) => ({
    slug,
    topicName: st.topicName,
    total: st.total,
    correct: st.correct,
    accuracyPct: Math.round((st.correct / Math.max(1, st.total)) * 100),
  }));

  const strongTopics = topicList.filter((t) => t.accuracyPct >= 70).slice(0, 6);
  const weakTopics = topicList.filter((t) => t.accuracyPct < 70).slice(0, 6);

  const topicsCatalog = Array.from(APTITUDE_TOPIC_META_MAP.values()).map((t) => ({
    slug: t.slug,
    name: t.name,
    section: t.section,
    level: t.level,
  }));

  res.json({
    completedTopics,
    totalTopics,
    questionsAttempted,
    correctAnswers,
    incorrectAnswers: Math.max(0, questionsAttempted - correctAnswers),
    accuracyPct: questionsAttempted > 0 ? Math.round((correctAnswers / questionsAttempted) * 100) : 0,
    avgTimePerQuestionSec:
      questionsAttempted > 0 ? Number((totalTimeSec / questionsAttempted).toFixed(1)) : 0,
    mockTests: attempts.filter((a) => a.mode === 'mock' || a.mode === 'company').slice(0, 8),
    recentAttempts: attempts.slice(0, 10),
    strongTopics,
    weakTopics,
    topicsCatalog,
  });
});

export default router;
