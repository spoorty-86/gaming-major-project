import { Router } from 'express';
import crypto from 'node:crypto';
import { db } from '../db.js';
import { requireAuth, type AuthedRequest } from '../auth.js';
import {
  addRewards,
  checkAndUnlockLevelProgression,
  getOrCreateProgress,
  getOrCreateLessonProgress,
  unlockNextLessonInLevel,
} from '../progression.js';

const router = Router();

// ================= PER-LESSON ASSESSMENT (5–10 RANDOMIZED QUESTIONS) =================
router.get('/lesson/:topicId', requireAuth, (req: AuthedRequest, res) => {
  const topicId = Number(req.params.topicId);
  const topic = db.prepare('SELECT id, name FROM topics WHERE id = ?').get(topicId) as
    | { id: number; name: string }
    | undefined;
  if (!topic) {
    res.status(404).json({ error: 'Lesson topic not found' });
    return;
  }

  const rows = db.prepare(`
    SELECT id, question_type, prompt, code_snippet, options_json
    FROM lesson_assessment_questions
    WHERE topic_id = ?
    ORDER BY RANDOM()
  `).all(topicId) as Array<Record<string, unknown>>;

  res.json({
    topic,
    passingScorePct: 70,
    questions: rows.map((q) => ({
      id: q.id,
      question_type: q.question_type,
      prompt: q.prompt,
      code_snippet: q.code_snippet,
      options: JSON.parse((q.options_json as string) || '[]'),
    })),
  });
});

router.post('/lesson/:topicId/submit', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const topicId = Number(req.params.topicId);
  const { answers } = req.body as { answers: Record<string, string> };

  const topic = db.prepare('SELECT id, difficulty_level_id, world_id, name, order_index FROM topics WHERE id = ?').get(
    topicId
  ) as { id: number; difficulty_level_id: number; world_id: number; name: string; order_index: number } | undefined;

  if (!topic) {
    res.status(404).json({ error: 'Lesson topic not found' });
    return;
  }

  const questions = db.prepare('SELECT * FROM lesson_assessment_questions WHERE topic_id = ?').all(topicId) as Array<{
    id: number;
    question_type: string;
    prompt: string;
    correct_answer: string;
    explanation: string;
  }>;

  let correctCount = 0;
  const breakdown = questions.map((q) => {
    const selected = answers?.[String(q.id)] || '';
    const isCorrect = selected === q.correct_answer;
    if (isCorrect) correctCount++;
    return {
      questionId: q.id,
      questionType: q.question_type,
      prompt: q.prompt,
      selectedAnswer: selected,
      correctAnswer: q.correct_answer,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const total = questions.length;
  const scorePct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const passed = scorePct >= 70;

  const lp = getOrCreateLessonProgress(userId, topicId, topic.difficulty_level_id, topic.order_index);
  const firstCompletion = passed && lp.is_completed === 0;

  let xpEarned = 0;
  let coinsEarned = 0;
  let unlockedNextTopicId: number | null = null;

  if (passed) {
    db.prepare(`
      UPDATE student_lesson_progress
      SET step_assessment_done = 1,
          assessment_best_score = MAX(assessment_best_score, ?),
          is_completed = 1,
          current_step = 6,
          completed_at = COALESCE(completed_at, datetime('now')),
          updated_at = datetime('now')
      WHERE id = ?
    `).run(scorePct, lp.id);

    if (firstCompletion) {
      xpEarned = 80;
      coinsEarned = 30;
      addRewards(userId, xpEarned, coinsEarned, 'lesson_assessment', topicId, `Lesson Mastered: ${topic.name}`, topic.world_id);
    }
    unlockedNextTopicId = unlockNextLessonInLevel(userId, topic.difficulty_level_id, topic.order_index);
  } else {
    db.prepare(`
      UPDATE student_lesson_progress
      SET assessment_best_score = MAX(assessment_best_score, ?),
          updated_at = datetime('now')
      WHERE id = ?
    `).run(scorePct, lp.id);
  }

  const progression = checkAndUnlockLevelProgression(userId, topic.difficulty_level_id);
  res.json({
    correctCount,
    total,
    scorePct,
    passed,
    passingScorePct: 70,
    xpEarned,
    coinsEarned,
    unlockedNextTopicId,
    breakdown,
    progression,
  });
});

router.get('/:levelId', requireAuth, (req: AuthedRequest, res) => {
  const levelId = Number(req.params.levelId);
  const assessment = db.prepare('SELECT * FROM assessments WHERE difficulty_level_id = ?').get(levelId) as
    | { id: number; title: string; time_limit_minutes: number; passing_score_pct: number; world_id: number }
    | undefined;

  if (!assessment) {
    res.status(404).json({ error: 'Assessment not found' });
    return;
  }

  const prog = getOrCreateProgress(req.user!.userId, levelId);
  if (req.user!.role !== 'admin' && prog.is_unlocked !== 1) {
    res.status(403).json({ error: 'Level is locked' });
    return;
  }

  const questions = db.prepare(`
    SELECT aq.id, aq.question_number, aq.category, aq.prompt, aq.code_snippet, aq.options_json,
           t.id as topic_id, t.name as topic_name, t.slug as topic_slug
    FROM assessment_questions aq
    LEFT JOIN topics t ON t.id = aq.topic_id
    WHERE aq.assessment_id = ?
    ORDER BY aq.question_number ASC
  `).all(assessment.id) as Array<Record<string, unknown>>;

  res.json({
    assessment,
    questions: questions.map((q) => ({
      ...q,
      options: JSON.parse((q.options_json as string) || '[]'),
    })),
  });
});

router.post('/:levelId/submit', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const levelId = Number(req.params.levelId);
  const { answers } = req.body as { answers: Record<string, string> };

  const assessment = db.prepare('SELECT * FROM assessments WHERE difficulty_level_id = ?').get(levelId) as
    | { id: number; world_id: number; title: string; passing_score_pct: number }
    | undefined;

  if (!assessment) {
    res.status(404).json({ error: 'Assessment not found' });
    return;
  }

  const questions = db.prepare(`
    SELECT aq.*, t.name as topic_name, t.slug as topic_slug
    FROM assessment_questions aq
    LEFT JOIN topics t ON t.id = aq.topic_id
    WHERE aq.assessment_id = ?
    ORDER BY aq.question_number ASC
  `).all(assessment.id) as Array<{
    id: number;
    topic_id: number | null;
    topic_name: string | null;
    topic_slug: string | null;
    question_number: number;
    category: string;
    prompt: string;
    code_snippet: string;
    correct_answer: string;
    explanation: string;
  }>;

  const attemptId = crypto.randomUUID();
  const insertAns = db.prepare(`
    INSERT INTO student_answers (user_id, assessment_id, attempt_id, question_id, selected_answer, is_correct)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  let correctCount = 0;
  const weakTopicsMap = new Map<number, { topicId: number; topicName: string; topicSlug: string; missed: number }>();

  const breakdown = questions.map((q) => {
    const selected = answers?.[String(q.id)] || '';
    const isCorrect = selected === q.correct_answer;
    if (isCorrect) {
      correctCount++;
    } else if (q.topic_id && q.topic_name && q.topic_slug) {
      const existing = weakTopicsMap.get(q.topic_id);
      if (existing) existing.missed++;
      else weakTopicsMap.set(q.topic_id, { topicId: q.topic_id, topicName: q.topic_name, topicSlug: q.topic_slug, missed: 1 });
    }

    insertAns.run(userId, assessment.id, attemptId, q.id, selected, isCorrect ? 1 : 0);

    return {
      questionId: q.id,
      questionNumber: q.question_number,
      category: q.category,
      prompt: q.prompt,
      selectedAnswer: selected,
      correctAnswer: q.correct_answer,
      isCorrect,
      explanation: q.explanation,
      topicId: q.topic_id,
      topicName: q.topic_name,
    };
  });

  const total = questions.length;
  const scorePct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const passed = scorePct >= assessment.passing_score_pct;

  const prog = getOrCreateProgress(userId, levelId);
  const firstPass = passed && prog.assessment_passed === 0;

  db.prepare(`
    UPDATE student_progress
    SET best_assessment_score = MAX(best_assessment_score, ?),
        assessment_passed = CASE WHEN ? = 1 THEN 1 ELSE assessment_passed END,
        last_section = 'assessment',
        updated_at = datetime('now')
    WHERE id = ?
  `).run(scorePct, passed ? 1 : 0, prog.id);

  let xpEarned = 0;
  let coinsEarned = 0;
  if (firstPass) {
    xpEarned = 250;
    coinsEarned = 100;
    addRewards(userId, xpEarned, coinsEarned, 'assessment', assessment.id, `Passed ${assessment.title}`, assessment.world_id);
  } else if (passed) {
    xpEarned = 50;
    coinsEarned = 15;
    addRewards(userId, xpEarned, coinsEarned, 'assessment', assessment.id, `Re-passed ${assessment.title}`, assessment.world_id);
  }

  const progression = checkAndUnlockLevelProgression(userId, levelId);

  res.json({
    attemptId,
    correctCount,
    total,
    scorePct,
    passed,
    passingScorePct: assessment.passing_score_pct,
    encouragement: passed
      ? 'Outstanding! Assessment passed.'
      : "Don't Give Up! Revisit the lessons and try again.",
    weakTopics: Array.from(weakTopicsMap.values()),
    breakdown,
    xpEarned,
    coinsEarned,
    progression,
  });
});

export default router;
