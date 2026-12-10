import { db, computeLevelAndRank } from './db.js';

export interface AwardedBadge {
  code: string;
  name: string;
  description: string;
  rarity: string;
  xp_reward: number;
  coin_reward: number;
}

export function touchUserStreak(userId: number): void {
  const prof = db.prepare('SELECT last_active_date, streak_days FROM student_profiles WHERE user_id = ?').get(userId) as
    | { last_active_date: string; streak_days: number }
    | undefined;
  if (!prof) return;

  const todayRow = db.prepare("SELECT date('now') as today, date('now', '-1 day') as yesterday").get() as {
    today: string;
    yesterday: string;
  };

  if (prof.last_active_date === todayRow.today) return;
  const nextStreak = prof.last_active_date === todayRow.yesterday ? prof.streak_days + 1 : 1;
  db.prepare('UPDATE student_profiles SET streak_days = ?, last_active_date = ? WHERE user_id = ?').run(
    nextStreak,
    todayRow.today,
    userId
  );
}

export function addRewards(
  userId: number,
  xpDelta: number,
  coinsDelta: number,
  sourceType: string,
  sourceId: number | null,
  description: string,
  worldId: number | null = null
): void {
  const prof = db.prepare('SELECT xp, coins FROM student_profiles WHERE user_id = ?').get(userId) as
    | { xp: number; coins: number }
    | undefined;
  if (!prof) return;

  const nextXp = Math.max(0, prof.xp + xpDelta);
  const nextCoins = Math.max(0, prof.coins + coinsDelta);
  const { level, rankTitle } = computeLevelAndRank(nextXp);

  db.prepare(`
    UPDATE student_profiles SET xp = ?, coins = ?, level = ?, rank_title = ? WHERE user_id = ?
  `).run(nextXp, nextCoins, level, rankTitle, userId);

  if (xpDelta !== 0 || coinsDelta !== 0) {
    db.prepare(`
      INSERT INTO rewards (user_id, source_type, source_id, xp_amount, coin_amount, description)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(userId, sourceType, sourceId, xpDelta, coinsDelta, description);
  }

  if (xpDelta > 0) {
    db.prepare('INSERT INTO leaderboards (user_id, world_id, xp_delta) VALUES (?, ?, ?)').run(
      userId,
      worldId,
      xpDelta
    );
  }
}

export function awardAchievement(userId: number, code: string): AwardedBadge | null {
  const ach = db.prepare('SELECT * FROM achievements WHERE code = ?').get(code) as
    | (AwardedBadge & { id: number })
    | undefined;
  if (!ach) return null;

  const exists = db
    .prepare('SELECT id FROM user_achievements WHERE user_id = ? AND achievement_id = ?')
    .get(userId, ach.id);
  if (exists) return null;

  db.prepare('INSERT INTO user_achievements (user_id, achievement_id) VALUES (?, ?)').run(userId, ach.id);
  addRewards(userId, ach.xp_reward, ach.coin_reward, 'achievement', ach.id, `Badge: ${ach.name}`);
  return {
    code: ach.code,
    name: ach.name,
    description: ach.description,
    rarity: ach.rarity,
    xp_reward: ach.xp_reward,
    coin_reward: ach.coin_reward,
  };
}

export function getOrCreateProgress(userId: number, levelId: number) {
  let row = db
    .prepare('SELECT * FROM student_progress WHERE user_id = ? AND difficulty_level_id = ?')
    .get(userId, levelId) as
    | {
        id: number;
        lessons_completed_json: string;
        videos_completed_json: string;
        animations_watched_json: string;
        games_completed_json: string;
        problems_completed_json: string;
        best_assessment_score: number;
        assessment_passed: number;
        is_unlocked: number;
        is_completed: number;
        last_section: string;
      }
    | undefined;

  if (!row) {
    const lvl = db.prepare('SELECT slug FROM difficulty_levels WHERE id = ?').get(levelId) as { slug: string } | undefined;
    const isUnlocked = lvl?.slug === 'basic' ? 1 : 0;
    db.prepare(`
      INSERT INTO student_progress (user_id, difficulty_level_id, is_unlocked)
      VALUES (?, ?, ?)
    `).run(userId, levelId, isUnlocked);
    row = db
      .prepare('SELECT * FROM student_progress WHERE user_id = ? AND difficulty_level_id = ?')
      .get(userId, levelId) as NonNullable<typeof row>;
  }
  return row;
}

export function checkAndUnlockLevelProgression(userId: number, levelId: number): {
  levelCompleted: boolean;
  unlockedNextLevelTitle: string | null;
  worldCompleted: boolean;
  newCertificate: { title: string; type: string } | null;
  newBadges: AwardedBadge[];
} {
  const lvl = db.prepare(`
    SELECT dl.*, w.slug as world_slug, w.name as world_name
    FROM difficulty_levels dl
    JOIN worlds w ON w.id = dl.world_id
    WHERE dl.id = ?
  `).get(levelId) as
    | {
        id: number;
        world_id: number;
        slug: string;
        title: string;
        order_index: number;
        xp_bonus: number;
        coin_bonus: number;
        world_slug: 'python' | 'java' | 'sql';
        world_name: string;
      }
    | undefined;

  if (!lvl) {
    return { levelCompleted: false, unlockedNextLevelTitle: null, worldCompleted: false, newCertificate: null, newBadges: [] };
  }

  const prog = getOrCreateProgress(userId, levelId);
  const totalTopics = (
    db.prepare('SELECT COUNT(*) as cnt FROM topics WHERE difficulty_level_id = ?').get(levelId) as { cnt: number }
  ).cnt;
  const totalGames = (
    db.prepare('SELECT COUNT(*) as cnt FROM games WHERE difficulty_level_id = ?').get(levelId) as { cnt: number }
  ).cnt;
  const totalProblems = (
    db.prepare('SELECT COUNT(*) as cnt FROM coding_problems WHERE difficulty_level_id = ?').get(levelId) as {
      cnt: number;
    }
  ).cnt;

  const lessonsDone = (JSON.parse(prog.lessons_completed_json) as number[]).length;
  const videosDone = (JSON.parse(prog.videos_completed_json) as number[]).length;
  const gamesDone = (JSON.parse(prog.games_completed_json) as number[]).length;
  const probsDone = (JSON.parse(prog.problems_completed_json) as number[]).length;

  const allSectionsComplete =
    lessonsDone >= totalTopics &&
    videosDone >= totalTopics &&
    gamesDone >= totalGames &&
    probsDone >= totalProblems &&
    prog.assessment_passed === 1;

  const newBadges: AwardedBadge[] = [];
  let unlockedNextLevelTitle: string | null = null;
  let worldCompleted = false;
  let newCertificate: { title: string; type: string } | null = null;

  if (allSectionsComplete && prog.is_completed === 0) {
    db.prepare("UPDATE student_progress SET is_completed = 1, updated_at = datetime('now') WHERE id = ?").run(prog.id);
    addRewards(userId, lvl.xp_bonus, lvl.coin_bonus, 'level_complete', levelId, `Completed ${lvl.title}`, lvl.world_id);

    const b = awardAchievement(userId, 'level_conqueror');
    if (b) newBadges.push(b);

    // Unlock next difficulty level in this world
    const nextLvl = db.prepare(`
      SELECT id, title FROM difficulty_levels WHERE world_id = ? AND order_index > ? ORDER BY order_index ASC LIMIT 1
    `).get(lvl.world_id, lvl.order_index) as { id: number; title: string } | undefined;

    if (nextLvl) {
      db.prepare(`
        INSERT INTO student_progress (user_id, difficulty_level_id, is_unlocked)
        VALUES (?, ?, 1)
        ON CONFLICT(user_id, difficulty_level_id) DO UPDATE SET is_unlocked = 1
      `).run(userId, nextLvl.id);
      db.prepare(`
        INSERT OR IGNORE INTO student_lesson_progress (user_id, topic_id, difficulty_level_id, is_unlocked)
        SELECT ?, id, difficulty_level_id, 1 FROM topics WHERE difficulty_level_id = ? AND order_index = 1
      `).run(userId, nextLvl.id);
      unlockedNextLevelTitle = nextLvl.title;
    }

    // Check if all 3 levels of this world are completed
    const worldLvlStats = db.prepare(`
      SELECT COUNT(dl.id) as total,
             SUM(CASE WHEN sp.is_completed = 1 THEN 1 ELSE 0 END) as done,
             AVG(COALESCE(sp.best_assessment_score, 0)) as avg_score
      FROM difficulty_levels dl
      LEFT JOIN student_progress sp ON sp.difficulty_level_id = dl.id AND sp.user_id = ?
      WHERE dl.world_id = ?
    `).get(userId, lvl.world_id) as { total: number; done: number; avg_score: number };

    if (worldLvlStats.total > 0 && worldLvlStats.done >= worldLvlStats.total) {
      worldCompleted = true;
      const prof = db.prepare('SELECT xp FROM student_profiles WHERE user_id = ?').get(userId) as { xp: number };
      const certTitle = `${lvl.world_slug.toUpperCase()} World Certificate`;
      db.prepare(`
        INSERT OR IGNORE INTO certificates (user_id, world_id, certificate_type, title, xp_at_issue, avg_assessment_score)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(userId, lvl.world_id, lvl.world_slug, certTitle, prof.xp, Math.round(worldLvlStats.avg_score));
      newCertificate = { title: certTitle, type: lvl.world_slug };

      const wBadge = awardAchievement(userId, `${lvl.world_slug}_master`);
      if (wBadge) newBadges.push(wBadge);

      // Check if all 3 worlds are conquered for Master Certificate
      const certCount = (
        db.prepare("SELECT COUNT(*) as cnt FROM certificates WHERE user_id = ? AND certificate_type IN ('python','java','sql')").get(userId) as {
          cnt: number;
        }
      ).cnt;
      if (certCount >= 3) {
        db.prepare(`
          INSERT OR IGNORE INTO certificates (user_id, world_id, certificate_type, title, xp_at_issue, avg_assessment_score)
          VALUES (?, NULL, 'master', 'Code2Learn Master Certificate', ?, ?)
        `).run(userId, prof.xp, Math.round(worldLvlStats.avg_score));
        const masterBadge = awardAchievement(userId, 'code2learn_legend');
        if (masterBadge) newBadges.push(masterBadge);
      }
    }
  }

  return {
    levelCompleted: allSectionsComplete,
    unlockedNextLevelTitle,
    worldCompleted,
    newCertificate,
    newBadges,
  };
}

export function getOrCreateLessonProgress(userId: number, topicId: number, levelId: number, orderIndex: number) {
  let row = db
    .prepare('SELECT * FROM student_lesson_progress WHERE user_id = ? AND topic_id = ?')
    .get(userId, topicId) as
    | {
        id: number;
        current_step: number;
        step_learn_done: number;
        step_understand_done: number;
        step_game_done: number;
        game_best_score: number;
        step_coding_done: number;
        step_assessment_done: number;
        assessment_best_score: number;
        is_unlocked: number;
        is_completed: number;
      }
    | undefined;

  if (!row) {
    const unlocked = orderIndex === 1 ? 1 : 0;
    db.prepare(`
      INSERT INTO student_lesson_progress (user_id, topic_id, difficulty_level_id, is_unlocked)
      VALUES (?, ?, ?, ?)
    `).run(userId, topicId, levelId, unlocked);
    row = db
      .prepare('SELECT * FROM student_lesson_progress WHERE user_id = ? AND topic_id = ?')
      .get(userId, topicId) as NonNullable<typeof row>;
  }
  return row;
}

export function unlockNextLessonInLevel(userId: number, levelId: number, currentOrderIndex: number): number | null {
  const nextTopic = db.prepare(`
    SELECT id FROM topics WHERE difficulty_level_id = ? AND order_index > ? ORDER BY order_index ASC LIMIT 1
  `).get(levelId, currentOrderIndex) as { id: number } | undefined;

  if (!nextTopic) return null;

  db.prepare(`
    INSERT INTO student_lesson_progress (user_id, topic_id, difficulty_level_id, is_unlocked)
    VALUES (?, ?, ?, 1)
    ON CONFLICT(user_id, topic_id) DO UPDATE SET is_unlocked = 1
  `).run(userId, nextTopic.id, levelId);

  return nextTopic.id;
}
