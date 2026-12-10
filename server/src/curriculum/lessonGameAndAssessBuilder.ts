import type { TopicSeed } from './types.js';

export interface UniqueLessonGameSpec {
  gameType: string;
  title: string;
  instructions: string;
  difficultySetting: string;
  timeLimitSec: number;
  xpReward: number;
  coinReward: number;
  payload: unknown;
}

export interface LessonAssessQSpec {
  questionType: 'mcq' | 'output' | 'error' | 'missing' | 'conceptual' | 'practical';
  prompt: string;
  codeSnippet: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface LessonCodingSpec {
  title: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  sampleInput: string;
  sampleOutput: string;
  exampleExplanation: string;
  hints: string[];
  starterCode: string;
  solutionCode: string;
  solutionExplanation: string;
  xpReward: number;
  coinReward: number;
  testCases: Array<{ input: string; expected: string; isSample: boolean }>;
}

const GENRE_ROTATION = [
  { type: 'treasure_hunt', suffix: 'Treasure Hunt', setting: 'Adventure', instr: 'Crack each coding clue to unlock hidden treasure chests!' },
  { type: 'memory_challenge', suffix: 'Memory Match', setting: 'Puzzle', instr: 'Match each concept card to its exact code or definition pair!' },
  { type: 'coding_race', suffix: 'Speed Racing', setting: 'Racing', instr: 'Answer fast to turbo-boost your racer past AI opponents!' },
  { type: 'battle_royale', suffix: 'Decision Battle', setting: '3D Battle', instr: 'Eliminate drones in the 3D arena and solve topic challenges!' },
  { type: 'tower_climbing', suffix: 'Tower Adventure', setting: 'Climb', instr: 'Solve each floor challenge to climb to the top of the spire!' },
  { type: 'function_builder', suffix: 'Code Builder', setting: 'Puzzle', instr: 'Assemble the exact syntax and logic blocks to win!' },
  { type: 'sorting_challenge', suffix: 'Logic Sorter', setting: 'Tactical', instr: 'Classify and predict the right outcomes under time pressure!' },
  { type: 'code_detective', suffix: 'Code Detective', setting: 'Mystery', instr: 'Investigate broken snippets and spot the hidden bug!' },
  { type: 'zombie_survival', suffix: 'Bug Survival', setting: 'Survival', instr: 'Defend your barricade from Bug Zombies by answering accurately!' },
  { type: 'escape_room', suffix: 'Escape Room', setting: 'Escape', instr: 'Unlock 6 terminal locks using your topic mastery to escape!' },
  { type: 'boss_battle', suffix: 'Boss Battle', setting: 'Boss', instr: 'Chain correct answers to defeat the Sector Guardian Boss!' },
  { type: 'time_attack', suffix: 'Time Attack Blitz', setting: 'Blitz', instr: 'Beat the countdown clock across rapid-fire challenges!' },
  { type: 'output_predictor', suffix: 'Output Predictor', setting: 'Analytical', instr: 'Trace code execution and predict the exact output!' },
];

const CUSTOM_PYTHON_BASIC_GAMES: Record<string, { title: string; type: string }> = {
  'py-intro': { title: 'Python Battle Arena', type: 'py_battle_arena' },
  'py-features': { title: 'Features Asteroid Blaster', type: 'py_asteroid_blaster' },
  'py-install': { title: 'Setup Pipe Builder', type: 'py_pipe_builder' },
  'py-variables': { title: 'Variable Box Collector', type: 'py_box_collector' },
  'py-datatypes': { title: 'Data Type Conveyor Sorter', type: 'py_conveyor_sorter' },
  'py-operators': { title: 'Operator High-Speed Racing', type: 'py_operator_racing' },
  'py-io': { title: 'I/O Space Mission', type: 'py_space_mission' },
  'py-conditions': { title: 'Conditional Gate Defense', type: 'py_gate_defense' },
  'py-loops': { title: 'Loop Endless Runner', type: 'py_endless_runner' },
  'py-break-continue': { title: 'Laser Labyrinth Escape', type: 'py_laser_labyrinth' },
  'py-problem-solving': { title: 'Algorithm Boss Battle', type: 'py_boss_battle' },
};

function makeDistractors(correct: string, pool: string[]): string[] {
  const unique = Array.from(new Set(pool.filter((x) => x && x !== correct)));
  const out = [correct];
  for (const u of unique) {
    if (out.length >= 4) break;
    out.push(u);
  }
  let k = 1;
  while (out.length < 4) {
    out.push(`Alternative ${k++}`);
  }
  return out.sort((a, b) => ((a.length * 11 + a.charCodeAt(0)) % 17) - ((b.length * 11 + b.charCodeAt(0)) % 17));
}

export function buildUniqueGameForTopic(
  topic: TopicSeed,
  allLevelTopics: TopicSeed[],
  topicIndex: number,
  levelSlug: 'basic' | 'intermediate' | 'advanced',
  worldSlug?: 'python' | 'java' | 'sql'
): UniqueLessonGameSpec {
  const custom = CUSTOM_PYTHON_BASIC_GAMES[topic.slug];
  const genre = GENRE_ROTATION[topicIndex % GENRE_ROTATION.length];
  const gameType = custom ? custom.type : genre.type;
  const worldTag = worldSlug ? `${worldSlug[0].toUpperCase() + worldSlug.slice(1)} ` : '';
  const title = custom ? custom.title : `${worldTag}${topic.name} ${genre.suffix}`;
  const xpMult = levelSlug === 'basic' ? 1 : levelSlug === 'intermediate' ? 1.3 : 1.6;

  if (gameType === 'memory_challenge') {
    const pairs = [
      { id: 1, concept: `${topic.name} Core`, match: topic.definition.slice(0, 62) },
      { id: 2, concept: topic.importantConcepts[0] || 'Key Rule', match: topic.importantPoints[0] || topic.summary.slice(0, 58) },
      { id: 3, concept: 'Common Pitfall', match: topic.commonMistakes[0] || 'Syntax error' },
      { id: 4, concept: 'Real-World Use', match: topic.realWorldExamples[0] || topic.advantagesApplications.slice(0, 58) },
      { id: 5, concept: 'Sample Output', match: topic.practicalExamples[0]?.output.split('\n')[0] || 'Success' },
    ];
    return {
      gameType,
      title,
      instructions: `Match all 5 "${topic.name}" concept cards to their exact definitions and examples!`,
      difficultySetting: genre.setting,
      timeLimitSec: 95,
      xpReward: Math.round(70 * xpMult),
      coinReward: Math.round(25 * xpMult),
      payload: { mode: 'memory', pairs },
    };
  }

  const defPool = allLevelTopics.map((t) => t.definition.split('.')[0].slice(0, 85));
  const outPool = allLevelTopics.map((t) => t.practicalExamples[0]?.output.split('\n')[0] || 'True');
  const mistakePool = allLevelTopics.map((t) => t.commonMistakes[0] || 'Syntax error');
  const conceptPool = allLevelTopics.flatMap((t) => t.importantConcepts);
  const rwPool = allLevelTopics.flatMap((t) => t.realWorldExamples);

  const ex = topic.practicalExamples[0];
  const firstOut = (ex?.output || 'OK').split('\n')[0];

  const questions = [
    {
      id: 1,
      topicName: topic.name,
      prompt: `What best defines "${topic.name}"?`,
      codeSnippet: '',
      options: makeDistractors(topic.definition.split('.')[0].slice(0, 85), defPool),
      correctAnswer: topic.definition.split('.')[0].slice(0, 85),
      explanation: topic.definition,
    },
    {
      id: 2,
      topicName: topic.name,
      prompt: `Predict the first line of output for this ${topic.name} example:`,
      codeSnippet: ex?.code || topic.syntax,
      options: makeDistractors(firstOut, [...outPool, 'None', 'Error', '0', 'False']),
      correctAnswer: firstOut,
      explanation: topic.summary,
    },
    {
      id: 3,
      topicName: topic.name,
      prompt: `Which common mistake should you avoid in ${topic.name}?`,
      codeSnippet: topic.syntax,
      options: makeDistractors(topic.commonMistakes[0] || 'Syntax mismatch', mistakePool),
      correctAnswer: topic.commonMistakes[0] || 'Syntax mismatch',
      explanation: topic.importantPoints[0] || topic.summary,
    },
    {
      id: 4,
      topicName: topic.name,
      prompt: `Which key concept is central to ${topic.name}?`,
      codeSnippet: '',
      options: makeDistractors(topic.importantConcepts[0] || topic.name, conceptPool),
      correctAnswer: topic.importantConcepts[0] || topic.name,
      explanation: topic.detailedExplanation.slice(0, 140),
    },
    {
      id: 5,
      topicName: topic.name,
      prompt: `Where is ${topic.name} used in real-world software?`,
      codeSnippet: '',
      options: makeDistractors(topic.realWorldExamples[0] || topic.advantagesApplications.slice(0, 65), rwPool),
      correctAnswer: topic.realWorldExamples[0] || topic.advantagesApplications.slice(0, 65),
      explanation: topic.advantagesApplications,
    },
    {
      id: 6,
      topicName: topic.name,
      prompt: topic.interviewQuestions[0]?.q || `What is an important rule to remember for ${topic.name}?`,
      codeSnippet: '',
      options: makeDistractors(
        (topic.interviewQuestions[0]?.a || topic.importantPoints[0] || topic.summary).slice(0, 90),
        [...defPool, ...allLevelTopics.map((t) => t.importantPoints[0] || '')]
      ),
      correctAnswer: (topic.interviewQuestions[0]?.a || topic.importantPoints[0] || topic.summary).slice(0, 90),
      explanation: topic.interviewQuestions[0]?.a || topic.summary,
    },
  ];

  return {
    gameType,
    title,
    instructions: `${genre.instr} Focus topic: ${topic.name}.`,
    difficultySetting: genre.setting,
    timeLimitSec: gameType === 'battle_royale' ? 160 : 100,
    xpReward: Math.round(75 * xpMult),
    coinReward: Math.round(28 * xpMult),
    payload: { mode: 'quiz', questions },
  };
}

export function buildLessonAssessmentQuestions(
  topic: TopicSeed,
  allLevelTopics: TopicSeed[]
): LessonAssessQSpec[] {
  const defPool = allLevelTopics.map((t) => t.definition.split('.')[0].slice(0, 90));
  const outPool = allLevelTopics.map((t) => t.practicalExamples[0]?.output.split('\n')[0] || 'OK');
  const mistakePool = allLevelTopics.map((t) => t.commonMistakes[0] || 'Invalid syntax');
  const conceptPool = allLevelTopics.flatMap((t) => t.importantConcepts);
  const rwPool = allLevelTopics.flatMap((t) => t.realWorldExamples);
  const keywordPool = allLevelTopics.flatMap((t) => t.animation.keywords);

  const ex = topic.practicalExamples[0];
  const firstOut = (ex?.output || 'OK').split('\n')[0];
  const firstKeyword = topic.animation.keywords[0] || topic.importantConcepts[0] || topic.name;

  return [
    {
      questionType: 'mcq',
      prompt: `Which statement accurately defines ${topic.name}?`,
      codeSnippet: '',
      options: makeDistractors(topic.definition.split('.')[0].slice(0, 90), defPool),
      correctAnswer: topic.definition.split('.')[0].slice(0, 90),
      explanation: topic.definition,
    },
    {
      questionType: 'output',
      prompt: `Predict the first line of output for this ${topic.name} code:`,
      codeSnippet: ex?.code || topic.syntax,
      options: makeDistractors(firstOut, [...outPool, 'None', 'Error', '0']),
      correctAnswer: firstOut,
      explanation: `${topic.summary} Output is: ${firstOut}`,
    },
    {
      questionType: 'error',
      prompt: `Find the Error / Pitfall: What mistake commonly causes bugs when using ${topic.name}?`,
      codeSnippet: topic.syntax,
      options: makeDistractors(topic.commonMistakes[0] || 'Syntax error', mistakePool),
      correctAnswer: topic.commonMistakes[0] || 'Syntax error',
      explanation: topic.importantPoints[0] || topic.summary,
    },
    {
      questionType: 'missing',
      prompt: `Fill in the missing concept/keyword for ${topic.name}:`,
      codeSnippet: topic.syntax,
      options: makeDistractors(firstKeyword, [...keywordPool, ...conceptPool]),
      correctAnswer: firstKeyword,
      explanation: `The core keyword/concept here is "${firstKeyword}". ${topic.summary}`,
    },
    {
      questionType: 'conceptual',
      prompt: topic.interviewQuestions[0]?.q || `Why is ${topic.name} important?`,
      codeSnippet: '',
      options: makeDistractors(
        (topic.interviewQuestions[0]?.a || topic.summary).slice(0, 90),
        [...defPool, ...allLevelTopics.map((t) => t.summary.slice(0, 90))]
      ),
      correctAnswer: (topic.interviewQuestions[0]?.a || topic.summary).slice(0, 90),
      explanation: topic.interviewQuestions[0]?.a || topic.summary,
    },
    {
      questionType: 'practical',
      prompt: `Practical Application: Which real-world scenario uses ${topic.name}?`,
      codeSnippet: '',
      options: makeDistractors(topic.realWorldExamples[0] || topic.advantagesApplications.slice(0, 75), rwPool),
      correctAnswer: topic.realWorldExamples[0] || topic.advantagesApplications.slice(0, 75),
      explanation: topic.advantagesApplications,
    },
  ];
}

export function buildLessonCodingProblem(
  worldSlug: 'python' | 'java' | 'sql',
  levelSlug: 'basic' | 'intermediate' | 'advanced',
  topic: TopicSeed,
  topicIndex: number
): LessonCodingSpec {
  const xpReward = levelSlug === 'basic' ? 100 : levelSlug === 'intermediate' ? 140 : 180;
  const coinReward = levelSlug === 'basic' ? 35 : levelSlug === 'intermediate' ? 50 : 70;

  if (worldSlug === 'python') {
    const pyBank: Record<string, Omit<LessonCodingSpec, 'xpReward' | 'coinReward'>> = {
      'py-intro': {
        title: 'Greet the Code2Learn Arena',
        description: 'Read a player name from input and print `Hello <name>!` using Python print().',
        inputFormat: 'A single string name.',
        outputFormat: 'Hello <name>!',
        sampleInput: 'Nova',
        sampleOutput: 'Hello Nova!',
        exampleExplanation: 'Input Nova produces Hello Nova!.',
        hints: ['Use input() to read the name.', 'Use print("Hello " + name + "!") or an f-string.'],
        starterCode: 'name = input().strip()\n# Print Hello <name>!\n',
        solutionCode: 'name = input().strip()\nprint(f"Hello {name}!")',
        solutionExplanation: 'f-strings cleanly insert the name variable inside Hello {name}!',
        testCases: [
          { input: 'Nova', expected: 'Hello Nova!', isSample: true },
          { input: 'Aria', expected: 'Hello Aria!', isSample: false },
        ],
      },
      'py-variables': {
        title: 'Swap Two Score Variables',
        description: 'Read two integers A and B, store them in variables, swap their values, and print `B A` separated by a space.',
        inputFormat: 'Line 1: integer A. Line 2: integer B.',
        outputFormat: 'Two swapped integers separated by a space.',
        sampleInput: '10\n25',
        sampleOutput: '25 10',
        exampleExplanation: 'After swapping 10 and 25, print 25 10.',
        hints: ['Read a = int(input()) and b = int(input()).', 'In Python you can swap with a, b = b, a.'],
        starterCode: 'a = int(input())\nb = int(input())\n# Swap a and b, then print(a, b)\n',
        solutionCode: 'a = int(input())\nb = int(input())\na, b = b, a\nprint(a, b)',
        solutionExplanation: 'Python tuple unpacking `a, b = b, a` swaps two variables in one line.',
        testCases: [
          { input: '10\n25', expected: '25 10', isSample: true },
          { input: '3\n9', expected: '9 3', isSample: false },
        ],
      },
      'py-operators': {
        title: 'Battle Damage Multiplier',
        description: 'Read base damage D and multiplier M. Print `D + M * 2` honoring Python operator precedence.',
        inputFormat: 'Line 1: integer D. Line 2: integer M.',
        outputFormat: 'Single integer result.',
        sampleInput: '10\n4',
        sampleOutput: '18',
        exampleExplanation: '10 + 4 * 2 = 10 + 8 = 18.',
        hints: ['Use * for multiplication and + for addition.'],
        starterCode: 'd = int(input())\nm = int(input())\n# Print d + m * 2\n',
        solutionCode: 'd = int(input())\nm = int(input())\nprint(d + m * 2)',
        solutionExplanation: 'Multiplication runs before addition, computing m * 2 first.',
        testCases: [
          { input: '10\n4', expected: '18', isSample: true },
          { input: '2\n3', expected: '8', isSample: false },
        ],
      },
      'py-conditions': {
        title: 'Shield Status Check',
        description: 'Read HP (0–100). Print "Safe" if HP > 50, "Caution" if HP > 20, else "Critical".',
        inputFormat: 'Single integer HP.',
        outputFormat: 'Safe, Caution, or Critical.',
        sampleInput: '35',
        sampleOutput: 'Caution',
        exampleExplanation: '35 is <= 50 and > 20, so output is Caution.',
        hints: ['Use if / elif / else in descending order of thresholds.'],
        starterCode: 'hp = int(input())\n# Write if/elif/else\n',
        solutionCode: 'hp = int(input())\nif hp > 50:\n    print("Safe")\nelif hp > 20:\n    print("Caution")\nelse:\n    print("Critical")',
        solutionExplanation: 'Checks > 50 first, then > 20, then falls back to Critical.',
        testCases: [
          { input: '35', expected: 'Caution', isSample: true },
          { input: '80', expected: 'Safe', isSample: false },
          { input: '10', expected: 'Critical', isSample: false },
        ],
      },
      'py-loops': {
        title: 'Sum of 1 to N',
        description: 'Read integer N and print the sum of all integers from 1 to N using a loop.',
        inputFormat: 'Single integer N.',
        outputFormat: 'Integer sum.',
        sampleInput: '5',
        sampleOutput: '15',
        exampleExplanation: '1 + 2 + 3 + 4 + 5 = 15.',
        hints: ['Use for i in range(1, n + 1):', 'Accumulate into total += i.'],
        starterCode: 'n = int(input())\ntotal = 0\n# Loop 1..n\nprint(total)',
        solutionCode: 'n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)',
        solutionExplanation: 'range(1, n + 1) visits every integer from 1 to n inclusive.',
        testCases: [
          { input: '5', expected: '15', isSample: true },
          { input: '10', expected: '55', isSample: false },
        ],
      },
      'py-break-continue': {
        title: 'Skip Multiples of 3',
        description: 'Read N. Print numbers from 1 to N (one per line), skipping any multiple of 3 using `continue`.',
        inputFormat: 'Single integer N.',
        outputFormat: 'Numbers 1..N excluding multiples of 3.',
        sampleInput: '5',
        sampleOutput: '1\n2\n4\n5',
        exampleExplanation: '3 is skipped because 3 % 3 == 0.',
        hints: ['Inside for i in range(1, n + 1): check if i % 3 == 0: continue'],
        starterCode: 'n = int(input())\nfor i in range(1, n + 1):\n    # Skip multiples of 3\n    print(i)',
        solutionCode: 'n = int(input())\nfor i in range(1, n + 1):\n    if i % 3 == 0:\n        continue\n    print(i)',
        solutionExplanation: 'continue skips print(i) whenever i is divisible by 3.',
        testCases: [
          { input: '5', expected: '1\n2\n4\n5', isSample: true },
          { input: '7', expected: '1\n2\n4\n5\n7', isSample: false },
        ],
      },
    };

    if (pyBank[topic.slug]) {
      return { ...pyBank[topic.slug], xpReward, coinReward };
    }

    // Topic-tailored Python coding challenge for remaining Python topics
    const mult = (topicIndex % 4) + 2;
    return {
      title: `${topic.name} Practice Challenge`,
      description: `Apply ${topic.name}: Read an integer N from input, compute N * ${mult} + 10, and print the result.`,
      inputFormat: 'A single integer N.',
      outputFormat: `Single integer equal to N * ${mult} + 10.`,
      sampleInput: '5',
      sampleOutput: String(5 * mult + 10),
      exampleExplanation: `5 * ${mult} + 10 = ${5 * mult + 10}.`,
      hints: [`Read n = int(input()).`, `Print n * ${mult} + 10.`],
      starterCode: `# ${topic.name} Challenge\nn = int(input())\n# Compute and print result\n`,
      solutionCode: `n = int(input())\nprint(n * ${mult} + 10)`,
      solutionExplanation: `Reads integer n, multiplies by ${mult}, adds 10, and prints the output.`,
      xpReward,
      coinReward,
      testCases: [
        { input: '5', expected: String(5 * mult + 10), isSample: true },
        { input: '10', expected: String(10 * mult + 10), isSample: false },
      ],
    };
  }

  if (worldSlug === 'java') {
    const mult = (topicIndex % 4) + 2;
    return {
      title: `${topic.name} Java Challenge`,
      description: `Apply ${topic.name}: Read an integer N using Scanner, compute N * ${mult} + 5, and print the result.`,
      inputFormat: 'A single integer N.',
      outputFormat: `Single integer equal to N * ${mult} + 5.`,
      sampleInput: '4',
      sampleOutput: String(4 * mult + 5),
      exampleExplanation: `4 * ${mult} + 5 = ${4 * mult + 5}.`,
      hints: ['Use Scanner sc = new Scanner(System.in);', `Print n * ${mult} + 5 using System.out.println.`],
      starterCode: `import java.util.Scanner;\n\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    int n = sc.nextInt();\n    // Print n * ${mult} + 5\n  }\n}`,
      solutionCode: `import java.util.Scanner;\n\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    int n = sc.nextInt();\n    System.out.println(n * ${mult} + 5);\n  }\n}`,
      solutionExplanation: `Reads n with Scanner and prints n * ${mult} + 5.`,
      xpReward,
      coinReward,
      testCases: [
        { input: '4', expected: String(4 * mult + 5), isSample: true },
        { input: '10', expected: String(10 * mult + 5), isSample: false },
      ],
    };
  }

  // SQL World lesson coding challenge (runs against isolated practice DB)
  const sqlTemplates: Array<Omit<LessonCodingSpec, 'xpReward' | 'coinReward'>> = [
    {
      title: `${topic.name}: High GPA Query`,
      description: 'Query the `students` table to return `name` and `gpa` of students with `gpa >= 3.8`, ordered by `gpa` DESC.',
      inputFormat: 'Pre-loaded `students` table.',
      outputFormat: 'Columns name and gpa.',
      sampleInput: 'students table',
      sampleOutput: 'Maya | 3.9\nAarav | 3.8',
      exampleExplanation: 'Maya (3.9) and Aarav (3.8) have gpa >= 3.8.',
      hints: ['Use SELECT name, gpa FROM students', 'Filter with WHERE gpa >= 3.8 ORDER BY gpa DESC;'],
      starterCode: 'SELECT name, gpa\nFROM students\nWHERE ...',
      solutionCode: 'SELECT name, gpa FROM students WHERE gpa >= 3.8 ORDER BY gpa DESC;',
      solutionExplanation: 'Filters students with gpa >= 3.8 and sorts highest first.',
      testCases: [{ input: '', expected: 'Maya | 3.9\nAarav | 3.8', isSample: true }],
    },
    {
      title: `${topic.name}: Course Credits Lookup`,
      description: 'Query `courses` to return `code` and `title` for courses with `credits = 4`, ordered by `code` ASC.',
      inputFormat: 'Pre-loaded `courses` table.',
      outputFormat: 'Columns code and title.',
      sampleInput: 'courses table',
      sampleOutput: 'AI401 | Neural Nets\nCS101 | Intro to Python\nCS202 | Java OOP',
      exampleExplanation: 'Three courses have 4 credits.',
      hints: ['Filter WHERE credits = 4', 'Sort with ORDER BY code ASC;'],
      starterCode: 'SELECT code, title\nFROM courses\nWHERE ...',
      solutionCode: 'SELECT code, title FROM courses WHERE credits = 4 ORDER BY code ASC;',
      solutionExplanation: 'Selects 4-credit courses sorted alphabetically by code.',
      testCases: [{ input: '', expected: 'AI401 | Neural Nets\nCS101 | Intro to Python\nCS202 | Java OOP', isSample: true }],
    },
    {
      title: `${topic.name}: Top Employees Salary`,
      description: 'Query `employees` to return `name` and `salary` where `salary >= 100000`, ordered by `salary` DESC.',
      inputFormat: 'Pre-loaded `employees` table.',
      outputFormat: 'Columns name and salary.',
      sampleInput: 'employees table',
      sampleOutput: 'Elena | 120000\nNeha | 110000',
      exampleExplanation: 'Elena and Neha earn >= 100000.',
      hints: ['Use WHERE salary >= 100000', 'Order by salary DESC'],
      starterCode: 'SELECT name, salary\nFROM employees\nWHERE ...',
      solutionCode: 'SELECT name, salary FROM employees WHERE salary >= 100000 ORDER BY salary DESC;',
      solutionExplanation: 'Filters high-earning employees and orders descending.',
      testCases: [{ input: '', expected: 'Elena | 120000\nNeha | 110000', isSample: true }],
    },
  ];

  const pickedSql = sqlTemplates[topicIndex % sqlTemplates.length];
  return { ...pickedSql, xpReward, coinReward };
}
