import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, type AuthedRequest } from '../auth.js';
import {
  addRewards,
  awardAchievement,
  checkAndUnlockLevelProgression,
  getOrCreateProgress,
  getOrCreateLessonProgress,
} from '../progression.js';

const router = Router();

function isPreviewOrAdmin(req: AuthedRequest): boolean {
  return req.user?.role === 'admin' || req.query.preview === '1' || req.headers['x-preview-mode'] === '1';
}

router.get('/worlds', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const worlds = db.prepare('SELECT * FROM worlds ORDER BY order_index ASC').all() as Array<{
    id: number;
    slug: string;
    name: string;
    subtitle: string;
    theme_name: string;
    description: string;
    accent_color: string;
    order_index: number;
  }>;

  const enriched = worlds.map((w) => {
    const levels = db
      .prepare('SELECT * FROM difficulty_levels WHERE world_id = ? ORDER BY order_index ASC')
      .all(w.id) as Array<{
      id: number;
      slug: string;
      title: string;
      description: string;
      order_index: number;
      xp_bonus: number;
      coin_bonus: number;
    }>;

    const levelDetails = levels.map((lvl) => {
      const prog = getOrCreateProgress(userId, lvl.id);
      const totalTopics = (
        db.prepare('SELECT COUNT(*) as cnt FROM topics WHERE difficulty_level_id = ?').get(lvl.id) as { cnt: number }
      ).cnt;
      const totalGames = (
        db.prepare('SELECT COUNT(*) as cnt FROM games WHERE difficulty_level_id = ?').get(lvl.id) as { cnt: number }
      ).cnt;
      const totalProblems = (
        db.prepare('SELECT COUNT(*) as cnt FROM coding_problems WHERE difficulty_level_id = ?').get(lvl.id) as {
          cnt: number;
        }
      ).cnt;

      const lessonsDone = (JSON.parse(prog.lessons_completed_json) as number[]).length;
      const videosDone = (JSON.parse(prog.videos_completed_json) as number[]).length;
      const animationsDone = (JSON.parse(prog.animations_watched_json) as number[]).length;
      const gamesDone = (JSON.parse(prog.games_completed_json) as number[]).length;
      const probsDone = (JSON.parse(prog.problems_completed_json) as number[]).length;

      const pct = Math.min(
        100,
        Math.round(
          ((lessonsDone / Math.max(1, totalTopics)) * 20 +
            (videosDone / Math.max(1, totalTopics)) * 20 +
            (gamesDone / Math.max(1, totalGames)) * 25 +
            (probsDone / Math.max(1, totalProblems)) * 15 +
            (prog.assessment_passed ? 20 : 0))
        )
      );

      return {
        ...lvl,
        is_unlocked: isPreviewOrAdmin(req) ? true : prog.is_unlocked === 1,
        is_completed: prog.is_completed === 1,
        progress_percent: pct,
        stats: {
          lessonsDone,
          totalTopics,
          videosDone,
          animationsDone,
          gamesDone,
          totalGames,
          probsDone,
          totalProblems,
          bestAssessmentScore: prog.best_assessment_score,
          assessmentPassed: prog.assessment_passed === 1,
        },
      };
    });

    const completedLevels = levelDetails.filter((l) => l.is_completed).length;
    const worldPct = Math.round(
      levelDetails.reduce((s, l) => s + l.progress_percent, 0) / Math.max(1, levelDetails.length)
    );

    return {
      ...w,
      completed_levels: completedLevels,
      total_levels: levelDetails.length,
      completion_percent: worldPct,
      levels: levelDetails,
    };
  });

  res.json({ worlds: enriched });
});

router.get('/worlds/:worldSlug/levels/:levelSlug', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const worldSlug = String(req.params.worldSlug);
  const levelSlug = String(req.params.levelSlug);

  const world = db.prepare('SELECT * FROM worlds WHERE slug = ?').get(worldSlug) as
    | { id: number; slug: string; name: string; subtitle: string; theme_name: string; accent_color: string }
    | undefined;
  if (!world) {
    res.status(404).json({ error: 'World not found' });
    return;
  }

  const level = db
    .prepare('SELECT * FROM difficulty_levels WHERE world_id = ? AND slug = ?')
    .get(world.id, levelSlug) as
    | { id: number; slug: string; title: string; description: string; order_index: number; xp_bonus: number; coin_bonus: number }
    | undefined;
  if (!level) {
    res.status(404).json({ error: 'Difficulty level not found' });
    return;
  }

  const prog = getOrCreateProgress(userId, level.id);
  if (!isPreviewOrAdmin(req) && prog.is_unlocked !== 1) {
    res.status(403).json({ error: 'This level is locked. Complete the previous level first!' });
    return;
  }

  // Save last visited world & level for "Continue from where you stopped"
  db.prepare('UPDATE student_profiles SET last_world_slug = ?, last_level_slug = ? WHERE user_id = ?').run(
    worldSlug,
    levelSlug,
    userId
  );

  const topicsRows = db.prepare(`
    SELECT t.id, t.slug, t.name, t.order_index,
           l.introduction, l.detailed_explanation, l.definition, l.important_concepts_json,
           l.syntax, l.real_world_examples_json, l.practical_examples_json,
           l.advantages_applications, l.important_points_json, l.common_mistakes_json,
           l.summary, l.interview_questions_json,
           lv.id as video_id, lv.title as video_title, lv.duration_seconds, lv.video_url,
           lv.steps_json as video_steps_json, lv.narration_script as video_narration,
           lv.code_examples_json as video_code_examples, lv.summary as video_summary,
           av.id as anim_id, av.title as anim_title, av.visual_metaphor, av.character_name,
           av.scene_type, av.steps_json as anim_steps_json, av.keywords_json as anim_keywords_json,
           av.real_life_example, av.narration_script as anim_narration,
           g.id as game_id, g.game_number, g.game_type, g.title as game_title,
           g.instructions as game_instructions, g.difficulty_setting as game_difficulty,
           g.time_limit_sec as game_time_limit, g.xp_reward as game_xp, g.coin_reward as game_coins,
           cp.id as prob_id, cp.problem_number as prob_number, cp.title as prob_title,
           cp.description as prob_desc, cp.input_format as prob_in_fmt, cp.output_format as prob_out_fmt,
           cp.sample_input as prob_sample_in, cp.sample_output as prob_sample_out,
           cp.example_explanation as prob_ex_exp, cp.hints_json as prob_hints_json,
           cp.starter_code as prob_starter, cp.solution_code as prob_solution,
           cp.solution_explanation as prob_sol_exp, cp.xp_reward as prob_xp, cp.coin_reward as prob_coins
    FROM topics t
    JOIN lessons l ON l.topic_id = t.id
    JOIN lesson_videos lv ON lv.topic_id = t.id
    JOIN animated_videos av ON av.topic_id = t.id
    LEFT JOIN games g ON g.topic_id = t.id
    LEFT JOIN coding_problems cp ON cp.topic_id = t.id
    WHERE t.difficulty_level_id = ?
    ORDER BY t.order_index ASC
  `).all(level.id) as Array<Record<string, unknown>>;

  const topics = topicsRows.map((r) => {
    const tid = Number(r.id);
    const ord = Number(r.order_index);
    const lp = getOrCreateLessonProgress(userId, tid, level.id, ord);

    return {
      id: tid,
      slug: r.slug,
      name: r.name,
      order_index: ord,
      lessonProgress: {
        current_step: lp.current_step,
        step_learn_done: lp.step_learn_done === 1,
        step_understand_done: lp.step_understand_done === 1,
        step_game_done: lp.step_game_done === 1,
        game_best_score: lp.game_best_score,
        step_coding_done: lp.step_coding_done === 1,
        step_assessment_done: lp.step_assessment_done === 1,
        assessment_best_score: lp.assessment_best_score,
        is_unlocked: isPreviewOrAdmin(req) ? true : lp.is_unlocked === 1,
        is_completed: lp.is_completed === 1,
      },
      lesson: {
        introduction: r.introduction,
        detailed_explanation: r.detailed_explanation,
        definition: r.definition,
        important_concepts: JSON.parse((r.important_concepts_json as string) || '[]'),
        syntax: r.syntax,
        real_world_examples: JSON.parse((r.real_world_examples_json as string) || '[]'),
        practical_examples: JSON.parse((r.practical_examples_json as string) || '[]'),
        advantages_applications: r.advantages_applications,
        important_points: JSON.parse((r.important_points_json as string) || '[]'),
        common_mistakes: JSON.parse((r.common_mistakes_json as string) || '[]'),
        summary: r.summary,
        interview_questions: JSON.parse((r.interview_questions_json as string) || '[]'),
      },
      video: {
        id: r.video_id,
        title: r.video_title,
        duration_seconds: r.duration_seconds,
        video_url: r.video_url,
        steps: JSON.parse((r.video_steps_json as string) || '[]'),
        narration_script: r.video_narration,
        code_examples: JSON.parse((r.video_code_examples as string) || '[]'),
        summary: r.video_summary,
      },
      animation: {
        id: r.anim_id,
        title: r.anim_title,
        visual_metaphor: r.visual_metaphor,
        character_name: r.character_name,
        scene_type: r.scene_type,
        steps: JSON.parse((r.anim_steps_json as string) || '[]'),
        keywords: JSON.parse((r.anim_keywords_json as string) || '[]'),
        real_life_example: r.real_life_example,
        narration_script: r.anim_narration,
      },
      game: r.game_id
        ? {
            id: r.game_id,
            game_number: r.game_number,
            game_type: r.game_type,
            title: r.game_title,
            instructions: r.game_instructions,
            difficulty_setting: r.game_difficulty,
            time_limit_sec: r.game_time_limit,
            xp_reward: r.game_xp,
            coin_reward: r.game_coins,
          }
        : null,
      codingProblem: r.prob_id
        ? {
            id: r.prob_id,
            problem_number: r.prob_number,
            title: r.prob_title,
            description: r.prob_desc,
            input_format: r.prob_in_fmt,
            output_format: r.prob_out_fmt,
            sample_input: r.prob_sample_in,
            sample_output: r.prob_sample_out,
            example_explanation: r.prob_ex_exp,
            hints: JSON.parse((r.prob_hints_json as string) || '[]'),
            starter_code: r.prob_starter,
            solution_code: r.prob_solution,
            solution_explanation: r.prob_sol_exp,
            xp_reward: r.prob_xp,
            coin_reward: r.prob_coins,
          }
        : null,
    };
  });

  const games = db.prepare(`
    SELECT g.id, g.game_number, g.game_type, g.title, g.instructions, g.difficulty_setting,
           g.time_limit_sec, g.xp_reward, g.coin_reward,
           (SELECT MAX(gs.score) FROM game_scores gs WHERE gs.game_id = g.id AND gs.user_id = ?) as best_score
    FROM games g
    WHERE g.difficulty_level_id = ?
    ORDER BY g.game_number ASC
  `).all(userId, level.id);

  const problems = db.prepare(`
    SELECT cp.id, cp.problem_number, cp.title, cp.description, cp.input_format, cp.output_format,
           cp.sample_input, cp.sample_output, cp.example_explanation, cp.starter_code,
           cp.solution_code, cp.solution_explanation, cp.xp_reward, cp.coin_reward
    FROM coding_problems cp
    WHERE cp.difficulty_level_id = ?
    ORDER BY cp.problem_number ASC
  `).all(level.id);

  const assessment = db.prepare('SELECT id, title, time_limit_minutes, passing_score_pct FROM assessments WHERE difficulty_level_id = ?').get(
    level.id
  );

  res.json({
    world,
    level,
    progress: {
      lessonsCompleted: JSON.parse(prog.lessons_completed_json) as number[],
      videosCompleted: JSON.parse(prog.videos_completed_json) as number[],
      animationsWatched: JSON.parse(prog.animations_watched_json) as number[],
      gamesCompleted: JSON.parse(prog.games_completed_json) as number[],
      problemsCompleted: JSON.parse(prog.problems_completed_json) as number[],
      bestAssessmentScore: prog.best_assessment_score,
      assessmentPassed: prog.assessment_passed === 1,
      isCompleted: prog.is_completed === 1,
      lastSection: prog.last_section,
    },
    topics,
    games,
    problems,
    assessment,
  });
});

router.post('/learning/complete-lesson/:topicId', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const topicId = Number(req.params.topicId);
  const topic = db.prepare('SELECT id, difficulty_level_id, world_id, name, order_index FROM topics WHERE id = ?').get(topicId) as
    | { id: number; difficulty_level_id: number; world_id: number; name: string; order_index: number }
    | undefined;
  if (!topic) {
    res.status(404).json({ error: 'Topic not found' });
    return;
  }

  const prog = getOrCreateProgress(userId, topic.difficulty_level_id);
  const arr = JSON.parse(prog.lessons_completed_json) as number[];
  let xpEarned = 0;
  let coinsEarned = 0;

  if (!arr.includes(topicId)) {
    arr.push(topicId);
    db.prepare(`
      UPDATE student_progress SET lessons_completed_json = ?, last_section = 'lessons', updated_at = datetime('now')
      WHERE id = ?
    `).run(JSON.stringify(arr), prog.id);
    xpEarned = 25;
    coinsEarned = 10;
    addRewards(userId, xpEarned, coinsEarned, 'lesson', topicId, `Lesson completed: ${topic.name}`, topic.world_id);
    awardAchievement(userId, 'first_lesson');
  }

  const lp = getOrCreateLessonProgress(userId, topicId, topic.difficulty_level_id, topic.order_index);
  db.prepare(`
    UPDATE student_lesson_progress
    SET step_learn_done = 1, current_step = MAX(current_step, 2), updated_at = datetime('now')
    WHERE id = ?
  `).run(lp.id);

  const progression = checkAndUnlockLevelProgression(userId, topic.difficulty_level_id);
  res.json({ ok: true, lessonsCompleted: arr, xpEarned, coinsEarned, progression });
});

router.post('/learning/complete-understand/:topicId', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const topicId = Number(req.params.topicId);
  const topic = db.prepare('SELECT id, difficulty_level_id, world_id, name, order_index FROM topics WHERE id = ?').get(topicId) as
    | { id: number; difficulty_level_id: number; world_id: number; name: string; order_index: number }
    | undefined;
  if (!topic) {
    res.status(404).json({ error: 'Topic not found' });
    return;
  }

  const lp = getOrCreateLessonProgress(userId, topicId, topic.difficulty_level_id, topic.order_index);
  let xpEarned = 0;
  let coinsEarned = 0;
  if (lp.step_understand_done === 0) {
    xpEarned = 20;
    coinsEarned = 5;
    addRewards(userId, xpEarned, coinsEarned, 'understand', topicId, `Understood: ${topic.name}`, topic.world_id);
  }
  db.prepare(`
    UPDATE student_lesson_progress
    SET step_understand_done = 1, current_step = MAX(current_step, 3), updated_at = datetime('now')
    WHERE id = ?
  `).run(lp.id);

  res.json({ ok: true, xpEarned, coinsEarned });
});

router.post('/learning/complete-video/:topicId', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const topicId = Number(req.params.topicId);
  const topic = db.prepare('SELECT id, difficulty_level_id, world_id, name FROM topics WHERE id = ?').get(topicId) as
    | { id: number; difficulty_level_id: number; world_id: number; name: string }
    | undefined;
  if (!topic) {
    res.status(404).json({ error: 'Topic not found' });
    return;
  }

  const prog = getOrCreateProgress(userId, topic.difficulty_level_id);
  const arr = JSON.parse(prog.videos_completed_json) as number[];
  let xpEarned = 0;
  let coinsEarned = 0;

  if (!arr.includes(topicId)) {
    arr.push(topicId);
    db.prepare(`
      UPDATE student_progress SET videos_completed_json = ?, last_section = 'understand', updated_at = datetime('now')
      WHERE id = ?
    `).run(JSON.stringify(arr), prog.id);
    xpEarned = 20;
    coinsEarned = 5;
    addRewards(userId, xpEarned, coinsEarned, 'video', topicId, `Video watched: ${topic.name}`, topic.world_id);
  }

  const progression = checkAndUnlockLevelProgression(userId, topic.difficulty_level_id);
  res.json({ ok: true, videosCompleted: arr, xpEarned, coinsEarned, progression });
});

router.post('/learning/complete-animation/:topicId', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const topicId = Number(req.params.topicId);
  const topic = db.prepare('SELECT id, difficulty_level_id, world_id, name FROM topics WHERE id = ?').get(topicId) as
    | { id: number; difficulty_level_id: number; world_id: number; name: string }
    | undefined;
  if (!topic) {
    res.status(404).json({ error: 'Topic not found' });
    return;
  }

  const prog = getOrCreateProgress(userId, topic.difficulty_level_id);
  const arr = JSON.parse(prog.animations_watched_json) as number[];
  let xpEarned = 0;
  let coinsEarned = 0;

  if (!arr.includes(topicId)) {
    arr.push(topicId);
    db.prepare(`
      UPDATE student_progress SET animations_watched_json = ?, last_section = 'understand', updated_at = datetime('now')
      WHERE id = ?
    `).run(JSON.stringify(arr), prog.id);
    xpEarned = 20;
    coinsEarned = 5;
    addRewards(userId, xpEarned, coinsEarned, 'animation', topicId, `Animated explanation: ${topic.name}`, topic.world_id);
  }

  res.json({ ok: true, animationsWatched: arr, xpEarned, coinsEarned });
});

export default router;
