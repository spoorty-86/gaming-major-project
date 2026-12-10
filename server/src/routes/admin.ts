import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireAdmin } from '../auth.js';
import { addRewards } from '../progression.js';

const router = Router();
router.use(requireAuth, requireAdmin);

router.get('/overview', (_req, res) => {
  const totalStudents = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'student'").get() as { c: number }).c;
  const totalLessons = (db.prepare('SELECT COUNT(*) as c FROM lessons').get() as { c: number }).c;
  const totalGames = (db.prepare('SELECT COUNT(*) as c FROM games').get() as { c: number }).c;
  const totalProblems = (db.prepare('SELECT COUNT(*) as c FROM coding_problems').get() as { c: number }).c;
  const totalAssessQs = (db.prepare('SELECT COUNT(*) as c FROM assessment_questions').get() as { c: number }).c;
  const totalReferrals = (db.prepare('SELECT COUNT(*) as c FROM referrals').get() as { c: number }).c;
  const totalFeedback = (db.prepare('SELECT COUNT(*) as c FROM feedback').get() as { c: number }).c;
  const avgRatingRow = db.prepare('SELECT ROUND(AVG(rating), 2) as avg FROM feedback').get() as { avg: number | null };

  const worlds = db.prepare('SELECT id, slug, name FROM worlds ORDER BY order_index ASC').all();
  const levels = db.prepare(`
    SELECT dl.id, dl.world_id, dl.slug, dl.title, w.slug as world_slug, w.name as world_name
    FROM difficulty_levels dl JOIN worlds w ON w.id = dl.world_id
    ORDER BY w.order_index ASC, dl.order_index ASC
  `).all();

  const courseCompletion = db.prepare(`
    SELECT dl.id, dl.title, w.name as world_name,
           COUNT(sp.id) as enrolled_count,
           SUM(CASE WHEN sp.is_completed = 1 THEN 1 ELSE 0 END) as completed_count,
           ROUND(AVG(CASE WHEN sp.best_assessment_score > 0 THEN sp.best_assessment_score END), 1) as avg_score
    FROM difficulty_levels dl
    JOIN worlds w ON w.id = dl.world_id
    LEFT JOIN student_progress sp ON sp.difficulty_level_id = dl.id
    GROUP BY dl.id
    ORDER BY w.order_index ASC, dl.order_index ASC
  `).all();

  res.json({
    stats: {
      totalStudents,
      totalLessons,
      totalGames,
      totalProblems,
      totalAssessQs,
      totalReferrals,
      totalFeedback,
      avgRating: avgRatingRow.avg || 0,
    },
    worlds,
    levels,
    courseCompletion,
  });
});

// ================= LESSONS & VIDEOS CRUD =================
router.get('/lessons', (req, res) => {
  const levelId = req.query.levelId ? Number(req.query.levelId) : null;
  let sql = `
    SELECT t.id as topic_id, t.name as topic_name, t.slug as topic_slug, t.difficulty_level_id,
           dl.title as level_title, w.name as world_name,
           l.id as lesson_id, l.definition, l.introduction, l.detailed_explanation, l.syntax, l.summary,
           lv.id as video_id, lv.title as video_title, lv.video_url, lv.narration_script as video_narration,
           av.id as anim_id, av.title as anim_title, av.visual_metaphor, av.scene_type, av.character_name
    FROM topics t
    JOIN difficulty_levels dl ON dl.id = t.difficulty_level_id
    JOIN worlds w ON w.id = t.world_id
    JOIN lessons l ON l.topic_id = t.id
    JOIN lesson_videos lv ON lv.topic_id = t.id
    JOIN animated_videos av ON av.topic_id = t.id
  `;
  const params: number[] = [];
  if (levelId) {
    sql += ' WHERE t.difficulty_level_id = ?';
    params.push(levelId);
  }
  sql += ' ORDER BY w.order_index ASC, dl.order_index ASC, t.order_index ASC';
  res.json({ lessons: db.prepare(sql).all(...params) });
});

router.post('/lessons', (req, res) => {
  const {
    levelId,
    topicName,
    definition,
    introduction,
    detailedExplanation,
    syntax,
    summary,
    videoUrl,
    visualMetaphor,
    sceneType,
  } = req.body as {
    levelId: number;
    topicName: string;
    definition: string;
    introduction: string;
    detailedExplanation: string;
    syntax: string;
    summary: string;
    videoUrl?: string;
    visualMetaphor?: string;
    sceneType?: string;
  };

  const lvl = db.prepare('SELECT id, world_id FROM difficulty_levels WHERE id = ?').get(Number(levelId)) as
    | { id: number; world_id: number }
    | undefined;
  if (!lvl || !topicName || !definition) {
    res.status(400).json({ error: 'levelId, topicName, and definition are required.' });
    return;
  }

  const maxOrd = (
    db.prepare('SELECT COALESCE(MAX(order_index), 0) as m FROM topics WHERE difficulty_level_id = ?').get(lvl.id) as {
      m: number;
    }
  ).m;
  const slug = `${topicName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;

  const tRes = db.prepare(`
    INSERT INTO topics (difficulty_level_id, world_id, slug, name, order_index)
    VALUES (?, ?, ?, ?, ?)
  `).run(lvl.id, lvl.world_id, slug, topicName.trim(), maxOrd + 1);
  const tid = Number(tRes.lastInsertRowid);

  db.prepare(`
    INSERT INTO lessons (
      topic_id, introduction, detailed_explanation, definition, important_concepts_json,
      syntax, real_world_examples_json, practical_examples_json, advantages_applications,
      important_points_json, common_mistakes_json, summary, interview_questions_json
    ) VALUES (?, ?, ?, ?, '[]', ?, '[]', '[]', '', '[]', '[]', ?, '[]')
  `).run(tid, introduction || definition, detailedExplanation || definition, definition, syntax || '', summary || definition);

  db.prepare(`
    INSERT INTO lesson_videos (topic_id, title, duration_seconds, video_url, steps_json, narration_script, code_examples_json, summary)
    VALUES (?, ?, 180, ?, ?, ?, '[]', ?)
  `).run(
    tid,
    `${topicName} — Video Lesson`,
    videoUrl || '',
    JSON.stringify([{ title: 'Concept Overview', text: detailedExplanation || definition, code: syntax || '' }]),
    `${topicName}. ${introduction || definition}`,
    summary || definition
  );

  db.prepare(`
    INSERT INTO animated_videos (topic_id, title, visual_metaphor, character_name, scene_type, steps_json, keywords_json, real_life_example, narration_script)
    VALUES (?, ?, ?, 'Nova', ?, ?, '[]', ?, ?)
  `).run(
    tid,
    `${topicName} — Visual Animation`,
    visualMetaphor || `Visualizing ${topicName} step-by-step.`,
    sceneType || 'box_storage',
    JSON.stringify([{ label: 'Step 1', caption: definition, codeLine: syntax || '' }]),
    definition,
    visualMetaphor || definition
  );

  res.status(201).json({ topicId: tid });
});

router.put('/lessons/:topicId', (req, res) => {
  const tid = Number(req.params.topicId);
  const { topicName, definition, introduction, detailedExplanation, syntax, summary, videoUrl, visualMetaphor, sceneType } =
    req.body as Record<string, string>;

  if (topicName) db.prepare('UPDATE topics SET name = ? WHERE id = ?').run(topicName, tid);
  db.prepare(`
    UPDATE lessons SET definition = ?, introduction = ?, detailed_explanation = ?, syntax = ?, summary = ?
    WHERE topic_id = ?
  `).run(definition, introduction, detailedExplanation, syntax, summary, tid);

  if (typeof videoUrl === 'string') {
    db.prepare('UPDATE lesson_videos SET video_url = ?, summary = ? WHERE topic_id = ?').run(videoUrl, summary, tid);
  }
  if (visualMetaphor || sceneType) {
    db.prepare('UPDATE animated_videos SET visual_metaphor = COALESCE(?, visual_metaphor), scene_type = COALESCE(?, scene_type) WHERE topic_id = ?').run(
      visualMetaphor || null,
      sceneType || null,
      tid
    );
  }

  res.json({ ok: true });
});

router.delete('/lessons/:topicId', (req, res) => {
  db.prepare('DELETE FROM topics WHERE id = ?').run(Number(req.params.topicId));
  res.json({ ok: true });
});

// ================= GAMES MANAGEMENT =================
router.get('/games', (req, res) => {
  const levelId = req.query.levelId ? Number(req.query.levelId) : null;
  let sql = `
    SELECT g.id, g.game_number, g.game_type, g.title, g.instructions, g.difficulty_setting,
           g.time_limit_sec, g.xp_reward, g.coin_reward, dl.title as level_title, w.name as world_name
    FROM games g
    JOIN difficulty_levels dl ON dl.id = g.difficulty_level_id
    JOIN worlds w ON w.id = g.world_id
  `;
  const params: number[] = [];
  if (levelId) {
    sql += ' WHERE g.difficulty_level_id = ?';
    params.push(levelId);
  }
  sql += ' ORDER BY w.order_index ASC, dl.order_index ASC, g.game_number ASC';
  res.json({ games: db.prepare(sql).all(...params) });
});

router.put('/games/:id', (req, res) => {
  const id = Number(req.params.id);
  const { title, instructions, difficultySetting, timeLimitSec, xpReward, coinReward } = req.body as {
    title: string;
    instructions: string;
    difficultySetting: string;
    timeLimitSec: number;
    xpReward: number;
    coinReward: number;
  };
  db.prepare(`
    UPDATE games SET title = ?, instructions = ?, difficulty_setting = ?, time_limit_sec = ?, xp_reward = ?, coin_reward = ?
    WHERE id = ?
  `).run(title, instructions, difficultySetting, Number(timeLimitSec), Number(xpReward), Number(coinReward), id);
  res.json({ ok: true });
});

// ================= CODING PROBLEMS MANAGEMENT =================
router.get('/problems', (_req, res) => {
  const problems = db.prepare(`
    SELECT cp.*, dl.title as level_title, w.name as world_name
    FROM coding_problems cp
    JOIN difficulty_levels dl ON dl.id = cp.difficulty_level_id
    JOIN worlds w ON w.id = cp.world_id
    ORDER BY w.order_index ASC, dl.order_index ASC, cp.problem_number ASC
  `).all();
  res.json({ problems });
});

router.put('/problems/:id', (req, res) => {
  const id = Number(req.params.id);
  const { title, description, xpReward, coinReward, starterCode, solutionExplanation } = req.body as {
    title: string;
    description: string;
    xpReward: number;
    coinReward: number;
    starterCode: string;
    solutionExplanation: string;
  };
  db.prepare(`
    UPDATE coding_problems SET title = ?, description = ?, xp_reward = ?, coin_reward = ?, starter_code = ?, solution_explanation = ?
    WHERE id = ?
  `).run(title, description, Number(xpReward), Number(coinReward), starterCode, solutionExplanation, id);
  res.json({ ok: true });
});

// ================= ASSESSMENT QUESTIONS CRUD =================
router.get('/assessments/questions', (req, res) => {
  const levelId = req.query.levelId ? Number(req.query.levelId) : null;
  let sql = `
    SELECT aq.*, a.difficulty_level_id, dl.title as level_title, w.name as world_name, t.name as topic_name
    FROM assessment_questions aq
    JOIN assessments a ON a.id = aq.assessment_id
    JOIN difficulty_levels dl ON dl.id = a.difficulty_level_id
    JOIN worlds w ON w.id = a.world_id
    LEFT JOIN topics t ON t.id = aq.topic_id
  `;
  const params: number[] = [];
  if (levelId) {
    sql += ' WHERE a.difficulty_level_id = ?';
    params.push(levelId);
  }
  sql += ' ORDER BY w.order_index ASC, dl.order_index ASC, aq.question_number ASC';
  const rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
  res.json({
    questions: rows.map((r) => ({ ...r, options: JSON.parse(String(r.options_json || '[]')) })),
  });
});

router.post('/assessments/questions', (req, res) => {
  const { levelId, category, prompt, codeSnippet, options, correctAnswer, explanation } = req.body as {
    levelId: number;
    category: string;
    prompt: string;
    codeSnippet?: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  };
  const assess = db.prepare('SELECT id FROM assessments WHERE difficulty_level_id = ?').get(Number(levelId)) as
    | { id: number }
    | undefined;
  if (!assess || !prompt || !correctAnswer) {
    res.status(400).json({ error: 'levelId, prompt, and correctAnswer are required.' });
    return;
  }
  const maxQ = (
    db.prepare('SELECT COALESCE(MAX(question_number), 0) as m FROM assessment_questions WHERE assessment_id = ?').get(
      assess.id
    ) as { m: number }
  ).m;
  const info = db.prepare(`
    INSERT INTO assessment_questions (assessment_id, question_number, category, prompt, code_snippet, options_json, correct_answer, explanation)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(assess.id, maxQ + 1, category || 'mcq', prompt, codeSnippet || '', JSON.stringify(options || []), correctAnswer, explanation || '');
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

router.delete('/assessments/questions/:id', (req, res) => {
  db.prepare('DELETE FROM assessment_questions WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ================= STUDENTS, REWARDS & REFERRALS =================
router.get('/students', (_req, res) => {
  const students = db.prepare(`
    SELECT u.id, u.username, u.display_name, u.email, u.role, u.created_at,
           sp.xp, sp.coins, sp.level, sp.rank_title, sp.streak_days,
           (SELECT COUNT(*) FROM student_progress prog WHERE prog.user_id = u.id AND prog.is_completed = 1) as completed_levels,
           (SELECT COUNT(*) FROM certificates c WHERE c.user_id = u.id) as certificates_count
    FROM users u
    JOIN student_profiles sp ON sp.user_id = u.id
    ORDER BY sp.xp DESC, u.id ASC
  `).all();
  res.json({ students });
});

router.post('/students/:id/reward', (req, res) => {
  const uid = Number(req.params.id);
  const { xpDelta, coinsDelta, reason } = req.body as { xpDelta?: number; coinsDelta?: number; reason?: string };
  addRewards(uid, Number(xpDelta) || 0, Number(coinsDelta) || 0, 'admin_grant', null, reason || 'Admin reward grant');
  res.json({ ok: true });
});

router.patch('/students/:id/role', (req, res) => {
  const uid = Number(req.params.id);
  const { role } = req.body as { role?: 'student' | 'admin' };
  if (role !== 'student' && role !== 'admin') {
    res.status(400).json({ error: 'Invalid role' });
    return;
  }
  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, uid);
  res.json({ ok: true });
});

router.get('/referrals', (_req, res) => {
  const referrals = db.prepare(`
    SELECT r.*, u1.username as referrer_username, u2.username as referred_username
    FROM referrals r
    JOIN users u1 ON u1.id = r.referrer_user_id
    JOIN users u2 ON u2.id = r.referred_user_id
    ORDER BY r.created_at DESC
  `).all();
  res.json({ referrals });
});

// ================= HONEST FEEDBACK ANALYTICS =================
router.get('/feedback', (_req, res) => {
  const items = db.prepare(`
    SELECT f.*, u.username, t.name as topic_name
    FROM feedback f
    LEFT JOIN users u ON u.id = f.user_id
    LEFT JOIN topics t ON t.id = f.topic_id
    ORDER BY f.created_at DESC
    LIMIT 100
  `).all();

  const summary = db.prepare(`
    SELECT COUNT(*) as total,
           ROUND(AVG(rating), 2) as avg_rating,
           SUM(CASE WHEN reaction = 'happy' THEN 1 ELSE 0 END) as happy_count,
           SUM(CASE WHEN reaction = 'neutral' THEN 1 ELSE 0 END) as neutral_count,
           SUM(CASE WHEN reaction = 'unhappy' THEN 1 ELSE 0 END) as unhappy_count,
           SUM(CASE WHEN video_helpful = 0 THEN 1 ELSE 0 END) as video_needs_work,
           SUM(CASE WHEN understood = 0 THEN 1 ELSE 0 END) as not_understood_count
    FROM feedback
  `).get();

  const difficultTopics = db.prepare(`
    SELECT t.name as topic_name, COUNT(f.id) as feedback_count, ROUND(AVG(f.rating), 2) as avg_rating
    FROM feedback f
    JOIN topics t ON t.id = f.topic_id
    GROUP BY t.id
    HAVING avg_rating < 4.0 OR SUM(CASE WHEN f.understood = 0 THEN 1 ELSE 0 END) > 0
    ORDER BY avg_rating ASC
    LIMIT 10
  `).all();

  res.json({ summary, difficultTopics, items });
});

export default router;
