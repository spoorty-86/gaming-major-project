import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = process.env.CODE2LEARN_DB_PATH || path.join(__dirname, '..', 'code2learn.db');

export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function initSchema(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,
      email TEXT,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS skins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      price_coins INTEGER NOT NULL,
      primary_color TEXT NOT NULL,
      secondary_color TEXT NOT NULL,
      visor_color TEXT NOT NULL,
      rarity TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS student_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      avatar_color TEXT NOT NULL DEFAULT '#0ea5e9',
      equipped_skin TEXT NOT NULL DEFAULT 'cyber-scout',
      unlocked_skins_json TEXT NOT NULL DEFAULT '["cyber-scout"]',
      xp INTEGER NOT NULL DEFAULT 0,
      coins INTEGER NOT NULL DEFAULT 50,
      level INTEGER NOT NULL DEFAULT 1,
      rank_title TEXT NOT NULL DEFAULT 'Code Rookie',
      streak_days INTEGER NOT NULL DEFAULT 1,
      last_active_date TEXT NOT NULL DEFAULT (date('now')),
      last_world_slug TEXT DEFAULT 'python',
      last_level_slug TEXT DEFAULT 'basic'
    );

    CREATE TABLE IF NOT EXISTS worlds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      theme_name TEXT NOT NULL,
      description TEXT NOT NULL,
      accent_color TEXT NOT NULL,
      order_index INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS difficulty_levels (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      world_id INTEGER NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
      slug TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      xp_bonus INTEGER NOT NULL DEFAULT 300,
      coin_bonus INTEGER NOT NULL DEFAULT 120,
      UNIQUE(world_id, slug)
    );

    CREATE TABLE IF NOT EXISTS topics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      difficulty_level_id INTEGER NOT NULL REFERENCES difficulty_levels(id) ON DELETE CASCADE,
      world_id INTEGER NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
      slug TEXT NOT NULL,
      name TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      UNIQUE(difficulty_level_id, slug)
    );

    CREATE TABLE IF NOT EXISTS lessons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic_id INTEGER NOT NULL UNIQUE REFERENCES topics(id) ON DELETE CASCADE,
      introduction TEXT NOT NULL,
      detailed_explanation TEXT NOT NULL,
      definition TEXT NOT NULL,
      important_concepts_json TEXT NOT NULL,
      syntax TEXT NOT NULL,
      real_world_examples_json TEXT NOT NULL,
      practical_examples_json TEXT NOT NULL,
      advantages_applications TEXT NOT NULL,
      important_points_json TEXT NOT NULL,
      common_mistakes_json TEXT NOT NULL,
      summary TEXT NOT NULL,
      interview_questions_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lesson_videos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic_id INTEGER NOT NULL UNIQUE REFERENCES topics(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      duration_seconds INTEGER NOT NULL DEFAULT 180,
      video_url TEXT DEFAULT '',
      steps_json TEXT NOT NULL,
      narration_script TEXT NOT NULL,
      code_examples_json TEXT NOT NULL,
      summary TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS animated_videos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic_id INTEGER NOT NULL UNIQUE REFERENCES topics(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      visual_metaphor TEXT NOT NULL,
      character_name TEXT NOT NULL DEFAULT 'Nova',
      scene_type TEXT NOT NULL,
      steps_json TEXT NOT NULL,
      keywords_json TEXT NOT NULL,
      real_life_example TEXT NOT NULL,
      narration_script TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS games (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      difficulty_level_id INTEGER NOT NULL REFERENCES difficulty_levels(id) ON DELETE CASCADE,
      world_id INTEGER NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
      topic_id INTEGER UNIQUE REFERENCES topics(id) ON DELETE CASCADE,
      game_number INTEGER NOT NULL,
      game_type TEXT NOT NULL,
      title TEXT NOT NULL,
      instructions TEXT NOT NULL,
      difficulty_setting TEXT NOT NULL DEFAULT 'Standard',
      time_limit_sec INTEGER NOT NULL DEFAULT 90,
      xp_reward INTEGER NOT NULL DEFAULT 60,
      coin_reward INTEGER NOT NULL DEFAULT 20,
      questions_json TEXT NOT NULL,
      UNIQUE(difficulty_level_id, game_number)
    );

    CREATE TABLE IF NOT EXISTS coding_problems (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      difficulty_level_id INTEGER NOT NULL REFERENCES difficulty_levels(id) ON DELETE CASCADE,
      world_id INTEGER NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
      topic_id INTEGER UNIQUE REFERENCES topics(id) ON DELETE CASCADE,
      problem_number INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      input_format TEXT NOT NULL,
      output_format TEXT NOT NULL,
      sample_input TEXT NOT NULL,
      sample_output TEXT NOT NULL,
      example_explanation TEXT NOT NULL,
      hints_json TEXT NOT NULL DEFAULT '[]',
      starter_code TEXT NOT NULL,
      solution_code TEXT NOT NULL,
      solution_explanation TEXT NOT NULL,
      xp_reward INTEGER NOT NULL DEFAULT 150,
      coin_reward INTEGER NOT NULL DEFAULT 50,
      UNIQUE(difficulty_level_id, problem_number)
    );

    CREATE TABLE IF NOT EXISTS test_cases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      coding_problem_id INTEGER NOT NULL REFERENCES coding_problems(id) ON DELETE CASCADE,
      input_data TEXT NOT NULL,
      expected_output TEXT NOT NULL,
      is_sample INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS assessments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      difficulty_level_id INTEGER NOT NULL UNIQUE REFERENCES difficulty_levels(id) ON DELETE CASCADE,
      world_id INTEGER NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      time_limit_minutes INTEGER NOT NULL DEFAULT 25,
      passing_score_pct INTEGER NOT NULL DEFAULT 70
    );

    CREATE TABLE IF NOT EXISTS assessment_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      assessment_id INTEGER NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
      topic_id INTEGER REFERENCES topics(id) ON DELETE SET NULL,
      question_number INTEGER NOT NULL,
      category TEXT NOT NULL,
      prompt TEXT NOT NULL,
      code_snippet TEXT NOT NULL DEFAULT '',
      options_json TEXT NOT NULL,
      correct_answer TEXT NOT NULL,
      explanation TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS student_answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      assessment_id INTEGER NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
      attempt_id TEXT NOT NULL,
      question_id INTEGER NOT NULL REFERENCES assessment_questions(id) ON DELETE CASCADE,
      selected_answer TEXT NOT NULL,
      is_correct INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS student_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      difficulty_level_id INTEGER NOT NULL REFERENCES difficulty_levels(id) ON DELETE CASCADE,
      lessons_completed_json TEXT NOT NULL DEFAULT '[]',
      videos_completed_json TEXT NOT NULL DEFAULT '[]',
      animations_watched_json TEXT NOT NULL DEFAULT '[]',
      games_completed_json TEXT NOT NULL DEFAULT '[]',
      problems_completed_json TEXT NOT NULL DEFAULT '[]',
      best_assessment_score INTEGER NOT NULL DEFAULT 0,
      assessment_passed INTEGER NOT NULL DEFAULT 0,
      is_unlocked INTEGER NOT NULL DEFAULT 0,
      is_completed INTEGER NOT NULL DEFAULT 0,
      last_section TEXT NOT NULL DEFAULT 'lessons',
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, difficulty_level_id)
    );

    CREATE TABLE IF NOT EXISTS game_scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      game_id INTEGER NOT NULL REFERENCES games(id) ON DELETE CASCADE,
      score INTEGER NOT NULL,
      max_score INTEGER NOT NULL,
      xp_earned INTEGER NOT NULL DEFAULT 0,
      coins_earned INTEGER NOT NULL DEFAULT 0,
      time_taken_sec INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS rewards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      source_type TEXT NOT NULL,
      source_id INTEGER,
      xp_amount INTEGER NOT NULL DEFAULT 0,
      coin_amount INTEGER NOT NULL DEFAULT 0,
      description TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS achievements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      icon TEXT NOT NULL,
      rarity TEXT NOT NULL,
      xp_reward INTEGER NOT NULL DEFAULT 100,
      coin_reward INTEGER NOT NULL DEFAULT 40
    );

    CREATE TABLE IF NOT EXISTS user_achievements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      achievement_id INTEGER NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
      earned_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, achievement_id)
    );

    CREATE TABLE IF NOT EXISTS feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      target_type TEXT NOT NULL,
      target_id INTEGER,
      topic_id INTEGER REFERENCES topics(id) ON DELETE SET NULL,
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      reaction TEXT NOT NULL,
      understood INTEGER NOT NULL DEFAULT 1,
      easy_to_understand INTEGER NOT NULL DEFAULT 1,
      video_helpful INTEGER NOT NULL DEFAULT 1,
      animated_useful INTEGER NOT NULL DEFAULT 1,
      game_interesting INTEGER NOT NULL DEFAULT 1,
      difficulty_faced TEXT DEFAULT '',
      suggestions TEXT DEFAULT '',
      is_anonymous INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS referral_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      code TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS referrals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      referrer_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      referred_user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      referral_code TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'verified',
      referrer_coins_awarded INTEGER NOT NULL DEFAULT 100,
      welcome_coins_awarded INTEGER NOT NULL DEFAULT 50,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      verified_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS leaderboards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      world_id INTEGER REFERENCES worlds(id) ON DELETE CASCADE,
      xp_delta INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS student_lesson_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
      difficulty_level_id INTEGER NOT NULL REFERENCES difficulty_levels(id) ON DELETE CASCADE,
      current_step INTEGER NOT NULL DEFAULT 1,
      step_learn_done INTEGER NOT NULL DEFAULT 0,
      step_understand_done INTEGER NOT NULL DEFAULT 0,
      step_game_done INTEGER NOT NULL DEFAULT 0,
      game_best_score INTEGER NOT NULL DEFAULT 0,
      step_coding_done INTEGER NOT NULL DEFAULT 0,
      step_assessment_done INTEGER NOT NULL DEFAULT 0,
      assessment_best_score INTEGER NOT NULL DEFAULT 0,
      is_unlocked INTEGER NOT NULL DEFAULT 0,
      is_completed INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, topic_id)
    );

    CREATE TABLE IF NOT EXISTS lesson_assessment_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
      question_type TEXT NOT NULL,
      prompt TEXT NOT NULL,
      code_snippet TEXT NOT NULL DEFAULT '',
      options_json TEXT NOT NULL DEFAULT '[]',
      correct_answer TEXT NOT NULL,
      explanation TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS coding_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      coding_problem_id INTEGER NOT NULL REFERENCES coding_problems(id) ON DELETE CASCADE,
      code TEXT NOT NULL,
      all_passed INTEGER NOT NULL DEFAULT 0,
      passed_count INTEGER NOT NULL DEFAULT 0,
      total_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS certificates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      world_id INTEGER REFERENCES worlds(id) ON DELETE CASCADE,
      certificate_type TEXT NOT NULL,
      title TEXT NOT NULL,
      xp_at_issue INTEGER NOT NULL,
      avg_assessment_score INTEGER NOT NULL DEFAULT 100,
      issued_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, certificate_type)
    );
  `);
}

export function computeLevelAndRank(xp: number): { level: number; rankTitle: string } {
  const level = Math.max(1, Math.floor(xp / 350) + 1);
  let rankTitle = 'Code Rookie';
  if (xp >= 6000) rankTitle = 'Code2Learn Grandmaster';
  else if (xp >= 3800) rankTitle = 'Arena Conqueror';
  else if (xp >= 2200) rankTitle = 'Code Striker';
  else if (xp >= 1100) rankTitle = 'Cyber Warrior';
  else if (xp >= 350) rankTitle = 'Script Explorer';
  return { level, rankTitle };
}

export function generateReferralCode(username: string): string {
  const clean = username.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 8) || 'PLAYER';
  const suffix = Math.floor(10 + Math.random() * 89);
  return `C2L-${clean}${suffix}`;
}

export function initializeStudentAccount(userId: number, username: string, startingCoins = 50): void {
  db.prepare(`
    INSERT OR IGNORE INTO student_profiles (user_id, coins)
    VALUES (?, ?)
  `).run(userId, startingCoins);

  // Generate unique referral code
  let code = generateReferralCode(username);
  while (db.prepare('SELECT id FROM referral_codes WHERE code = ?').get(code)) {
    code = generateReferralCode(username + Math.floor(Math.random() * 9));
  }
  db.prepare('INSERT OR IGNORE INTO referral_codes (user_id, code) VALUES (?, ?)').run(userId, code);

  // Unlock Basic level of all 3 worlds? Wait: let's check requirement 8:
  // "Unlock the next world according to the learning progression."
  // Let's unlock Basic level of Python World (World 1) + also allow Basic of Java & SQL or keep Python Basic unlocked initially and unlock Basic of Java/SQL? Actually unlocking Basic of all 3 worlds OR unlocking World 1 Basic initially: wait — students often want to explore Python, Java, or SQL immediately, while Intermediate & Advanced within each world are locked until Basic is completed (70%+ assessment + required sections)! Let's unlock `basic` in all 3 worlds so students can test Python, Java, or SQL right away, while `intermediate` and `advanced` are strictly locked until the previous level is completed!
  const basicLevels = db.prepare("SELECT id FROM difficulty_levels WHERE slug = 'basic'").all() as Array<{ id: number }>;
  const insertProg = db.prepare(`
    INSERT OR IGNORE INTO student_progress (user_id, difficulty_level_id, is_unlocked)
    VALUES (?, ?, 1)
  `);
  const insertLessonProg = db.prepare(`
    INSERT OR IGNORE INTO student_lesson_progress (user_id, topic_id, difficulty_level_id, is_unlocked)
    SELECT ?, id, difficulty_level_id, 1 FROM topics WHERE difficulty_level_id = ? AND order_index = 1
  `);
  for (const lvl of basicLevels) {
    insertProg.run(userId, lvl.id);
    insertLessonProg.run(userId, lvl.id);
  }
}

export function ensureGoogleAuthColumns(): void {
  const cols = db.prepare('PRAGMA table_info(users)').all() as Array<{ name: string }>;
  const colNames = new Set(cols.map((c) => c.name));

  if (!colNames.has('google_id')) {
    db.exec('ALTER TABLE users ADD COLUMN google_id TEXT;');
  }
  if (!colNames.has('avatar_url')) {
    db.exec('ALTER TABLE users ADD COLUMN avatar_url TEXT;');
  }
  if (!colNames.has('auth_provider')) {
    db.exec("ALTER TABLE users ADD COLUMN auth_provider TEXT NOT NULL DEFAULT 'local';");
  }
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id) WHERE google_id IS NOT NULL;');
}
