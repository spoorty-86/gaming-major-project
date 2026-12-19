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

router.get('/:gameId', requireAuth, (req: AuthedRequest, res) => {
  const gameId = Number(req.params.gameId);
  const game = db.prepare(`
    SELECT g.*, w.slug as world_slug, w.name as world_name, w.accent_color,
           dl.slug as level_slug, dl.title as level_title, t.slug as topic_slug
    FROM games g
    JOIN worlds w ON w.id = g.world_id
    JOIN difficulty_levels dl ON dl.id = g.difficulty_level_id
    LEFT JOIN topics t ON t.id = g.topic_id
    WHERE g.id = ?
  `).get(gameId) as Record<string, unknown> | undefined;

  if (!game) {
    res.status(404).json({ error: 'Game not found' });
    return;
  }

  const prog = getOrCreateProgress(req.user!.userId, Number(game.difficulty_level_id));
  const isPreview = req.user!.role === 'admin' || req.headers['x-preview-mode'] === '1' || req.query.preview === '1';
  if (!isPreview && prog.is_unlocked !== 1) {
    res.status(403).json({ error: 'Level is locked' });
    return;
  }

  const prof = db.prepare(`
    SELECT sp.equipped_skin, s.primary_color, s.secondary_color, s.visor_color
    FROM student_profiles sp
    LEFT JOIN skins s ON s.code = sp.equipped_skin
    WHERE sp.user_id = ?
  `).get(req.user!.userId);

  const parsedPayload = JSON.parse((game.questions_json as string) || '{}') as {
    mode?: string;
    questions?: Array<Record<string, unknown>>;
    pairs?: Array<Record<string, unknown>>;
  };

  if (Array.isArray(parsedPayload.questions)) {
    parsedPayload.questions = [...parsedPayload.questions].sort(() => Math.random() - 0.5);
  }

  res.json({
    game: {
      ...game,
      payload: parsedPayload,
    },
    playerSkin: prof,
  });
});

router.post('/:gameId/submit', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const gameId = Number(req.params.gameId);
  const { score, maxScore, timeTakenSec } = req.body as {
    score: number;
    maxScore: number;
    timeTakenSec?: number;
  };

  const game = db.prepare('SELECT * FROM games WHERE id = ?').get(gameId) as
    | {
        id: number;
        difficulty_level_id: number;
        world_id: number;
        topic_id: number | null;
        title: string;
        xp_reward: number;
        coin_reward: number;
      }
    | undefined;

  if (!game) {
    res.status(404).json({ error: 'Game not found' });
    return;
  }

  const passed = maxScore > 0 && score / maxScore >= 0.5;
  const prog = getOrCreateProgress(userId, game.difficulty_level_id);
  const completedArr = JSON.parse(prog.games_completed_json) as number[];
  const firstWin = passed && !completedArr.includes(gameId);

  const xpEarned = firstWin ? game.xp_reward : 0;
  const coinsEarned = firstWin ? game.coin_reward : 0;

  db.prepare(`
    INSERT INTO game_scores (user_id, game_id, score, max_score, xp_earned, coins_earned, time_taken_sec)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(userId, gameId, score, maxScore, xpEarned, coinsEarned, timeTakenSec || 0);

  if (firstWin) {
    addRewards(userId, xpEarned, coinsEarned, 'game', gameId, `Game: ${game.title}`, game.world_id);
    completedArr.push(gameId);
    db.prepare(`
      UPDATE student_progress SET games_completed_json = ?, last_section = 'games', updated_at = datetime('now')
      WHERE id = ?
    `).run(JSON.stringify(completedArr), prog.id);
    awardAchievement(userId, 'first_game');
  }

  if (game.topic_id) {
    const tRow = db.prepare('SELECT order_index FROM topics WHERE id = ?').get(game.topic_id) as
      | { order_index: number }
      | undefined;
    const lp = getOrCreateLessonProgress(userId, game.topic_id, game.difficulty_level_id, tRow?.order_index || 1);
    const pct = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
    db.prepare(`
      UPDATE student_lesson_progress
      SET game_best_score = MAX(game_best_score, ?),
          step_game_done = CASE WHEN ? = 1 THEN 1 ELSE step_game_done END,
          current_step = CASE WHEN ? = 1 THEN MAX(current_step, 4) ELSE current_step END,
          updated_at = datetime('now')
      WHERE id = ?
    `).run(pct, passed ? 1 : 0, passed ? 1 : 0, lp.id);
  }

  const progression = checkAndUnlockLevelProgression(userId, game.difficulty_level_id);
  res.json({
    ok: true,
    passed,
    xpEarned,
    coinsEarned,
    gamesCompleted: completedArr,
    progression,
  });
});

export default router;
