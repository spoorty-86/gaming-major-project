import type { TopicSeed } from './types.js';

export interface CompactTopicInput {
  slug: string;
  name: string;
  definition: string;
  introduction: string;
  detailedExplanation: string;
  concepts: string[];
  syntax: string;
  realWorld: string[];
  code: string;
  output: string;
  advantages: string;
  points: string[];
  mistakes: string[];
  summary: string;
  interviewQ: string;
  interviewA: string;
  interviewQ2?: string;
  interviewA2?: string;
  sceneType: TopicSeed['animation']['sceneType'];
  character?: string;
  metaphor: string;
  realLifeAnim: string;
  keywords: string[];
  animSteps: Array<{ label: string; caption: string; codeLine?: string; highlight?: string }>;
}

export function buildTopic(t: CompactTopicInput): TopicSeed {
  return {
    slug: t.slug,
    name: t.name,
    definition: t.definition,
    introduction: t.introduction,
    detailedExplanation: t.detailedExplanation,
    importantConcepts: t.concepts,
    syntax: t.syntax,
    realWorldExamples: t.realWorld,
    practicalExamples: [
      {
        title: `${t.name} in Action`,
        code: t.code,
        output: t.output,
      },
    ],
    advantagesApplications: t.advantages,
    importantPoints: t.points,
    commonMistakes: t.mistakes,
    summary: t.summary,
    interviewQuestions: [
      { q: t.interviewQ, a: t.interviewA },
      ...(t.interviewQ2 && t.interviewA2 ? [{ q: t.interviewQ2, a: t.interviewA2 }] : []),
    ],
    animation: {
      visualMetaphor: t.metaphor,
      characterName: t.character || 'Nova',
      sceneType: t.sceneType,
      keywords: t.keywords,
      realLifeExample: t.realLifeAnim,
      steps: t.animSteps,
    },
  };
}
