export interface UserProfile {
  id: number;
  username: string;
  display_name: string;
  email?: string;
  avatar_url?: string | null;
  auth_provider?: 'local' | 'google';
  role: 'student' | 'admin';
  xp: number;
  coins: number;
  level: number;
  rank_title: string;
  streak_days: number;
  equipped_skin: string;
  unlocked_skins: string[];
  last_world_slug?: string;
  last_level_slug?: string;
  skin_name?: string;
  primary_color?: string;
  secondary_color?: string;
  visor_color?: string;
  referral_code?: string;
  global_rank?: number;
  overall_progress_pct?: number;
}

export interface LevelSummary {
  id: number;
  slug: 'basic' | 'intermediate' | 'advanced';
  title: string;
  description: string;
  order_index: number;
  xp_bonus: number;
  coin_bonus: number;
  is_unlocked: boolean;
  is_completed: boolean;
  progress_percent: number;
  stats: {
    lessonsDone: number;
    totalTopics: number;
    videosDone: number;
    animationsDone: number;
    gamesDone: number;
    totalGames: number;
    probsDone: number;
    totalProblems: number;
    bestAssessmentScore: number;
    assessmentPassed: boolean;
  };
}

export interface WorldItem {
  id: number;
  slug: 'python' | 'java' | 'sql' | 'aptitude';
  name: string;
  subtitle: string;
  theme_name: string;
  description: string;
  accent_color: string;
  completed_levels: number;
  total_levels: number;
  completion_percent: number;
  levels: LevelSummary[];
}

export interface LessonProgressState {
  current_step: number;
  step_learn_done: boolean;
  step_understand_done: boolean;
  step_game_done: boolean;
  game_best_score: number;
  step_coding_done: boolean;
  step_assessment_done: boolean;
  assessment_best_score: number;
  is_unlocked: boolean;
  is_completed: boolean;
}

export interface TopicDetail {
  id: number;
  slug: string;
  name: string;
  order_index: number;
  lessonProgress: LessonProgressState;
  lesson: {
    introduction: string;
    detailed_explanation: string;
    definition: string;
    important_concepts: string[];
    syntax: string;
    real_world_examples: string[];
    practical_examples: Array<{ title: string; code: string; output: string }>;
    advantages_applications: string;
    important_points: string[];
    common_mistakes: string[];
    summary: string;
    interview_questions: Array<{ q: string; a: string }>;
  };
  video: {
    id: number;
    title: string;
    duration_seconds: number;
    video_url: string;
    steps: Array<{ title: string; text: string; code?: string; output?: string }>;
    narration_script: string;
    code_examples: Array<{ title: string; code: string; output: string }>;
    summary: string;
  };
  animation: {
    id: number;
    title: string;
    visual_metaphor: string;
    character_name: string;
    scene_type: string;
    steps: Array<{ label: string; caption: string; codeLine?: string; highlight?: string }>;
    keywords: string[];
    real_life_example: string;
    narration_script: string;
  };
  game: GameSummary | null;
  codingProblem: CodingProblemItem | null;
}

export interface GameSummary {
  id: number;
  game_number: number;
  game_type: string;
  title: string;
  instructions: string;
  difficulty_setting: string;
  time_limit_sec: number;
  xp_reward: number;
  coin_reward: number;
  best_score: number | null;
}

export interface CodingProblemItem {
  id: number;
  problem_number: number;
  title: string;
  description: string;
  input_format: string;
  output_format: string;
  sample_input: string;
  sample_output: string;
  example_explanation: string;
  hints?: string[];
  starter_code: string;
  solution_code: string;
  solution_explanation: string;
  xp_reward: number;
  coin_reward: number;
}

export interface AssessmentQuestionItem {
  id: number;
  question_number: number;
  category: 'mcq' | 'output' | 'error' | 'conceptual';
  prompt: string;
  code_snippet: string;
  options: string[];
  topic_id: number | null;
  topic_name: string | null;
  topic_slug: string | null;
}

export interface CertificateItem {
  id?: number;
  certificate_type: string;
  title: string;
  xp_at_issue: number;
  avg_assessment_score: number;
  issued_at: string;
}

export interface BadgeItem {
  id: number;
  code: string;
  name: string;
  description: string;
  icon: string;
  rarity: string;
  xp_reward: number;
  coin_reward: number;
  earned_at: string | null;
}

export interface SkinItem {
  id: number;
  code: string;
  name: string;
  description: string;
  price_coins: number;
  primary_color: string;
  secondary_color: string;
  visor_color: string;
  rarity: string;
}

export interface LeaderboardEntry {
  rank: number;
  id: number;
  username: string;
  display_name: string;
  xp: number;
  level: number;
  rank_title: string;
  streak_days: number;
  skin_color: string;
  completed_worlds: number;
  avg_assessment_score: number;
}
