export interface TopicSeed {
  slug: string;
  name: string;
  definition: string;
  introduction: string;
  detailedExplanation: string;
  importantConcepts: string[];
  syntax: string;
  realWorldExamples: string[];
  practicalExamples: Array<{ title: string; code: string; output: string }>;
  advantagesApplications: string;
  importantPoints: string[];
  commonMistakes: string[];
  summary: string;
  interviewQuestions: Array<{ q: string; a: string }>;
  animation: {
    visualMetaphor: string;
    characterName: string;
    sceneType:
      | 'box_storage'
      | 'flow_gate'
      | 'loop_track'
      | 'memory_slots'
      | 'key_locker'
      | 'function_factory'
      | 'stack_frames'
      | 'class_blueprint'
      | 'inheritance_tree'
      | 'shield_try'
      | 'pipe_stream'
      | 'thread_lanes'
      | 'table_grid'
      | 'join_bridge'
      | 'window_slice'
      | 'index_btree';
    keywords: string[];
    realLifeExample: string;
    steps: Array<{ label: string; caption: string; codeLine?: string; highlight?: string }>;
  };
}

export interface CodingProblemSeed {
  worldSlug: 'python' | 'java' | 'sql';
  levelSlug: 'basic' | 'intermediate' | 'advanced';
  problemNumber: 1 | 2;
  title: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  sampleInput: string;
  sampleOutput: string;
  exampleExplanation: string;
  starterCode: string;
  solutionCode: string;
  solutionExplanation: string;
  xpReward: number;
  coinReward: number;
  testCases: Array<{ input: string; expected: string; isSample: boolean }>;
}

export interface AssessmentQuestionSeed {
  topicSlug: string;
  category: 'mcq' | 'output' | 'error' | 'conceptual';
  prompt: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctAnswer: string;
  explanation: string;
}
