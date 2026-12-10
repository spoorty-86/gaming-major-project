import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, type AuthedRequest } from '../auth.js';
import { awardAchievement } from '../progression.js';

const router = Router();

router.get('/dashboard', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.user!.userId;

  const user = db.prepare(`
    SELECT u.id, u.username, u.display_name, u.role,
           sp.xp, sp.coins, sp.level, sp.rank_title, sp.streak_days,
           sp.equipped_skin, sp.unlocked_skins_json, sp.last_world_slug, sp.last_level_slug,
           s.name as skin_name, rc.code as referral_code
    FROM users u
    JOIN student_profiles sp ON sp.user_id = u.id
    LEFT JOIN skins s ON s.code = sp.equipped_skin
    LEFT JOIN referral_codes rc ON rc.user_id = u.id
    WHERE u.id = ?
  `).get(userId) as Record<string, unknown>;

  const lastWorld = String(user.last_world_slug || 'python');
  const lastLevel = String(user.last_level_slug || 'basic');

  // Active level detailed stats
  const activeLvl = db.prepare(`
    SELECT dl.id, dl.slug, dl.title, w.slug as world_slug, w.name as world_name
    FROM difficulty_levels dl
    JOIN worlds w ON w.id = dl.world_id
    WHERE w.slug = ? AND dl.slug = ?
  `).get(lastWorld, lastLevel) as
    | { id: number; slug: string; title: string; world_slug: string; world_name: string }
    | undefined;

  let activeLevelStats = null;
  if (activeLvl) {
    const prog = db
      .prepare('SELECT * FROM student_progress WHERE user_id = ? AND difficulty_level_id = ?')
      .get(userId, activeLvl.id) as Record<string, unknown> | undefined;

    const totalTopics = (
      db.prepare('SELECT COUNT(*) as cnt FROM topics WHERE difficulty_level_id = ?').get(activeLvl.id) as { cnt: number }
    ).cnt;
    const totalGames = (
      db.prepare('SELECT COUNT(*) as cnt FROM games WHERE difficulty_level_id = ?').get(activeLvl.id) as { cnt: number }
    ).cnt;
    const totalProblems = (
      db.prepare('SELECT COUNT(*) as cnt FROM coding_problems WHERE difficulty_level_id = ?').get(activeLvl.id) as {
        cnt: number;
      }
    ).cnt;

    const lessonsDone = prog ? (JSON.parse(String(prog.lessons_completed_json)) as number[]).length : 0;
    const videosDone = prog ? (JSON.parse(String(prog.videos_completed_json)) as number[]).length : 0;
    const animationsDone = prog ? (JSON.parse(String(prog.animations_watched_json)) as number[]).length : 0;
    const gamesDone = prog ? (JSON.parse(String(prog.games_completed_json)) as number[]).length : 0;
    const probsDone = prog ? (JSON.parse(String(prog.problems_completed_json)) as number[]).length : 0;
    const bestAssessmentScore = prog ? Number(prog.best_assessment_score) : 0;

    activeLevelStats = {
      ...activeLvl,
      lessonsDone,
      totalTopics,
      videosDone,
      animationsDone,
      gamesDone,
      totalGames,
      probsDone,
      totalProblems,
      bestAssessmentScore,
      assessmentMax: 20,
      assessmentCorrectApprox: Math.round((bestAssessmentScore / 100) * 20),
      lastSection: prog ? String(prog.last_section) : 'lessons',
    };
  }

  // Overall progress across all 9 levels
  const allLevels = db.prepare('SELECT id FROM difficulty_levels').all() as Array<{ id: number }>;
  const completedLevelsCount = (
    db.prepare('SELECT COUNT(*) as cnt FROM student_progress WHERE user_id = ? AND is_completed = 1').get(userId) as {
      cnt: number;
    }
  ).cnt;
  const overallProgressPct = Math.round((completedLevelsCount / Math.max(1, allLevels.length)) * 100);

  // Badges
  const badges = db.prepare(`
    SELECT a.*, ua.earned_at
    FROM user_achievements ua
    JOIN achievements a ON a.id = ua.achievement_id
    WHERE ua.user_id = ?
    ORDER BY ua.earned_at DESC
  `).all(userId);

  const globalRank = (
    db.prepare("SELECT COUNT(*) + 1 as rank FROM student_profiles sp JOIN users u ON u.id = sp.user_id WHERE u.role = 'student' AND sp.xp > ?").get(
      Number(user.xp)
    ) as { rank: number }
  ).rank;

  res.json({
    user: {
      ...user,
      unlocked_skins: JSON.parse(String(user.unlocked_skins_json || '["cyber-scout"]')),
      global_rank: globalRank,
      overall_progress_pct: overallProgressPct,
    },
    activeLevelStats,
    badges,
  });
});

// ================= HONEST FEEDBACK =================
router.post('/feedback', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const {
    targetType,
    targetId,
    topicId,
    rating,
    reaction,
    understood,
    easyToUnderstand,
    videoHelpful,
    animatedUseful,
    gameInteresting,
    difficultyFaced,
    suggestions,
    isAnonymous,
  } = req.body as {
    targetType: 'lesson' | 'game' | 'assessment' | 'video';
    targetId?: number;
    topicId?: number;
    rating: number;
    reaction: 'happy' | 'neutral' | 'unhappy';
    understood?: boolean;
    easyToUnderstand?: boolean;
    videoHelpful?: boolean;
    animatedUseful?: boolean;
    gameInteresting?: boolean;
    difficultyFaced?: string;
    suggestions?: string;
    isAnonymous?: boolean;
  };

  if (!rating || rating < 1 || rating > 5) {
    res.status(400).json({ error: 'Rating must be between 1 and 5.' });
    return;
  }

  db.prepare(`
    INSERT INTO feedback (
      user_id, target_type, target_id, topic_id, rating, reaction,
      understood, easy_to_understand, video_helpful, animated_useful, game_interesting,
      difficulty_faced, suggestions, is_anonymous
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    isAnonymous ? null : userId,
    targetType || 'lesson',
    targetId || null,
    topicId || null,
    Number(rating),
    reaction || 'happy',
    understood === false ? 0 : 1,
    easyToUnderstand === false ? 0 : 1,
    videoHelpful === false ? 0 : 1,
    animatedUseful === false ? 0 : 1,
    gameInteresting === false ? 0 : 1,
    (difficultyFaced || '').trim(),
    (suggestions || '').trim(),
    isAnonymous ? 1 : 0
  );

  const badge = awardAchievement(userId, 'honest_critic');
  res.status(201).json({ ok: true, badge });
});

// ================= INVITE FRIENDS / REFERRALS =================
router.get('/referrals', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const refRow = db.prepare('SELECT code FROM referral_codes WHERE user_id = ?').get(userId) as
    | { code: string }
    | undefined;

  const referrals = db.prepare(`
    SELECT r.*, u.username, u.display_name, sp.xp, sp.level
    FROM referrals r
    JOIN users u ON u.id = r.referred_user_id
    JOIN student_profiles sp ON sp.user_id = u.id
    WHERE r.referrer_user_id = ?
    ORDER BY r.created_at DESC
  `).all(userId) as Array<Record<string, unknown>>;

  const totalInvited = referrals.length;
  const successful = referrals.filter((r) => r.status === 'verified').length;
  const pending = referrals.filter((r) => r.status === 'pending').length;
  const coinsEarned = referrals.reduce((s, r) => s + Number(r.referrer_coins_awarded || 0), 0);

  const referralLeaderboard = db.prepare(`
    SELECT u.id, u.username, u.display_name, rc.code,
           COUNT(r.id) as referral_count,
           COALESCE(SUM(r.referrer_coins_awarded), 0) as coins_earned
    FROM users u
    JOIN referral_codes rc ON rc.user_id = u.id
    LEFT JOIN referrals r ON r.referrer_user_id = u.id AND r.status = 'verified'
    WHERE u.role = 'student'
    GROUP BY u.id
    ORDER BY referral_count DESC, coins_earned DESC
    LIMIT 15
  `).all();

  res.json({
    referralCode: refRow?.code || '',
    totalInvited,
    successful,
    pending,
    coinsEarned,
    referrals,
    referralLeaderboard,
  });
});

// ================= 5 LEADERBOARDS =================
router.get('/leaderboard', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const tab = String(req.query.tab || 'global');
  const worldSlug = String(req.query.worldSlug || 'python');

  let whereTime = '';
  let worldFilter = '';
  const params: Array<string | number> = [];

  if (tab === 'weekly') {
    whereTime = "AND l.created_at >= datetime('now', '-7 days')";
  } else if (tab === 'monthly') {
    whereTime = "AND l.created_at >= datetime('now', '-30 days')";
  } else if (tab === 'world') {
    const w = db.prepare('SELECT id FROM worlds WHERE slug = ?').get(worldSlug) as { id: number } | undefined;
    if (w) {
      worldFilter = 'AND l.world_id = ?';
      params.push(w.id);
    }
  }

  let friendIdsClause = '';
  if (tab === 'friends') {
    const invited = db
      .prepare('SELECT referred_user_id as id FROM referrals WHERE referrer_user_id = ? UNION SELECT referrer_user_id as id FROM referrals WHERE referred_user_id = ?')
      .all(userId, userId) as Array<{ id: number }>;
    const ids = Array.from(new Set([userId, ...invited.map((x) => x.id)]));
    friendIdsClause = `AND u.id IN (${ids.join(',')})`;
  }

  let rows: Array<Record<string, unknown>> = [];
  if (tab === 'weekly' || tab === 'monthly' || tab === 'world') {
    rows = db.prepare(`
      SELECT u.id, u.username, u.display_name, sp.level, sp.rank_title, sp.streak_days,
             s.primary_color as skin_color,
             COALESCE(SUM(l.xp_delta), sp.xp) as xp,
             (SELECT COUNT(*) FROM certificates c WHERE c.user_id = u.id AND c.certificate_type IN ('python','java','sql')) as completed_worlds,
             COALESCE((SELECT ROUND(AVG(prog.best_assessment_score)) FROM student_progress prog WHERE prog.user_id = u.id AND prog.best_assessment_score > 0), 0) as avg_assessment_score
      FROM users u
      JOIN student_profiles sp ON sp.user_id = u.id
      LEFT JOIN skins s ON s.code = sp.equipped_skin
      LEFT JOIN leaderboards l ON l.user_id = u.id ${whereTime} ${worldFilter}
      WHERE u.role = 'student'
      GROUP BY u.id
      ORDER BY xp DESC, avg_assessment_score DESC
      LIMIT 50
    `).all(...params) as Array<Record<string, unknown>>;
  } else {
    rows = db.prepare(`
      SELECT u.id, u.username, u.display_name, sp.xp, sp.level, sp.rank_title, sp.streak_days,
             s.primary_color as skin_color,
             (SELECT COUNT(*) FROM certificates c WHERE c.user_id = u.id AND c.certificate_type IN ('python','java','sql')) as completed_worlds,
             COALESCE((SELECT ROUND(AVG(prog.best_assessment_score)) FROM student_progress prog WHERE prog.user_id = u.id AND prog.best_assessment_score > 0), 0) as avg_assessment_score
      FROM users u
      JOIN student_profiles sp ON sp.user_id = u.id
      LEFT JOIN skins s ON s.code = sp.equipped_skin
      WHERE u.role = 'student' ${friendIdsClause}
      ORDER BY sp.xp DESC, avg_assessment_score DESC
      LIMIT 50
    `).all() as Array<Record<string, unknown>>;
  }

  res.json({
    tab,
    leaderboard: rows.map((r, i) => ({
      rank: i + 1,
      ...r,
    })),
  });
});

// ================= PROFILE, SKINS, CERTIFICATES =================
router.get('/profile', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const user = db.prepare(`
    SELECT u.id, u.username, u.display_name, u.email, u.role, u.created_at,
           sp.xp, sp.coins, sp.level, sp.rank_title, sp.streak_days,
           sp.equipped_skin, sp.unlocked_skins_json
    FROM users u
    JOIN student_profiles sp ON sp.user_id = u.id
    WHERE u.id = ?
  `).get(userId) as Record<string, unknown>;

  const achievements = db.prepare(`
    SELECT a.*, ua.earned_at
    FROM achievements a
    LEFT JOIN user_achievements ua ON ua.achievement_id = a.id AND ua.user_id = ?
    ORDER BY (ua.earned_at IS NOT NULL) DESC, a.id ASC
  `).all(userId);

  const skins = db.prepare('SELECT * FROM skins ORDER BY price_coins ASC').all();
  const certificates = db
    .prepare('SELECT * FROM certificates WHERE user_id = ? ORDER BY issued_at DESC')
    .all(userId);

  const recentRewards = db
    .prepare('SELECT * FROM rewards WHERE user_id = ? ORDER BY created_at DESC LIMIT 12')
    .all(userId);

  res.json({
    user: {
      ...user,
      unlocked_skins: JSON.parse(String(user.unlocked_skins_json || '["cyber-scout"]')),
    },
    achievements,
    skins,
    certificates,
    recentRewards,
  });
});

router.post('/profile/skins/buy', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { skinCode } = req.body as { skinCode?: string };
  const skin = db.prepare('SELECT * FROM skins WHERE code = ?').get(skinCode || '') as
    | { code: string; price_coins: number }
    | undefined;
  if (!skin) {
    res.status(404).json({ error: 'Skin not found' });
    return;
  }

  const prof = db
    .prepare('SELECT coins, unlocked_skins_json FROM student_profiles WHERE user_id = ?')
    .get(userId) as { coins: number; unlocked_skins_json: string };
  const unlocked = JSON.parse(prof.unlocked_skins_json || '["cyber-scout"]') as string[];

  if (unlocked.includes(skin.code)) {
    res.status(400).json({ error: 'You already own this skin.' });
    return;
  }
  if (prof.coins < skin.price_coins) {
    res.status(400).json({ error: `Need ${skin.price_coins} coins to unlock.` });
    return;
  }

  unlocked.push(skin.code);
  db.prepare(`
    UPDATE student_profiles SET coins = coins - ?, unlocked_skins_json = ?, equipped_skin = ? WHERE user_id = ?
  `).run(skin.price_coins, JSON.stringify(unlocked), skin.code, userId);

  res.json({ ok: true, equipped_skin: skin.code, unlocked_skins: unlocked });
});

router.post('/profile/skins/equip', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { skinCode } = req.body as { skinCode?: string };
  const prof = db
    .prepare('SELECT unlocked_skins_json FROM student_profiles WHERE user_id = ?')
    .get(userId) as { unlocked_skins_json: string };
  const unlocked = JSON.parse(prof.unlocked_skins_json || '["cyber-scout"]') as string[];

  if (!skinCode || !unlocked.includes(skinCode)) {
    res.status(403).json({ error: 'Skin not unlocked.' });
    return;
  }

  db.prepare('UPDATE student_profiles SET equipped_skin = ? WHERE user_id = ?').run(skinCode, userId);
  res.json({ ok: true, equipped_skin: skinCode });
});

export default router;
