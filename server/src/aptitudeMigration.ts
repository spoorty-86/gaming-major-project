import { db } from './db.js';
import {
  APTITUDE_TOPICS,
  APTITUDE_QUESTION_BANK,
  APTITUDE_TOPIC_META_MAP,
  buildAptitudeGameSpec,
  type AptitudeDifficulty,
} from './curriculum/aptitudeData.js';
import { buildLessonAssessmentQuestions } from './curriculum/lessonGameAndAssessBuilder.js';

export function ensureAptitudeWorld(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS aptitude_practice_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mode TEXT NOT NULL,
      section TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      company_tag TEXT,
      total_questions INTEGER NOT NULL,
      correct_count INTEGER NOT NULL,
      accuracy_pct INTEGER NOT NULL,
      time_taken_sec INTEGER NOT NULL,
      xp_awarded INTEGER NOT NULL DEFAULT 0,
      coin_awarded INTEGER NOT NULL DEFAULT 0,
      topic_breakdown_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const existing = db.prepare("SELECT id FROM worlds WHERE slug = 'aptitude'").get() as { id: number } | undefined;
  if (existing) {
    // Ensure all 54 Aptitude games have up-to-date { mode, questions, pairs } payloads for gameplay popups
    const updateGame = db.prepare(
      `UPDATE games SET game_type = ?, title = ?, instructions = ?, questions_json = ? WHERE topic_id = ?`
    );
    const getTopicId = db.prepare('SELECT id FROM topics WHERE slug = ? AND world_id = ?');
    for (const levelSlug of ['basic', 'intermediate', 'advanced'] as const) {
      const topics = APTITUDE_TOPICS[levelSlug];
      topics.forEach((t, idx) => {
        const row = getTopicId.get(t.slug, existing.id) as { id: number } | undefined;
        if (row) {
          const gameSpec = buildAptitudeGameSpec(t, levelSlug, idx);
          updateGame.run(
            gameSpec.gameType,
            gameSpec.title,
            gameSpec.instructions,
            JSON.stringify(gameSpec.payload),
            row.id
          );
        }
      });
    }
    return;
  }

  const worldRes = db
    .prepare(
      `INSERT INTO worlds (slug, name, subtitle, theme_name, description, accent_color, order_index)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      'aptitude',
      'WORLD 4: APTITUDE',
      'Quantitative Aptitude, Logical Reasoning, Verbal Ability & Data Interpretation.',
      '3D Brain Logic Arena',
      'Master all 54 placement aptitude topics across Quant, Reasoning, Verbal & DI with shortcuts, interactive games, timed mocks, and company practice tests.',
      '#ec4899',
      4
    );
  const worldId = Number(worldRes.lastInsertRowid);

  // Add Aptitude achievements if missing
  db.prepare(
    `INSERT OR IGNORE INTO achievements (code, name, description, icon, rarity, xp_reward, coin_reward)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    'aptitude_master',
    'Aptitude Placement Pro',
    'Complete Quantitative, Logical, Verbal & DI challenges in Aptitude World.',
    'Brain',
    'Epic',
    200,
    100
  );

  const insertLevel = db.prepare(
    `INSERT INTO difficulty_levels (world_id, slug, title, description, order_index, xp_bonus, coin_bonus)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  const insertTopic = db.prepare(
    `INSERT INTO topics (difficulty_level_id, world_id, slug, name, order_index)
     VALUES (?, ?, ?, ?, ?)`
  );
  const insertLesson = db.prepare(
    `INSERT INTO lessons (
      topic_id, introduction, detailed_explanation, definition, important_concepts_json,
      syntax, real_world_examples_json, practical_examples_json, advantages_applications,
      important_points_json, common_mistakes_json, summary, interview_questions_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertVideo = db.prepare(
    `INSERT INTO lesson_videos (topic_id, title, duration_seconds, video_url, steps_json, narration_script, code_examples_json, summary)
     VALUES (?, ?, ?, '', ?, ?, ?, ?)`
  );
  const insertAnim = db.prepare(
    `INSERT INTO animated_videos (topic_id, title, visual_metaphor, character_name, scene_type, steps_json, keywords_json, real_life_example, narration_script)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertGame = db.prepare(
    `INSERT INTO games (difficulty_level_id, world_id, topic_id, game_number, game_type, title, instructions, difficulty_setting, time_limit_sec, xp_reward, coin_reward, questions_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertLessonAssessQ = db.prepare(
    `INSERT INTO lesson_assessment_questions (topic_id, question_type, prompt, code_snippet, options_json, correct_answer, explanation)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  const insertAssessment = db.prepare(
    `INSERT INTO assessments (difficulty_level_id, world_id, title, time_limit_minutes, passing_score_pct)
     VALUES (?, ?, ?, 25, 70)`
  );
  const insertAssessQ = db.prepare(
    `INSERT INTO assessment_questions (assessment_id, topic_id, question_number, category, prompt, code_snippet, options_json, correct_answer, explanation)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const levelMeta: Record<
    AptitudeDifficulty,
    { order: number; title: string; desc: string; xp: number; coins: number }
  > = {
    basic: {
      order: 1,
      title: 'Level 1 – Basic Aptitude',
      desc: 'Beginner-friendly calculations, core formulas, and easy logical reasoning.',
      xp: 300,
      coins: 120,
    },
    intermediate: {
      order: 2,
      title: 'Level 2 – Intermediate Aptitude',
      desc: 'Multi-step quantitative problems, logical trees, grammar & graphs.',
      xp: 450,
      coins: 180,
    },
    advanced: {
      order: 3,
      title: 'Level 3 – Advanced Aptitude',
      desc: 'Placement-level puzzles, permutations, probability, caselets & timed mocks.',
      xp: 650,
      coins: 260,
    },
  };

  let basicLevelId = 0;

  for (const levelSlug of ['basic', 'intermediate', 'advanced'] as const) {
    const meta = levelMeta[levelSlug];
    const lvlRes = insertLevel.run(
      worldId,
      levelSlug,
      meta.title,
      meta.desc,
      meta.order,
      meta.xp,
      meta.coins
    );
    const lid = Number(lvlRes.lastInsertRowid);
    if (levelSlug === 'basic') basicLevelId = lid;

    const topics = APTITUDE_TOPICS[levelSlug];
    const topicIdsBySlug = new Map<string, number>();

    topics.forEach((t, idx) => {
      const tRes = insertTopic.run(lid, worldId, t.slug, t.name, idx + 1);
      const tid = Number(tRes.lastInsertRowid);
      topicIdsBySlug.set(t.slug, tid);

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
        { title: '1. Concept & Formula', text: t.introduction, code: t.syntax },
        { title: '2. Solved Example', text: t.detailedExplanation, code: t.practicalExamples[0]?.code || '' },
        { title: '3. Key Takeaway', text: t.summary, code: '' },
      ];
      insertVideo.run(
        tid,
        `${t.name} — Aptitude Walkthrough`,
        150,
        JSON.stringify(videoSteps),
        `${t.name}. ${t.introduction} ${t.summary}`,
        JSON.stringify(t.practicalExamples),
        t.summary
      );

      insertAnim.run(
        tid,
        `${t.name} — 3D Real-World Story`,
        t.animation.visualMetaphor,
        t.animation.characterName,
        t.animation.sceneType,
        JSON.stringify(t.animation.steps),
        JSON.stringify(t.animation.keywords),
        t.animation.realLifeExample,
        `${t.animation.visualMetaphor}. ${t.animation.realLifeExample}`
      );

      const gameSpec = buildAptitudeGameSpec(t, levelSlug, idx);
      insertGame.run(
        lid,
        worldId,
        tid,
        idx + 1,
        gameSpec.gameType,
        gameSpec.title,
        gameSpec.instructions,
        gameSpec.difficultySetting,
        gameSpec.timeLimitSec,
        gameSpec.xpReward,
        gameSpec.coinReward,
        JSON.stringify(gameSpec.payload)
      );

      // Lesson-level assessment questions (5 per topic)
      const topicQs = APTITUDE_QUESTION_BANK.filter((q) => q.topicSlug === t.slug);
      const fallbackQs = buildLessonAssessmentQuestions(t, topics);
      const combinedQs = [
        ...topicQs.map((q) => ({
          questionType: 'mcq' as const,
          prompt: q.question,
          codeSnippet: `Shortcut: ${q.shortcut}`,
          options: q.options,
          correctAnswer: q.correctAnswer,
          explanation: q.solution,
        })),
        ...fallbackQs,
      ].slice(0, 5);

      for (const q of combinedQs) {
        insertLessonAssessQ.run(
          tid,
          q.questionType,
          q.prompt,
          q.codeSnippet,
          JSON.stringify(q.options),
          q.correctAnswer,
          q.explanation
        );
      }
    });

    // Level-wise 20-question Final Assessment
    const assessRes = insertAssessment.run(lid, worldId, `${meta.title} Final Assessment`);
    const aid = Number(assessRes.lastInsertRowid);
    const levelBank = APTITUDE_QUESTION_BANK.filter((q) => q.difficulty === levelSlug);
    for (let qIdx = 0; qIdx < 20; qIdx++) {
      const q = levelBank[qIdx % levelBank.length];
      const tid = topicIdsBySlug.get(q.topicSlug) || Array.from(topicIdsBySlug.values())[0];
      const metaTopic = APTITUDE_TOPIC_META_MAP.get(q.topicSlug);
      const cat = qIdx < 10 ? 'mcq' : qIdx < 15 ? 'output' : qIdx < 18 ? 'error' : 'conceptual';
      insertAssessQ.run(
        aid,
        tid,
        qIdx + 1,
        cat,
        q.question,
        `${metaTopic?.name || 'Aptitude'} • ${q.companyTag} Practice Pattern`,
        JSON.stringify(q.options),
        q.correctAnswer,
        `${q.solution} Shortcut: ${q.shortcut}`
      );
    }
  }

  // Unlock Basic Aptitude level + Lesson 1 for all existing users without modifying their other progress
  if (basicLevelId > 0) {
    const users = db.prepare('SELECT id FROM users').all() as Array<{ id: number }>;
    const insProg = db.prepare(
      'INSERT OR IGNORE INTO student_progress (user_id, difficulty_level_id, is_unlocked) VALUES (?, ?, 1)'
    );
    const insLessonProg = db.prepare(
      `INSERT OR IGNORE INTO student_lesson_progress (user_id, topic_id, difficulty_level_id, is_unlocked)
       SELECT ?, id, difficulty_level_id, 1 FROM topics WHERE difficulty_level_id = ? AND order_index = 1`
    );
    for (const u of users) {
      insProg.run(u.id, basicLevelId);
      insLessonProg.run(u.id, basicLevelId);
    }
  }
}
