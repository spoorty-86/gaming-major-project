import type { TopicSeed, AssessmentQuestionSeed } from './types.js';

export interface GameTemplateSpec {
  gameNumber: number;
  gameType: string;
  title: string;
  instructions: string;
  difficultySetting: string;
  timeLimitSec: number;
  xpReward: number;
  coinReward: number;
}

export const GAME_TEMPLATES: GameTemplateSpec[] = [
  {
    gameNumber: 1,
    gameType: 'battle_royale',
    title: 'Code Battle Royale (3D)',
    instructions: 'Enter the 3D battlefield! Use WASD to move, Space to jump, Mouse/Q,E to aim, and Click/F to eliminate rogue drones. Defeating each drone triggers a coding challenge!',
    difficultySetting: 'Standard',
    timeLimitSec: 180,
    xpReward: 100,
    coinReward: 35,
  },
  {
    gameNumber: 2,
    gameType: 'coding_race',
    title: 'Coding Race',
    instructions: 'Turbo-boost your cyber racer across 5 checkpoints! Each correct answer accelerates your racer ahead of AI rivals.',
    difficultySetting: 'Fast',
    timeLimitSec: 90,
    xpReward: 70,
    coinReward: 25,
  },
  {
    gameNumber: 3,
    gameType: 'treasure_hunt',
    title: 'Treasure Hunt',
    instructions: 'Explore the 5 locked Vault Chests on the map. Crack each topic clue to claim the hidden coins and XP!',
    difficultySetting: 'Standard',
    timeLimitSec: 120,
    xpReward: 75,
    coinReward: 30,
  },
  {
    gameNumber: 4,
    gameType: 'zombie_survival',
    title: 'Zombie Survival',
    instructions: 'Hold off waves of Bug Zombies approaching your barricade! Answer correctly to blast them back before your 3 shields break.',
    difficultySetting: 'Survival',
    timeLimitSec: 100,
    xpReward: 80,
    coinReward: 30,
  },
  {
    gameNumber: 5,
    gameType: 'debugging_mission',
    title: 'Debugging Mission',
    instructions: 'Inspect broken code snippets and identify the exact bug or mistake before the system crashes.',
    difficultySetting: 'Tactical',
    timeLimitSec: 110,
    xpReward: 80,
    coinReward: 25,
  },
  {
    gameNumber: 6,
    gameType: 'memory_challenge',
    title: 'Memory Challenge',
    instructions: 'Match each programming concept card to its exact definition or syntax pair in minimum moves!',
    difficultySetting: 'Puzzle',
    timeLimitSec: 90,
    xpReward: 70,
    coinReward: 25,
  },
  {
    gameNumber: 7,
    gameType: 'escape_room',
    title: 'Code Escape Room',
    instructions: 'You are locked inside the Cyber Lab! Solve 5 sequential security terminal puzzles to unlock the exit blast door.',
    difficultySetting: 'Puzzle',
    timeLimitSec: 120,
    xpReward: 85,
    coinReward: 30,
  },
  {
    gameNumber: 8,
    gameType: 'tower_climbing',
    title: 'Tower Climbing',
    instructions: 'Ascend Floor 1 to Floor 5 of the Neon Spire. Each correct answer unlocks the next elevator floor!',
    difficultySetting: 'Standard',
    timeLimitSec: 100,
    xpReward: 75,
    coinReward: 25,
  },
  {
    gameNumber: 9,
    gameType: 'boss_battle',
    title: 'Boss Battle',
    instructions: 'Face the Sector Boss Mech! Chain correct answers to deal critical hits and drain the Boss HP bar to 0.',
    difficultySetting: 'Hard',
    timeLimitSec: 120,
    xpReward: 110,
    coinReward: 40,
  },
  {
    gameNumber: 10,
    gameType: 'coding_maze',
    title: 'Coding Maze',
    instructions: 'Navigate the cyber labyrinth! At each fork, choose the true logic gate to advance toward the exit portal.',
    difficultySetting: 'Puzzle',
    timeLimitSec: 100,
    xpReward: 75,
    coinReward: 25,
  },
  {
    gameNumber: 11,
    gameType: 'time_attack',
    title: 'Time Attack',
    instructions: 'Beat the 60-second blitz clock! Answer rapid-fire topic questions as fast as possible for speed multipliers.',
    difficultySetting: 'Blitz',
    timeLimitSec: 60,
    xpReward: 85,
    coinReward: 30,
  },
  {
    gameNumber: 12,
    gameType: 'code_defender',
    title: 'Code Defender',
    instructions: 'Defend the Core Base from incoming syntax missiles by selecting the right defense command!',
    difficultySetting: 'Survival',
    timeLimitSec: 95,
    xpReward: 80,
    coinReward: 28,
  },
  {
    gameNumber: 13,
    gameType: 'output_predictor',
    title: 'Output Predictor',
    instructions: 'Trace the code execution mentally and predict the exact console output for each snippet.',
    difficultySetting: 'Analytical',
    timeLimitSec: 110,
    xpReward: 80,
    coinReward: 28,
  },
  {
    gameNumber: 14,
    gameType: 'syntax_challenge',
    title: 'Syntax Challenge',
    instructions: 'Pick the exact valid syntax or keyword needed to make each program compile and run cleanly.',
    difficultySetting: 'Tactical',
    timeLimitSec: 90,
    xpReward: 75,
    coinReward: 25,
  },
  {
    gameNumber: 15,
    gameType: 'final_mission',
    title: 'Final Mission',
    instructions: 'Ultimate Gauntlet! Combine debugging, output prediction, and concept mastery to conquer this level\'s final mission.',
    difficultySetting: 'Hard',
    timeLimitSec: 150,
    xpReward: 130,
    coinReward: 50,
  },
];

function rotatePick<T>(arr: T[], idx: number): T {
  return arr[((idx % arr.length) + arr.length) % arr.length];
}

function makeDistractors(correct: string, pool: string[]): string[] {
  const unique = Array.from(new Set(pool.filter((x) => x && x !== correct)));
  const picked: string[] = [];
  for (const item of unique) {
    if (picked.length >= 3) break;
    picked.push(item);
  }
  while (picked.length < 3) {
    picked.push(`Option ${picked.length + 2}`);
  }
  const all = [correct, ...picked];
  // Deterministic shuffle based on string length
  return all.sort((a, b) => ((a.length * 7 + a.charCodeAt(0)) % 13) - ((b.length * 7 + b.charCodeAt(0)) % 13));
}

export function buildGameQuestionsForLevel(
  topics: TopicSeed[],
  gameType: string,
  gameIndex: number
): unknown {
  if (gameType === 'memory_challenge') {
    const pairs = topics.slice(0, 6).map((t, idx) => ({
      id: idx + 1,
      concept: t.name,
      match: t.importantConcepts[0] || t.definition.slice(0, 48),
    }));
    return { mode: 'memory', pairs };
  }

  const defPool = topics.map((t) => t.definition.split('.')[0].slice(0, 85));
  const outPool = topics.map((t) => t.practicalExamples[0]?.output.split('\n')[0] || 'True');
  const mistakePool = topics.map((t) => t.commonMistakes[0] || 'Syntax error');
  const conceptPool = topics.flatMap((t) => t.importantConcepts);

  const count = gameType === 'battle_royale' ? 4 : 5;
  const items = [];

  for (let i = 0; i < count; i++) {
    const topic = rotatePick(topics, gameIndex * 2 + i);
    const ex = topic.practicalExamples[0];

    if (gameType === 'output_predictor' || (i % 3 === 1 && ex)) {
      const correct = (ex?.output || 'Done').split('\n')[0];
      const options = makeDistractors(correct, [...outPool, 'None', 'Error', '0', 'False']);
      items.push({
        id: i + 1,
        topicSlug: topic.slug,
        topicName: topic.name,
        prompt: `What is the first line of output for this ${topic.name} snippet?`,
        codeSnippet: ex?.code || topic.syntax,
        options,
        correctAnswer: correct,
        explanation: topic.summary,
      });
    } else if (gameType === 'debugging_mission') {
      const correct = topic.commonMistakes[0] || 'Incorrect syntax usage';
      const options = makeDistractors(correct, mistakePool);
      items.push({
        id: i + 1,
        topicSlug: topic.slug,
        topicName: topic.name,
        prompt: `Which common mistake must you avoid when working with ${topic.name}?`,
        codeSnippet: topic.syntax,
        options,
        correctAnswer: correct,
        explanation: topic.importantPoints[0] || topic.summary,
      });
    } else if (gameType === 'syntax_challenge') {
      const correct = topic.importantConcepts[0] || topic.name;
      const options = makeDistractors(correct, conceptPool);
      items.push({
        id: i + 1,
        topicSlug: topic.slug,
        topicName: topic.name,
        prompt: `Which core concept or syntax element belongs directly to "${topic.name}"?`,
        codeSnippet: topic.syntax,
        options,
        correctAnswer: correct,
        explanation: topic.definition,
      });
    } else {
      const correct = topic.definition.split('.')[0].slice(0, 85);
      const options = makeDistractors(correct, defPool);
      items.push({
        id: i + 1,
        topicSlug: topic.slug,
        topicName: topic.name,
        prompt: `Which statement accurately describes ${topic.name}?`,
        codeSnippet: i % 2 === 0 ? topic.syntax : '',
        options,
        correctAnswer: correct,
        explanation: topic.summary,
      });
    }
  }

  return { mode: 'quiz', questions: items };
}

/**
 * Generates EXACTLY 20 Assessment Questions per difficulty level:
 * - 10 MCQ
 * - 5 Predict the Output
 * - 3 Find the Error
 * - 2 Conceptual / Application
 */
export function buildAssessmentQuestionsForLevel(topics: TopicSeed[]): AssessmentQuestionSeed[] {
  const questions: AssessmentQuestionSeed[] = [];
  const defPool = topics.map((t) => t.definition.split('.')[0].slice(0, 90));
  const outPool = topics.map((t) => t.practicalExamples[0]?.output.split('\n')[0] || '0');
  const mistakePool = topics.map((t) => t.commonMistakes[0] || 'Invalid syntax');
  const conceptPool = topics.flatMap((t) => t.importantConcepts);

  // 10 Multiple Choice Questions
  for (let i = 0; i < 10; i++) {
    const t = rotatePick(topics, i);
    const useInterview = i % 2 === 1 && t.interviewQuestions[0];
    if (useInterview) {
      const iq = t.interviewQuestions[0];
      const correct = iq.a.slice(0, 95);
      const opts = makeDistractors(correct, defPool) as [string, string, string, string];
      questions.push({
        topicSlug: t.slug,
        category: 'mcq',
        prompt: iq.q,
        codeSnippet: '',
        options: opts,
        correctAnswer: correct,
        explanation: iq.a,
      });
    } else {
      const correct = t.definition.split('.')[0].slice(0, 90);
      const opts = makeDistractors(correct, defPool) as [string, string, string, string];
      questions.push({
        topicSlug: t.slug,
        category: 'mcq',
        prompt: `Which description best defines "${t.name}"?`,
        codeSnippet: '',
        options: opts,
        correctAnswer: correct,
        explanation: t.summary,
      });
    }
  }

  // 5 Predict the Output Questions
  for (let i = 0; i < 5; i++) {
    const t = rotatePick(topics, i + 3);
    const ex = t.practicalExamples[0];
    const correct = (ex?.output || 'OK').split('\n')[0];
    const opts = makeDistractors(correct, [...outPool, 'None', 'Compile Error', '0', 'False']) as [
      string,
      string,
      string,
      string,
    ];
    questions.push({
      topicSlug: t.slug,
      category: 'output',
      prompt: `Predict the first line of output when executing this ${t.name} code:`,
      codeSnippet: ex?.code || t.syntax,
      options: opts,
      correctAnswer: correct,
      explanation: `${t.summary} Expected output: ${correct}`,
    });
  }

  // 3 Find the Error Questions
  for (let i = 0; i < 3; i++) {
    const t = rotatePick(topics, i + 5);
    const correct = t.commonMistakes[0] || 'Syntax or type mismatch';
    const opts = makeDistractors(correct, mistakePool) as [string, string, string, string];
    questions.push({
      topicSlug: t.slug,
      category: 'error',
      prompt: `Find the error/pitfall: which issue commonly breaks ${t.name} code?`,
      codeSnippet: t.syntax,
      options: opts,
      correctAnswer: correct,
      explanation: `${t.importantPoints[0] || t.summary}`,
    });
  }

  // 2 Conceptual / Application Questions
  for (let i = 0; i < 2; i++) {
    const t = rotatePick(topics, i + 7);
    const correct = t.realWorldExamples[0] || t.importantConcepts[0] || t.name;
    const opts = makeDistractors(correct, [...topics.flatMap((x) => x.realWorldExamples), ...conceptPool]) as [
      string,
      string,
      string,
      string,
    ];
    questions.push({
      topicSlug: t.slug,
      category: 'conceptual',
      prompt: `Real-world application: Where is "${t.name}" directly applied in software engineering?`,
      codeSnippet: '',
      options: opts,
      correctAnswer: correct,
      explanation: `${t.advantagesApplications} ${t.summary}`,
    });
  }

  return questions;
}
