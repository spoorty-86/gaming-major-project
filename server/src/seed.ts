import { db, initSchema, computeLevelAndRank, initializeStudentAccount } from './db.js';
import { hashPassword } from './auth.js';
import { PYTHON_TOPICS, PYTHON_CODING_PROBLEMS } from './curriculum/pythonData.js';
import { JAVA_TOPICS, JAVA_CODING_PROBLEMS } from './curriculum/javaData.js';
import { SQL_TOPICS, SQL_CODING_PROBLEMS } from './curriculum/sqlData.js';
import {
  buildAssessmentQuestionsForLevel,
} from './curriculum/gamesAndAssessments.js';
import {
  buildUniqueGameForTopic,
  buildLessonAssessmentQuestions,
  buildLessonCodingProblem,
} from './curriculum/lessonGameAndAssessBuilder.js';
import type { TopicSeed } from './curriculum/types.js';

export function runSeed(force = false): void {
  initSchema();

  const existingWorlds = db.prepare('SELECT COUNT(*) as cnt FROM worlds').get() as { cnt: number };
  if (existingWorlds.cnt > 0 && !force) {
    return;
  }

  if (force) {
    db.exec(`
      PRAGMA foreign_keys = OFF;
      DROP TABLE IF EXISTS coding_submissions;
      DROP TABLE IF EXISTS lesson_assessment_questions;
      DROP TABLE IF EXISTS student_lesson_progress;
      DROP TABLE IF EXISTS certificates;
      DROP TABLE IF EXISTS leaderboards;
      DROP TABLE IF EXISTS referrals;
      DROP TABLE IF EXISTS referral_codes;
      DROP TABLE IF EXISTS feedback;
      DROP TABLE IF EXISTS user_achievements;
      DROP TABLE IF EXISTS achievements;
      DROP TABLE IF EXISTS rewards;
      DROP TABLE IF EXISTS game_scores;
      DROP TABLE IF EXISTS student_progress;
      DROP TABLE IF EXISTS student_answers;
      DROP TABLE IF EXISTS assessment_questions;
      DROP TABLE IF EXISTS assessments;
      DROP TABLE IF EXISTS test_cases;
      DROP TABLE IF EXISTS coding_problems;
      DROP TABLE IF EXISTS games;
      DROP TABLE IF EXISTS animated_videos;
      DROP TABLE IF EXISTS lesson_videos;
      DROP TABLE IF EXISTS lessons;
      DROP TABLE IF EXISTS topics;
      DROP TABLE IF EXISTS difficulty_levels;
      DROP TABLE IF EXISTS worlds;
      DROP TABLE IF EXISTS student_profiles;
      DROP TABLE IF EXISTS skins;
      DROP TABLE IF EXISTS users;
      PRAGMA foreign_keys = ON;
    `);
    initSchema();
  }

  // 1. Skins
  const insertSkin = db.prepare(`
    INSERT INTO skins (code, name, description, price_coins, primary_color, secondary_color, visor_color, rarity)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const skinsData = [
    ['cyber-scout', 'Cyber Scout', 'Standard-issue Code2Learn tactical survival armor.', 0, '#0ea5e9', '#1e293b', '#38bdf8', 'Common'],
    ['neon-viper', 'Neon Viper', 'Bio-luminous jungle stealth suit forged for Python World.', 120, '#10b981', '#064e3b', '#6ee7b7', 'Rare'],
    ['plasma-striker', 'Plasma Striker', 'High-voltage cyber city combat exo-frame for Java World.', 220, '#8b5cf6', '#2e1065', '#c084fc', 'Epic'],
    ['solar-titan', 'Solar Titan', 'Magma-core database breach armor for SQL World.', 350, '#f97316', '#431407', '#fdba74', 'Legendary'],
    ['crimson-phantom', 'Crimson Phantom', 'Shadow ops battle royale rig with crimson optics.', 450, '#f43f5e', '#4c0519', '#fda4af', 'Legendary'],
    ['quantum-legend', 'Quantum Legend', 'Prismatic gold-cyan armor reserved for Code2Learn Masters.', 650, '#eab308', '#0f172a', '#22d3ee', 'Mythic'],
  ];
  for (const s of skinsData) insertSkin.run(...s);

  // 2. Achievements
  const insertAch = db.prepare(`
    INSERT INTO achievements (code, name, description, icon, rarity, xp_reward, coin_reward)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const achievementsData = [
    ['first_lesson', 'Knowledge Seeker', 'Complete your first programming lesson.', 'BookOpen', 'Common', 50, 20],
    ['first_game', 'Arena Challenger', 'Win your first educational gaming challenge.', 'Gamepad2', 'Common', 60, 25],
    ['first_code', 'Code Smith', 'Solve your first coding problem with all test cases passing.', 'Code2', 'Rare', 120, 50],
    ['level_conqueror', 'Level Conqueror', 'Pass a level assessment with 70% or higher and finish all sections.', 'Award', 'Epic', 200, 80],
    ['python_master', 'Python World Master', 'Conquer Basic, Intermediate, and Advanced Python.', 'Trees', 'Legendary', 500, 200],
    ['java_master', 'Java World Master', 'Conquer Basic, Intermediate, and Advanced Java.', 'Cpu', 'Legendary', 500, 200],
    ['sql_master', 'SQL World Master', 'Conquer Basic, Intermediate, and Advanced SQL.', 'Database', 'Legendary', 500, 200],
    ['code2learn_legend', 'Code2Learn Grandmaster', 'Conquer all three programming worlds: Python, Java, and SQL!', 'Crown', 'Mythic', 1000, 500],
    ['social_connector', 'Squad Recruiter', 'Successfully invite a friend using your referral link.', 'Users', 'Rare', 100, 50],
    ['honest_critic', 'Voice of the Arena', 'Share honest feedback to improve Code2Learn.', 'MessageSquare', 'Common', 40, 15],
  ];
  for (const a of achievementsData) insertAch.run(...a);

  // 3. Worlds
  const insertWorld = db.prepare(`
    INSERT INTO worlds (slug, name, subtitle, theme_name, description, accent_color, order_index)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const worldsSpec = [
    [
      'python',
      'WORLD 1: PYTHON',
      'Cyber Canopy Survival',
      'Futuristic Jungle Survival Battlefield',
      'Master Python from variables and loops to OOP, decorators, generators, and multiprocessing across 36 interactive topics, 45 games, 6 coding problems, and 60 assessment questions.',
      '#10b981',
      1,
    ],
    [
      'java',
      'WORLD 2: JAVA',
      'Neon Metropolis Siege',
      'Futuristic Cyber City Battlefield',
      'Master Java from JVM & loops to OOP, Collections, JDBC, Multithreading, and Streams across 36 interactive topics, 45 games, 6 coding problems, and 60 assessment questions.',
      '#3b82f6',
      2,
    ],
    [
      'sql',
      'WORLD 3: SQL',
      'Vault Sector Zero',
      'Secret Underground Database Laboratory',
      'Master SQL from SELECT and JOINs to CTEs, Window Functions, Triggers, Indexes, and Transactions across 35 interactive topics, 45 games, 6 coding problems, and 60 assessment questions.',
      '#f97316',
      3,
    ],
  ] as const;

  const worldIds: Record<string, number> = {};
  for (const w of worldsSpec) {
    const res = insertWorld.run(...w);
    worldIds[w[0]] = Number(res.lastInsertRowid);
  }

  // 4. Difficulty Levels, Topics, Lessons, Normal Videos, Animated Videos, 15 Games, 2 Coding Problems, 20 Assessment Questions
  const insertLevel = db.prepare(`
    INSERT INTO difficulty_levels (world_id, slug, title, description, order_index, xp_bonus, coin_bonus)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertTopic = db.prepare(`
    INSERT INTO topics (difficulty_level_id, world_id, slug, name, order_index)
    VALUES (?, ?, ?, ?, ?)
  `);
  const insertLesson = db.prepare(`
    INSERT INTO lessons (
      topic_id, introduction, detailed_explanation, definition, important_concepts_json,
      syntax, real_world_examples_json, practical_examples_json, advantages_applications,
      important_points_json, common_mistakes_json, summary, interview_questions_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertVideo = db.prepare(`
    INSERT INTO lesson_videos (topic_id, title, duration_seconds, video_url, steps_json, narration_script, code_examples_json, summary)
    VALUES (?, ?, ?, '', ?, ?, ?, ?)
  `);
  const insertAnim = db.prepare(`
    INSERT INTO animated_videos (topic_id, title, visual_metaphor, character_name, scene_type, steps_json, keywords_json, real_life_example, narration_script)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertGame = db.prepare(`
    INSERT INTO games (difficulty_level_id, world_id, topic_id, game_number, game_type, title, instructions, difficulty_setting, time_limit_sec, xp_reward, coin_reward, questions_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertProblem = db.prepare(`
    INSERT INTO coding_problems (
      difficulty_level_id, world_id, topic_id, problem_number, title, description, input_format, output_format,
      sample_input, sample_output, example_explanation, hints_json, starter_code, solution_code, solution_explanation,
      xp_reward, coin_reward
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertLessonAssessQ = db.prepare(`
    INSERT INTO lesson_assessment_questions (topic_id, question_type, prompt, code_snippet, options_json, correct_answer, explanation)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertTestCase = db.prepare(`
    INSERT INTO test_cases (coding_problem_id, input_data, expected_output, is_sample)
    VALUES (?, ?, ?, ?)
  `);
  const insertAssessment = db.prepare(`
    INSERT INTO assessments (difficulty_level_id, world_id, title, time_limit_minutes, passing_score_pct)
    VALUES (?, ?, ?, 25, 70)
  `);
  const insertAssessQ = db.prepare(`
    INSERT INTO assessment_questions (assessment_id, topic_id, question_number, category, prompt, code_snippet, options_json, correct_answer, explanation)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const topicsMap: Record<'python' | 'java' | 'sql', Record<'basic' | 'intermediate' | 'advanced', TopicSeed[]>> = {
    python: PYTHON_TOPICS,
    java: JAVA_TOPICS,
    sql: SQL_TOPICS,
  };

  const levelMeta: Record<'basic' | 'intermediate' | 'advanced', { order: number; label: string; desc: string; xp: number; coins: number }> = {
    basic: { order: 1, label: 'Level 1 – Basic', desc: 'Core foundations, syntax, and problem solving.', xp: 300, coins: 120 },
    intermediate: { order: 2, label: 'Level 2 – Intermediate', desc: 'Data structures, modularity, and real-world patterns.', xp: 450, coins: 180 },
    advanced: { order: 3, label: 'Level 3 – Advanced', desc: 'Architecture, concurrency, optimization, and mastery.', xp: 650, coins: 260 },
  };

  const levelIdMap: Record<string, number> = {};

  for (const worldSlug of ['python', 'java', 'sql'] as const) {
    const wid = worldIds[worldSlug];
    const worldLabel = worldSlug.toUpperCase();

    for (const levelSlug of ['basic', 'intermediate', 'advanced'] as const) {
      const meta = levelMeta[levelSlug];
      const lvlRes = insertLevel.run(
        wid,
        levelSlug,
        `${meta.label} ${worldLabel[0] + worldSlug.slice(1)}`,
        meta.desc,
        meta.order,
        meta.xp,
        meta.coins
      );
      const lid = Number(lvlRes.lastInsertRowid);
      levelIdMap[`${worldSlug}:${levelSlug}`] = lid;

      const topics = topicsMap[worldSlug][levelSlug];
      const topicIdBySlug: Record<string, number> = {};

      topics.forEach((t, idx) => {
        const tRes = insertTopic.run(lid, wid, t.slug, t.name, idx + 1);
        const tid = Number(tRes.lastInsertRowid);
        topicIdBySlug[t.slug] = tid;

        insertLesson.run(
          tid,
          t.introduction,
          t.detailedExplanation,
          t.definition,
          JSON.stringify(t.importantConcepts),
          t.syntax,
          JSON.stringify(t.realWorldExamples),
          JSON.stringify(t.practicalExamples),
          t.advantagesApplications,
          JSON.stringify(t.importantPoints),
          JSON.stringify(t.commonMistakes),
          t.summary,
          JSON.stringify(t.interviewQuestions)
        );

        const videoSteps = [
          { title: '1. Concept Overview', text: t.introduction, code: '' },
          { title: '2. Core Syntax & Rules', text: t.detailedExplanation, code: t.syntax },
          {
            title: '3. Live Example Walkthrough',
            text: `Observe how ${t.name} executes and produces output.`,
            code: t.practicalExamples[0]?.code || t.syntax,
            output: t.practicalExamples[0]?.output || '',
          },
          { title: '4. Key Takeaways', text: t.summary, code: '' },
        ];
        const narration = `${t.name}. ${t.introduction} ${t.definition} ${t.detailedExplanation} Summary: ${t.summary}`;

        insertVideo.run(
          tid,
          `${t.name} — Step-by-Step Video Lesson`,
          165 + (idx % 4) * 20,
          JSON.stringify(videoSteps),
          narration,
          JSON.stringify(t.practicalExamples),
          t.summary
        );

        const animNarration = `${t.animation.visualMetaphor} Real-life analogy: ${t.animation.realLifeExample}. ${t.animation.steps
          .map((s) => `${s.label}: ${s.caption}`)
          .join(' ')}`;

        insertAnim.run(
          tid,
          `${t.name} — Visual Animated Story`,
          t.animation.visualMetaphor,
          t.animation.characterName,
          t.animation.sceneType,
          JSON.stringify(t.animation.steps),
          JSON.stringify(t.animation.keywords),
          t.animation.realLifeExample,
          animNarration
        );

        // STRICT 1-TO-1 UNIQUE GAME FOR THIS LESSON
        const uGame = buildUniqueGameForTopic(t, topics, idx, levelSlug, worldSlug);
        insertGame.run(
          lid,
          wid,
          tid,
          idx + 1,
          uGame.gameType,
          uGame.title,
          uGame.instructions,
          uGame.difficultySetting,
          uGame.timeLimitSec,
          uGame.xpReward,
          uGame.coinReward,
          JSON.stringify(uGame.payload)
        );

        // STRICT 1-TO-1 CODING CHALLENGE FOR THIS LESSON
        const uProb = buildLessonCodingProblem(worldSlug, levelSlug, t, idx);
        const pRes = insertProblem.run(
          lid,
          wid,
          tid,
          idx + 1,
          uProb.title,
          uProb.description,
          uProb.inputFormat,
          uProb.outputFormat,
          uProb.sampleInput,
          uProb.sampleOutput,
          uProb.exampleExplanation,
          JSON.stringify(uProb.hints),
          uProb.starterCode,
          uProb.solutionCode,
          uProb.solutionExplanation,
          uProb.xpReward,
          uProb.coinReward
        );
        const pid = Number(pRes.lastInsertRowid);
        for (const tc of uProb.testCases) {
          insertTestCase.run(pid, tc.input, tc.expected, tc.isSample ? 1 : 0);
        }

        // LESSON-LEVEL ASSESSMENT (6 randomized questions per lesson)
        const lessonAssessQs = buildLessonAssessmentQuestions(t, topics);
        for (const lq of lessonAssessQs) {
          insertLessonAssessQ.run(
            tid,
            lq.questionType,
            lq.prompt,
            lq.codeSnippet,
            JSON.stringify(lq.options),
            lq.correctAnswer,
            lq.explanation
          );
        }
      });

      // Seed 20 Level-Wise Final Assessment Questions for this level
      const assessRes = insertAssessment.run(lid, wid, `${meta.label} ${worldLabel} Final Assessment`);
      const aid = Number(assessRes.lastInsertRowid);
      const assessQuestions = buildAssessmentQuestionsForLevel(topics);

      assessQuestions.forEach((aq, qIdx) => {
        insertAssessQ.run(
          aid,
          topicIdBySlug[aq.topicSlug] || null,
          qIdx + 1,
          aq.category,
          aq.prompt,
          aq.codeSnippet || '',
          JSON.stringify(aq.options),
          aq.correctAnswer,
          aq.explanation
        );
      });
    }
  }

  // 5. Admin & Sample Students (with real referral & leaderboard records)
  const insertUser = db.prepare(`
    INSERT INTO users (username, display_name, email, password_hash, role)
    VALUES (?, ?, ?, ?, ?)
  `);

  const adminRes = insertUser.run('admin', 'Commander Admin', 'admin@code2learn.io', hashPassword('admin123'), 'admin');
  const adminId = Number(adminRes.lastInsertRowid);
  initializeStudentAccount(adminId, 'admin', 500);
  db.prepare(`
    UPDATE student_profiles SET xp = 3200, level = ?, rank_title = ?, equipped_skin = 'quantum-legend',
    unlocked_skins_json = '["cyber-scout","quantum-legend"]', streak_days = 10 WHERE user_id = ?
  `).run(computeLevelAndRank(3200).level, computeLevelAndRank(3200).rankTitle, adminId);
  // Unlock all levels for admin testing
  db.prepare('UPDATE student_progress SET is_unlocked = 1 WHERE user_id = ?').run(adminId);

  const sampleStudents = [
    { username: 'aria_py', name: 'Aria_Py', xp: 3450, coins: 420, streak: 9, skin: 'quantum-legend', assessScore: 95 },
    { username: 'kael_java', name: 'Kael_Java', xp: 2680, coins: 310, streak: 6, skin: 'plasma-striker', assessScore: 90 },
    { username: 'zen_sql', name: 'Zen_SQL', xp: 1940, coins: 240, streak: 4, skin: 'solar-titan', assessScore: 85 },
    { username: 'demo_student', name: 'Spoorthi_Demo', xp: 620, coins: 150, streak: 3, skin: 'neon-viper', assessScore: 80 },
  ];

  const createdIds: number[] = [];
  for (const s of sampleStudents) {
    const uRes = insertUser.run(s.username, s.name, `${s.username}@code2learn.io`, hashPassword('student123'), 'student');
    const uid = Number(uRes.lastInsertRowid);
    createdIds.push(uid);
    initializeStudentAccount(uid, s.username, s.coins);

    const lr = computeLevelAndRank(s.xp);
    db.prepare(`
      UPDATE student_profiles
      SET xp = ?, coins = ?, level = ?, rank_title = ?, streak_days = ?, equipped_skin = ?,
          unlocked_skins_json = ?
      WHERE user_id = ?
    `).run(s.xp, s.coins, lr.level, lr.rankTitle, s.streak, s.skin, JSON.stringify(['cyber-scout', s.skin]), uid);

    db.prepare('INSERT INTO leaderboards (user_id, world_id, xp_delta) VALUES (?, ?, ?)').run(uid, worldIds.python, s.xp);

    // Give demo_student a realistic referral code C2L-SPOORTHI25
    if (s.username === 'demo_student') {
      db.prepare('UPDATE referral_codes SET code = ? WHERE user_id = ?').run('C2L-SPOORTHI25', uid);
    }

    // Mark Python Basic progress for top rivals
    if (s.xp >= 1900) {
      const pyBasicId = levelIdMap['python:basic'];
      db.prepare(`
        UPDATE student_progress
        SET best_assessment_score = ?, assessment_passed = 1, is_completed = 1
        WHERE user_id = ? AND difficulty_level_id = ?
      `).run(s.assessScore, uid, pyBasicId);
    }
  }

  // Link one verified referral between demo_student and zen_sql so Friends Leaderboard & Referrals show real DB data
  if (createdIds.length >= 4) {
    db.prepare(`
      INSERT INTO referrals (referrer_user_id, referred_user_id, referral_code, status, referrer_coins_awarded, welcome_coins_awarded)
      VALUES (?, ?, 'C2L-SPOORTHI25', 'verified', 100, 50)
    `).run(createdIds[3], createdIds[2]);
  }
}

const isDirect = process.argv[1] && process.argv[1].endsWith('seed.ts');
if (isDirect) {
  runSeed(true);
  console.log('Code2Learn full ecosystem seeded successfully!');
}
