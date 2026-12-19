import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Lightbulb,
  Gamepad2,
  Code2,
  ClipboardCheck,
  CheckCircle2,
  Lock,
  Play,
  Send,
  Timer,
  MessageSquareHeart,
  Database,
  AlertTriangle,
  Award,
  Sparkles,
  HelpCircle,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { AnimatedExplanationPlayer } from '../components/AnimatedExplanationPlayer';
import { GamePlayerModal } from '../components/GamePlayerModal';
import { LessonAssessmentModal } from '../components/LessonAssessmentModal';
import { HonestFeedbackModal } from '../components/HonestFeedbackModal';
import type {
  TopicDetail,
  AssessmentQuestionItem,
} from '../types';

interface LevelPayload {
  world: { id: number; slug: 'python' | 'java' | 'sql' | 'aptitude'; name: string; accent_color: string };
  level: { id: number; slug: string; title: string; description: string };
  progress: {
    lessonsCompleted: number[];
    videosCompleted: number[];
    animationsWatched: number[];
    gamesCompleted: number[];
    problemsCompleted: number[];
    bestAssessmentScore: number;
    assessmentPassed: boolean;
    isCompleted: boolean;
  };
  topics: TopicDetail[];
  assessment: { id: number; title: string; time_limit_minutes: number; passing_score_pct: number };
}

interface AssessResult {
  correctCount: number;
  total: number;
  scorePct: number;
  passed: boolean;
  encouragement: string;
  weakTopics: Array<{ topicId: number; topicName: string; topicSlug: string; missed: number }>;
  breakdown: Array<{
    questionNumber: number;
    category: string;
    prompt: string;
    selectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    explanation: string;
  }>;
  xpEarned: number;
  coinsEarned: number;
  progression: {
    levelCompleted: boolean;
    unlockedNextLevelTitle: string | null;
    worldCompleted: boolean;
    newCertificate: { title: string; type: string } | null;
  };
}

export const LevelWorkspacePage: React.FC = () => {
  const { worldSlug, levelSlug } = useParams<{ worldSlug: string; levelSlug: string }>();
  const { refreshUser } = useAuth();

  const [data, setData] = useState<LevelPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Focused Lesson & 6-Step Sequence State
  const [selectedTopicIdx, setSelectedTopicIdx] = useState(0);
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [quickCheckAnswer, setQuickCheckAnswer] = useState<string | null>(null);

  // Modals
  const [activeGameId, setActiveGameId] = useState<number | null>(null);
  const [lessonAssessOpen, setLessonAssessOpen] = useState(false);

  // Coding Challenge State
  const [codeMap, setCodeMap] = useState<Record<number, string>>({});
  const [customInput, setCustomInput] = useState('');
  const [showHints, setShowHints] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [runningCode, setRunningCode] = useState(false);
  const [runOutput, setRunOutput] = useState<{
    success: boolean;
    stdout: string;
    stderr: string;
    error?: string;
    columns?: string[];
    rows?: Array<Record<string, unknown>>;
    executionMs: number;
  } | null>(null);
  const [submitResult, setSubmitResult] = useState<{
    allPassed: boolean;
    passedCount: number;
    totalCount: number;
    results: Array<{ index: number; input: string; expected: string; actual: string; passed: boolean; error?: string }>;
    xpEarned: number;
    coinsEarned: number;
  } | null>(null);
  const [sqlTables, setSqlTables] = useState<Array<{ table: string; columns: string[] }>>([]);

  // Level-Wise 20-Question Final Assessment View
  const [showLevelExam, setShowLevelExam] = useState(false);
  const [assessStarted, setAssessStarted] = useState(false);
  const [assessQuestions, setAssessQuestions] = useState<AssessmentQuestionItem[]>([]);
  const [assessIdx, setAssessIdx] = useState(0);
  const [assessAnswers, setAssessAnswers] = useState<Record<string, string>>({});
  const [assessSecondsLeft, setAssessSecondsLeft] = useState(25 * 60);
  const [assessResult, setAssessResult] = useState<AssessResult | null>(null);
  const [submittingAssess, setSubmittingAssess] = useState(false);

  // Honest Feedback
  const [feedbackCtx, setFeedbackCtx] = useState<{
    open: boolean;
    targetType: 'lesson' | 'game' | 'assessment' | 'video';
    targetId?: number;
    topicId?: number;
    titleLabel: string;
  }>({ open: false, targetType: 'lesson', titleLabel: '' });

  const loadLevel = useCallback(async (autoResume = false) => {
    if (!worldSlug || !levelSlug) return;
    try {
      const res = await apiFetch<LevelPayload>(`/api/worlds/${worldSlug}/levels/${levelSlug}`);
      setData(res);
      const initCodes: Record<number, string> = {};
      res.topics.forEach((t) => {
        if (t.codingProblem) {
          initCodes[t.codingProblem.id] = codeMap[t.codingProblem.id] ?? t.codingProblem.starter_code;
        }
      });
      setCodeMap((prev) => ({ ...initCodes, ...prev }));

      if (autoResume && res.topics.length > 0) {
        const searchParams = new URLSearchParams(window.location.search);
        const lessonParam = searchParams.get('lesson');
        const stepParam = Number(searchParams.get('step'));
        const modeParam = searchParams.get('mode');
        const paramIdx = lessonParam ? res.topics.findIndex((t) => t.slug === lessonParam) : -1;
        const resumeIdx = res.topics.findIndex((t) => t.lessonProgress.is_unlocked && !t.lessonProgress.is_completed);
        const targetIdx = paramIdx >= 0 ? paramIdx : resumeIdx >= 0 ? resumeIdx : 0;
        setSelectedTopicIdx(targetIdx);
        const step =
          stepParam >= 1 && stepParam <= 6
            ? (stepParam as 1 | 2 | 3 | 4 | 5 | 6)
            : (Math.min(6, Math.max(1, res.topics[targetIdx].lessonProgress.current_step)) as 1 | 2 | 3 | 4 | 5 | 6);
        setActiveStep(step);
      }

      if (worldSlug === 'sql') {
        apiFetch<{ tables: Array<{ table: string; columns: string[] }> }>('/api/coding/sql-schema')
          .then((s) => setSqlTables(s.tables))
          .catch(() => {});
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load level');
    } finally {
      setLoading(false);
    }
  }, [worldSlug, levelSlug]);

  useEffect(() => {
    setLoading(true);
    setShowLevelExam(false);
    setAssessStarted(false);
    setAssessResult(null);
    loadLevel(true);
  }, [loadLevel]);

  useEffect(() => {
    setRunOutput(null);
    setSubmitResult(null);
    setShowHints(false);
    setShowSolution(false);
    setQuickCheckAnswer(null);
  }, [selectedTopicIdx]);

  useEffect(() => {
    if (!assessStarted || assessResult) return;
    if (assessSecondsLeft <= 0) {
      handleSubmitLevelAssessment();
      return;
    }
    const t = setTimeout(() => setAssessSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [assessStarted, assessResult, assessSecondsLeft]);

  const handleCompleteLearn = async (topicId: number) => {
    await apiFetch(`/api/learning/complete-lesson/${topicId}`, { method: 'POST' });
    await Promise.all([loadLevel(false), refreshUser()]);
    setActiveStep(2);
  };

  const handleCompleteUnderstand = async (topicId: number) => {
    await apiFetch(`/api/learning/complete-understand/${topicId}`, { method: 'POST' });
    await Promise.all([loadLevel(false), refreshUser()]);
    setActiveStep(3);
  };

  const handleRunCode = async (problemId: number, fallbackInput: string) => {
    setRunningCode(true);
    setRunOutput(null);
    setSubmitResult(null);
    try {
      const res = await apiFetch<NonNullable<typeof runOutput>>(`/api/coding/${problemId}/run`, {
        method: 'POST',
        body: JSON.stringify({
          code: codeMap[problemId] || '',
          customInput: customInput || fallbackInput,
        }),
      });
      setRunOutput(res);
    } finally {
      setRunningCode(false);
    }
  };

  const handleSubmitCode = async (problemId: number) => {
    setRunningCode(true);
    setSubmitResult(null);
    try {
      const res = await apiFetch<NonNullable<typeof submitResult>>(`/api/coding/${problemId}/submit`, {
        method: 'POST',
        body: JSON.stringify({ code: codeMap[problemId] || '' }),
      });
      setSubmitResult(res);
      if (res.allPassed) {
        await Promise.all([loadLevel(false), refreshUser()]);
      }
    } finally {
      setRunningCode(false);
    }
  };

  const handleStartLevelAssessment = async () => {
    if (!data) return;
    const res = await apiFetch<{ questions: AssessmentQuestionItem[]; assessment: { time_limit_minutes: number } }>(
      `/api/assessments/${data.level.id}`
    );
    setAssessQuestions(res.questions);
    setAssessAnswers({});
    setAssessIdx(0);
    setAssessResult(null);
    setAssessSecondsLeft(res.assessment.time_limit_minutes * 60);
    setAssessStarted(true);
  };

  const handleSubmitLevelAssessment = async () => {
    if (!data || submittingAssess) return;
    setSubmittingAssess(true);
    try {
      const res = await apiFetch<AssessResult>(`/api/assessments/${data.level.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers: assessAnswers }),
      });
      setAssessResult(res);
      await Promise.all([loadLevel(false), refreshUser()]);
    } finally {
      setSubmittingAssess(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center font-display text-cyan-300">
        Loading Guided Lesson Experience...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <p className="font-display text-xl font-bold text-rose-300">{error || 'Level unavailable'}</p>
        <Link to="/worlds" className="inline-flex items-center gap-2 text-sm text-cyan-300 underline">
          ← Back to Worlds
        </Link>
      </div>
    );
  }

  const currentTopic = data.topics[selectedTopicIdx] || data.topics[0];
  const lp = currentTopic.lessonProgress;
  const completedLessonsCount = data.topics.filter((t) => t.lessonProgress.is_completed).length;
  const levelPct = Math.round((completedLessonsCount / Math.max(1, data.topics.length)) * 100);

  const isAptitude = data.world.slug === 'aptitude';
  const steps = [
    { num: 1 as const, label: '1. Learn', icon: BookOpen, done: lp.step_learn_done },
    { num: 2 as const, label: '2. Understand', icon: Lightbulb, done: lp.step_understand_done },
    { num: 3 as const, label: '3. Game', icon: Gamepad2, done: lp.step_game_done },
    { num: 4 as const, label: isAptitude ? '4. Practice' : '4. Coding', icon: isAptitude ? ClipboardCheck : Code2, done: lp.step_coding_done },
    { num: 5 as const, label: '5. Assessment', icon: ClipboardCheck, done: lp.step_assessment_done },
    { num: 6 as const, label: '6. Complete', icon: Award, done: lp.is_completed },
  ];

  const selectLesson = (idx: number) => {
    const target = data.topics[idx];
    if (!target || !target.lessonProgress.is_unlocked) return;
    setShowLevelExam(false);
    setSelectedTopicIdx(idx);
    setActiveStep(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-5">
      {/* Top Level Progress Bar + Level Final Exam Button */}
      <div className="glow-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link to="/worlds" className="inline-flex items-center gap-1 text-xs font-bold text-cyan-300 hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> All Worlds &amp; Levels
          </Link>
          <p className="font-display text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {data.world.name} • {completedLessonsCount}/{data.topics.length} Lessons Completed ({levelPct}%)
          </p>
          <h1 className="font-display text-2xl font-black text-white">{data.level.title}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => {
              const resumeIdx = data.topics.findIndex((t) => t.lessonProgress.is_unlocked && !t.lessonProgress.is_completed);
              const idx = resumeIdx >= 0 ? resumeIdx : 0;
              setShowLevelExam(false);
              setSelectedTopicIdx(idx);
              setActiveStep(Math.min(6, Math.max(1, data.topics[idx].lessonProgress.current_step)) as 1 | 2 | 3 | 4 | 5 | 6);
            }}
            className="flex items-center gap-1.5 rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-4 py-2.5 font-display text-xs font-bold uppercase text-cyan-200 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" /> Continue Learning
          </button>

          <button
            onClick={() => setShowLevelExam(!showLevelExam)}
            className={`flex items-center gap-1.5 rounded-xl border px-4 py-2.5 font-display text-xs font-black uppercase cursor-pointer ${
              showLevelExam
                ? 'border-orange-400 bg-orange-500/25 text-orange-100'
                : 'border-amber-400/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
            }`}
          >
            <Award className="h-4 w-4" /> Level Final Exam (20 Q) — {data.progress.bestAssessmentScore}%
          </button>
        </div>
      </div>

      {/* Lesson Navigation Strip (One Lesson at a Time) */}
      <div className="glow-card rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span className="font-display uppercase tracking-wider text-slate-300">
            Lesson Navigator — Lesson {currentTopic.order_index} of {data.topics.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={selectedTopicIdx === 0}
              onClick={() => selectLesson(selectedTopicIdx - 1)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-200 disabled:opacity-40 cursor-pointer"
            >
              ← Previous Lesson
            </button>
            <button
              disabled={
                selectedTopicIdx >= data.topics.length - 1 ||
                !data.topics[selectedTopicIdx + 1]?.lessonProgress.is_unlocked
              }
              onClick={() => selectLesson(selectedTopicIdx + 1)}
              className="rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-cyan-200 disabled:opacity-40 cursor-pointer"
            >
              Next Lesson →
            </button>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {data.topics.map((t, idx) => {
            const p = t.lessonProgress;
            const current = !showLevelExam && idx === selectedTopicIdx;
            return (
              <button
                key={t.id}
                disabled={!p.is_unlocked}
                onClick={() => selectLesson(idx)}
                className={`shrink-0 flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  current
                    ? 'border-cyan-400 bg-cyan-500/20 text-white shadow-[0_0_14px_rgba(34,211,238,0.25)] cursor-pointer'
                    : p.is_completed
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200 cursor-pointer'
                      : p.is_unlocked
                        ? 'border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-500/40 cursor-pointer'
                        : 'border-slate-800 bg-slate-950/60 text-slate-600 cursor-not-allowed'
                }`}
              >
                <span>{t.order_index}. {t.name}</span>
                {p.is_completed ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                ) : !p.is_unlocked ? (
                  <Lock className="h-3.5 w-3.5 text-slate-600" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* ================= LEVEL-WISE 20-QUESTION FINAL ASSESSMENT ================= */}
      {showLevelExam ? (
        <div className="glow-card rounded-2xl p-6 space-y-6">
          {!assessStarted ? (
            <div className="max-w-2xl mx-auto text-center space-y-4 py-6">
              <ClipboardCheck className="mx-auto h-12 w-12 text-amber-400" />
              <h2 className="font-display text-2xl font-black text-white">{data.assessment.title}</h2>
              <p className="text-sm text-slate-300">
                20 Questions: <strong>10 MCQs</strong> • <strong>5 Predict Output</strong> •{' '}
                <strong>3 Find Error</strong> • <strong>2 Conceptual/Application</strong>.
              </p>
              <p className="text-xs text-amber-300 font-bold uppercase">
                Passing Score: {data.assessment.passing_score_pct}% • Time Limit: {data.assessment.time_limit_minutes} Min
              </p>
              <div className="flex justify-center gap-3">
                <button
                  onClick={handleStartLevelAssessment}
                  className="animate-neon-pulse rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-8 py-3.5 font-display text-sm font-black uppercase text-slate-950 cursor-pointer"
                >
                  Start 20-Question Final Exam
                </button>
                <button
                  onClick={() => setShowLevelExam(false)}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-3.5 text-xs font-bold uppercase text-slate-300 cursor-pointer"
                >
                  Back to Lesson
                </button>
              </div>
            </div>
          ) : assessResult ? (
            <div className="space-y-5">
              <div
                className={`rounded-2xl border p-6 text-center space-y-2 ${
                  assessResult.passed ? 'border-emerald-400/50 bg-emerald-500/10' : 'border-rose-400/50 bg-rose-500/10'
                }`}
              >
                <h2 className="font-display text-3xl font-black text-white">
                  {assessResult.scorePct}% ({assessResult.correctCount}/{assessResult.total})
                </h2>
                <p className="text-base font-bold text-slate-100">{assessResult.encouragement}</p>
              </div>
              {!assessResult.passed && assessResult.weakTopics.length > 0 && (
                <div className="rounded-xl border border-orange-400/40 bg-orange-500/10 p-4 space-y-2">
                  <p className="text-xs font-bold uppercase text-orange-300 flex items-center gap-1.5">
                    <AlertTriangle className="h-4 w-4" /> Revisit Weak Lessons:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {assessResult.weakTopics.map((wt) => (
                      <button
                        key={wt.topicId}
                        onClick={() => {
                          const idx = data.topics.findIndex((t) => t.id === wt.topicId);
                          if (idx >= 0) setSelectedTopicIdx(idx);
                          setShowLevelExam(false);
                          setActiveStep(1);
                        }}
                        className="rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-bold text-cyan-200 cursor-pointer"
                      >
                        Revisit: {wt.topicName} →
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex gap-3">
                <button
                  onClick={handleStartLevelAssessment}
                  className="rounded-xl bg-cyan-500 px-5 py-2.5 font-display text-xs font-black uppercase text-slate-950 cursor-pointer"
                >
                  Retake Final Exam
                </button>
                <button
                  onClick={() => setShowLevelExam(false)}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-xs font-bold uppercase text-slate-200 cursor-pointer"
                >
                  Return to Lessons
                </button>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="font-display text-cyan-300 uppercase">
                    Question {assessIdx + 1} / {assessQuestions.length} ({assessQuestions[assessIdx]?.category})
                  </span>
                  <span className="flex items-center gap-1 text-amber-300">
                    <Timer className="h-4 w-4" />
                    {Math.floor(assessSecondsLeft / 60)}:{String(assessSecondsLeft % 60).padStart(2, '0')}
                  </span>
                </div>
                {assessQuestions[assessIdx] && (
                  <>
                    <h3 className="text-lg font-bold text-white">{assessQuestions[assessIdx].prompt}</h3>
                    {assessQuestions[assessIdx].code_snippet && (
                      <pre className="rounded-xl border border-slate-800 bg-[#040711] p-4 font-mono text-sm text-emerald-300 overflow-x-auto">
                        <code>{assessQuestions[assessIdx].code_snippet}</code>
                      </pre>
                    )}
                    <div className="space-y-2">
                      {assessQuestions[assessIdx].options.map((opt, oi) => {
                        const qId = String(assessQuestions[assessIdx].id);
                        return (
                          <button
                            key={opt}
                            onClick={() => setAssessAnswers({ ...assessAnswers, [qId]: opt })}
                            className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm cursor-pointer ${
                              assessAnswers[qId] === opt
                                ? 'border-cyan-400 bg-cyan-500/20 text-white'
                                : 'border-slate-800 bg-slate-900 text-slate-200'
                            }`}
                          >
                            <span className="font-display text-xs font-black text-cyan-400">
                              {['A', 'B', 'C', 'D'][oi]}.
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
                <div className="flex justify-between pt-2">
                  <button
                    disabled={assessIdx === 0}
                    onClick={() => setAssessIdx((i) => i - 1)}
                    className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-bold text-slate-300 disabled:opacity-40 cursor-pointer"
                  >
                    ← Previous
                  </button>
                  {assessIdx < assessQuestions.length - 1 ? (
                    <button
                      onClick={() => setAssessIdx((i) => i + 1)}
                      className="rounded-xl bg-cyan-500 px-5 py-2 font-display text-xs font-black uppercase text-slate-950 cursor-pointer"
                    >
                      Next →
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmitLevelAssessment}
                      className="rounded-xl bg-emerald-500 px-6 py-2 font-display text-xs font-black uppercase text-slate-950 cursor-pointer"
                    >
                      Submit Final Exam
                    </button>
                  )}
                </div>
              </div>
              <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
                <p className="font-display text-xs font-bold uppercase text-slate-300">20-Question Grid</p>
                <div className="grid grid-cols-5 gap-2">
                  {assessQuestions.map((q, i) => (
                    <button
                      key={q.id}
                      onClick={() => setAssessIdx(i)}
                      className={`h-8 rounded font-display text-xs font-bold border cursor-pointer ${
                        i === assessIdx
                          ? 'border-cyan-400 bg-cyan-500/30 text-white'
                          : assessAnswers[String(q.id)]
                            ? 'border-emerald-500/40 bg-emerald-500/20 text-emerald-200'
                            : 'border-slate-700 bg-slate-950 text-slate-400'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ================= SINGLE-LESSON 6-STEP GUIDED WORKFLOW ================= */
        <div className="space-y-5">
          {/* 6-Step Progress Bar */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {steps.map((st) => {
              const Icon = st.icon;
              const active = activeStep === st.num;
              return (
                <button
                  key={st.num}
                  onClick={() => setActiveStep(st.num)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'border-cyan-400 bg-cyan-500/20 text-white shadow-[0_0_14px_rgba(34,211,238,0.2)]'
                      : st.done
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{st.label}</span>
                  {st.done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
                </button>
              );
            })}
          </div>

          {/* STEP 1 – LEARN (Notebook-Style Study Notes) */}
          {activeStep === 1 && (
            <div className="notebook-paper rounded-2xl border border-cyan-500/30 p-6 sm:p-8 pl-12 sm:pl-14 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-cyan-500/20 pb-4">
                <div>
                  <span className="font-hand text-lg text-amber-300">Lesson #{currentTopic.order_index} • Study Notes</span>
                  <h2 className="font-hand text-3xl sm:text-4xl font-bold text-white tracking-wide">
                    {currentTopic.name}
                  </h2>
                </div>
                <button
                  onClick={() =>
                    setFeedbackCtx({
                      open: true,
                      targetType: 'lesson',
                      targetId: currentTopic.id,
                      topicId: currentTopic.id,
                      titleLabel: `Lesson: ${currentTopic.name}`,
                    })
                  }
                  className="flex items-center gap-1.5 rounded-lg border border-purple-400/40 bg-purple-500/15 px-3 py-1.5 text-xs font-bold text-purple-200 cursor-pointer"
                >
                  <MessageSquareHeart className="h-3.5 w-3.5" /> Feedback
                </button>
              </div>

              <div className="space-y-5 text-sm sm:text-base text-slate-200 leading-relaxed">
                <div>
                  <h3 className="font-hand text-xl text-cyan-300 mb-1">Topic Introduction</h3>
                  <p>{currentTopic.lesson.introduction}</p>
                </div>

                {/* Highlighted Definition Note Card */}
                <div className="rounded-xl border-l-4 border-amber-400 bg-amber-500/10 p-4">
                  <span className="font-hand text-lg text-amber-300 block">Key Definition:</span>
                  <p className="text-white font-semibold">{currentTopic.lesson.definition}</p>
                </div>

                <div>
                  <h3 className="font-hand text-xl text-cyan-300 mb-1">Easy English Explanation</h3>
                  <p>{currentTopic.lesson.detailed_explanation}</p>
                </div>

                {/* Highlighted Keywords */}
                <div>
                  <h3 className="font-hand text-xl text-purple-300 mb-2">Important Keywords</h3>
                  <div className="flex flex-wrap gap-2">
                    {currentTopic.lesson.important_concepts.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1 font-mono text-xs font-bold text-amber-200"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-hand text-xl text-emerald-300 mb-1.5">Syntax</h3>
                  <pre className="rounded-xl border border-slate-700 bg-[#040711] p-4 font-mono text-xs sm:text-sm text-cyan-200 overflow-x-auto">
                    <code>{currentTopic.lesson.syntax}</code>
                  </pre>
                </div>

                {currentTopic.lesson.practical_examples.map((ex) => (
                  <div key={ex.title} className="rounded-xl border border-slate-700 bg-slate-900/80 p-4 space-y-2">
                    <h4 className="font-hand text-lg text-emerald-300">{ex.title}</h4>
                    <pre className="rounded-lg bg-[#03060f] p-3 font-mono text-xs text-emerald-300 overflow-x-auto">
                      <code>{ex.code}</code>
                    </pre>
                    <p className="font-mono text-xs text-amber-200">Output: {ex.output}</p>
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-800">
                <button
                  onClick={() => handleCompleteLearn(currentTopic.id)}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 font-display text-xs font-black uppercase text-white hover:brightness-110 cursor-pointer"
                >
                  {lp.step_learn_done ? 'Go to Step 2: Understand' : 'Mark Learned (+25 XP) & Continue'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2 – UNDERSTAND (Step-by-Step, Visuals, Mistakes, Tips, Summary, What Did I Learn, Test Your Understanding) */}
          {activeStep === 2 && (
            <div className="glow-card rounded-2xl p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <p className="font-display text-xs font-bold uppercase text-purple-300">
                    Step 2 — Understand {currentTopic.name}
                  </p>
                  <h2 className="font-hand text-3xl text-white">3D Real-World Story &amp; Step-by-Step Video</h2>
                </div>
                <span className="rounded-xl border border-purple-400/40 bg-purple-500/15 px-3.5 py-2 text-xs font-bold uppercase text-purple-200">
                  Unified 3D Video • KN / TE / HI / EN
                </span>
              </div>

              <AnimatedExplanationPlayer
                topic={currentTopic}
                watched={
                  data.progress.animationsWatched.includes(currentTopic.id) &&
                  data.progress.videosCompleted.includes(currentTopic.id)
                }
                onMarkWatched={async () => {
                  await Promise.all([
                    apiFetch(`/api/learning/complete-video/${currentTopic.id}`, { method: 'POST' }),
                    apiFetch(`/api/learning/complete-animation/${currentTopic.id}`, { method: 'POST' }),
                  ]);
                  void loadLevel(false);
                }}
                onPrevLesson={
                  selectedTopicIdx > 0
                    ? () => selectLesson(selectedTopicIdx - 1)
                    : undefined
                }
                onNextLesson={
                  selectedTopicIdx + 1 < data.topics.length
                    ? () => selectLesson(selectedTopicIdx + 1)
                    : undefined
                }
              />

              <div className="grid gap-4 md:grid-cols-3 text-xs">
                <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 space-y-2">
                  <h3 className="font-hand text-lg text-amber-300">Real-World Examples</h3>
                  <ul className="list-disc pl-4 space-y-1 text-slate-200">
                    {currentTopic.lesson.real_world_examples.map((rw) => (
                      <li key={rw}>{rw}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-4 space-y-2">
                  <h3 className="font-hand text-lg text-rose-300">Common Mistakes</h3>
                  <ul className="list-disc pl-4 space-y-1 text-slate-200">
                    {currentTopic.lesson.common_mistakes.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4 space-y-2">
                  <h3 className="font-hand text-lg text-emerald-300">Important Tips</h3>
                  <ul className="list-disc pl-4 space-y-1 text-slate-200">
                    {currentTopic.lesson.important_points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* What Did I Learn? + Test Your Understanding */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4 space-y-1.5">
                  <h3 className="font-hand text-xl text-cyan-300 flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4" /> What Did I Learn?
                  </h3>
                  <p className="text-sm text-slate-200">{currentTopic.lesson.summary}</p>
                </div>

                <div className="rounded-xl border border-purple-500/30 bg-purple-500/10 p-4 space-y-2">
                  <h3 className="font-hand text-xl text-purple-300 flex items-center gap-1.5">
                    <HelpCircle className="h-4 w-4" /> Test Your Understanding
                  </h3>
                  <p className="text-xs font-bold text-white">
                    {currentTopic.lesson.interview_questions[0]?.q || `Explain ${currentTopic.name} in your own words.`}
                  </p>
                  {quickCheckAnswer ? (
                    <p className="text-xs text-emerald-300">{quickCheckAnswer}</p>
                  ) : (
                    <button
                      onClick={() =>
                        setQuickCheckAnswer(
                          currentTopic.lesson.interview_questions[0]?.a || currentTopic.lesson.definition
                        )
                      }
                      className="rounded-lg border border-purple-400/50 bg-purple-500/20 px-3 py-1.5 text-xs font-bold text-purple-200 cursor-pointer"
                    >
                      Reveal Answer Check
                    </button>
                  )}
                </div>
              </div>

              <div className="flex justify-between pt-2 border-t border-slate-800">
                <button
                  onClick={() => setActiveStep(1)}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-xs font-bold uppercase text-slate-300 cursor-pointer"
                >
                  ← Back to Notes
                </button>
                <button
                  onClick={() => handleCompleteUnderstand(currentTopic.id)}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 px-6 py-3 font-display text-xs font-black uppercase text-white cursor-pointer"
                >
                  Step 3: Play Unique Game →
                </button>
              </div>
            </div>
          )}

          {/* STEP 3 – PLAY THE UNIQUE GAME (1-to-1 per Lesson) */}
          {activeStep === 3 && currentTopic.game && (
            <div className="glow-card rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="max-w-2xl mx-auto text-center space-y-4">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-orange-400/50 bg-orange-500/15 text-orange-300">
                  <Gamepad2 className="h-8 w-8" />
                </div>
                <p className="font-display text-xs font-bold uppercase tracking-widest text-orange-300">
                  Step 3 — Unique Lesson Game (#{currentTopic.game.game_number})
                </p>
                <h2 className="font-display text-3xl font-black text-white">{currentTopic.game.title}</h2>
                <p className="text-sm text-slate-300 leading-relaxed">{currentTopic.game.instructions}</p>

                <div className="flex flex-wrap justify-center gap-3 text-xs font-bold">
                  <span className="rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-3 py-1.5 text-cyan-200">
                    +{currentTopic.game.xp_reward} XP
                  </span>
                  <span className="rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-1.5 text-amber-200">
                    +{currentTopic.game.coin_reward} Coins
                  </span>
                  <span className="rounded-lg border border-purple-400/40 bg-purple-500/10 px-3 py-1.5 text-purple-200">
                    Best Score: {lp.game_best_score}%
                  </span>
                </div>

                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => setActiveGameId(currentTopic.game!.id)}
                    className="animate-neon-pulse flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 via-rose-500 to-purple-600 px-8 py-4 font-display text-sm font-black uppercase text-white cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    {lp.step_game_done ? 'Replay Unique Game' : 'Play Unique Game Now'}
                  </button>
                </div>
              </div>

              <div className="flex justify-between pt-4 border-t border-slate-800">
                <button
                  onClick={() => setActiveStep(2)}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-xs font-bold uppercase text-slate-300 cursor-pointer"
                >
                  ← Back to Understand
                </button>
                <button
                  onClick={() => setActiveStep(4)}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-6 py-3 font-display text-xs font-black uppercase text-slate-950 cursor-pointer"
                >
                  {isAptitude ? 'Step 4: Practice & Shortcuts →' : 'Step 4: Coding Challenge →'}
                </button>
              </div>
            </div>
          )}

          {/* STEP 4 – CODING CHALLENGE */}
          {activeStep === 4 && currentTopic.codingProblem && (
            <div className="space-y-4">
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-5 glow-card rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-bold uppercase text-emerald-300">
                      Step 4 — Coding Challenge
                    </span>
                    <span className="rounded bg-emerald-500/15 border border-emerald-400/40 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                      +{currentTopic.codingProblem.xp_reward} XP
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-black text-white">{currentTopic.codingProblem.title}</h2>
                  <p className="text-sm text-slate-200">{currentTopic.codingProblem.description}</p>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    <div className="rounded-lg border border-slate-800 bg-[#040711] p-3">
                      <strong className="text-slate-400 block mb-1">Sample Input</strong>
                      <pre className="text-slate-200 whitespace-pre-wrap">{currentTopic.codingProblem.sample_input}</pre>
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-[#040711] p-3">
                      <strong className="text-slate-400 block mb-1">Sample Output</strong>
                      <pre className="text-emerald-300 whitespace-pre-wrap">{currentTopic.codingProblem.sample_output}</pre>
                    </div>
                  </div>

                  {data.world.slug === 'sql' && sqlTables.length > 0 && (
                    <div className="rounded-xl border border-orange-400/30 bg-orange-500/10 p-3 space-y-1 text-[11px] font-mono">
                      <p className="font-display text-xs font-bold text-orange-300 flex items-center gap-1">
                        <Database className="h-3.5 w-3.5" /> Practice Tables
                      </p>
                      {sqlTables.map((tb) => (
                        <div key={tb.table} className="text-slate-300">
                          <strong className="text-white">{tb.table}</strong>: {tb.columns.join(', ')}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-4 text-xs font-bold">
                    <button onClick={() => setShowHints(!showHints)} className="text-amber-300 hover:underline cursor-pointer">
                      {showHints ? 'Hide Hints' : 'Show Hints'}
                    </button>
                    <button onClick={() => setShowSolution(!showSolution)} className="text-purple-300 hover:underline cursor-pointer">
                      {showSolution ? 'Hide Solution' : 'Solution Explanation'}
                    </button>
                  </div>

                  {showHints && currentTopic.codingProblem.hints && (
                    <ul className="list-disc pl-5 text-xs text-amber-200 space-y-1">
                      {currentTopic.codingProblem.hints.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  )}

                  {showSolution && (
                    <div className="rounded-xl border border-purple-500/30 bg-purple-500/10 p-3 text-xs space-y-2">
                      <p className="text-slate-200">{currentTopic.codingProblem.solution_explanation}</p>
                      <pre className="rounded bg-[#040711] p-2.5 font-mono text-emerald-300 overflow-x-auto">
                        <code>{currentTopic.codingProblem.solution_code}</code>
                      </pre>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-7 glow-card rounded-2xl p-5 space-y-4">
                  <textarea
                    rows={10}
                    value={codeMap[currentTopic.codingProblem.id] ?? currentTopic.codingProblem.starter_code}
                    onChange={(e) =>
                      setCodeMap({ ...codeMap, [currentTopic.codingProblem!.id]: e.target.value })
                    }
                    spellCheck={false}
                    className="w-full rounded-xl border border-slate-700 bg-[#03060f] p-4 font-mono text-sm text-emerald-300 focus:border-cyan-400 focus:outline-none"
                  />

                  {data.world.slug !== 'sql' && (
                    <input
                      type="text"
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                      placeholder={`Custom input (default: ${currentTopic.codingProblem.sample_input.replace(/\n/g, ' ')})`}
                      className="w-full rounded-lg border border-slate-800 bg-[#050814] px-3 py-2 font-mono text-xs text-slate-200"
                    />
                  )}

                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => handleRunCode(currentTopic.codingProblem!.id, currentTopic.codingProblem!.sample_input)}
                      disabled={runningCode}
                      className="flex items-center gap-2 rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-5 py-2.5 font-display text-xs font-black uppercase text-cyan-200 cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" /> Run Code
                    </button>
                    <button
                      onClick={() => handleSubmitCode(currentTopic.codingProblem!.id)}
                      disabled={runningCode}
                      className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-2.5 font-display text-xs font-black uppercase text-slate-950 cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" /> Submit Code
                    </button>
                  </div>

                  {runOutput && (
                    <div className="rounded-xl border border-slate-800 bg-[#040711] p-3.5 text-xs font-mono space-y-1">
                      <p className={runOutput.success ? 'text-emerald-400' : 'text-rose-400'}>
                        {runOutput.success ? `Output (${runOutput.executionMs}ms):` : `Error: ${runOutput.error}`}
                      </p>
                      <pre className="text-slate-200 whitespace-pre-wrap">{runOutput.stdout || '(empty)'}</pre>
                    </div>
                  )}

                  {submitResult && (
                    <div
                      className={`rounded-xl border p-4 text-xs space-y-2 ${
                        submitResult.allPassed
                          ? 'border-emerald-400/50 bg-emerald-500/10'
                          : 'border-rose-400/50 bg-rose-500/10'
                      }`}
                    >
                      <p className="font-display font-bold text-white">
                        {submitResult.allPassed
                          ? `All ${submitResult.totalCount} Test Cases Passed! (+${submitResult.xpEarned} XP)`
                          : `${submitResult.passedCount}/${submitResult.totalCount} Test Cases Passed`}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <button
                  onClick={() => setActiveStep(3)}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-xs font-bold uppercase text-slate-300 cursor-pointer"
                >
                  ← Back to Game
                </button>
                <button
                  onClick={() => {
                    setActiveStep(5);
                    setLessonAssessOpen(true);
                  }}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-500 to-orange-500 px-6 py-3 font-display text-xs font-black uppercase text-white cursor-pointer"
                >
                  Step 5: Take Lesson Assessment →
                </button>
              </div>
            </div>
          )}

          {/* STEP 4 (APTITUDE CODING-FREE PRACTICE & SHORTCUT DRILL) */}
          {activeStep === 4 && !currentTopic.codingProblem && (
            <div className="glow-card rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <p className="font-display text-xs font-bold uppercase text-pink-300">
                    Step 4 — Aptitude Formula &amp; Shortcut Practice
                  </p>
                  <h2 className="font-display text-2xl font-black text-white">{currentTopic.name}</h2>
                </div>
                <Link
                  to="/aptitude-arena"
                  className="rounded-xl border border-pink-400/50 bg-pink-500/15 px-4 py-2 font-display text-xs font-bold uppercase text-pink-200 hover:bg-pink-500/25"
                >
                  Open Placement Mock &amp; Practice Hub →
                </Link>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4 space-y-2">
                  <p className="font-display text-xs font-bold uppercase text-cyan-300">Key Formulas &amp; Shortcuts</p>
                  <pre className="whitespace-pre-wrap font-mono text-xs text-slate-200">{currentTopic.lesson.syntax}</pre>
                </div>
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-2">
                  <p className="font-display text-xs font-bold uppercase text-emerald-300">Solved Example</p>
                  <p className="text-xs font-bold text-white">{currentTopic.lesson.practical_examples[0]?.title}</p>
                  <pre className="whitespace-pre-wrap font-mono text-xs text-slate-200">{currentTopic.lesson.practical_examples[0]?.code}</pre>
                  <p className="text-xs font-bold text-emerald-300">Answer: {currentTopic.lesson.practical_examples[0]?.output}</p>
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <button
                  onClick={() => setActiveStep(3)}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-xs font-bold uppercase text-slate-300 cursor-pointer"
                >
                  ← Back to Game
                </button>
                <button
                  onClick={() => {
                    setActiveStep(5);
                    setLessonAssessOpen(true);
                  }}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 px-6 py-3 font-display text-xs font-black uppercase text-white cursor-pointer"
                >
                  Step 5: Take Lesson Assessment →
                </button>
              </div>
            </div>
          )}

          {/* STEP 5 & 6 – LESSON ASSESSMENT & COMPLETION */}
          {(activeStep === 5 || activeStep === 6) && (
            <div className="glow-card rounded-2xl p-8 text-center space-y-5">
              <Award className={`mx-auto h-14 w-14 ${lp.is_completed ? 'text-emerald-400' : 'text-cyan-400'}`} />
              <h2 className="font-display text-2xl font-black text-white">
                {lp.is_completed
                  ? `Lesson "${currentTopic.name}" Completed!`
                  : `Ready for "${currentTopic.name}" Lesson Assessment`}
              </h2>
              <p className="text-sm text-slate-300 max-w-xl mx-auto">
                {lp.is_completed
                  ? `Great job! Your best game score is ${lp.game_best_score}% and your assessment score is ${lp.assessment_best_score}%.`
                  : 'Score 70% or higher on the randomized 6-question lesson assessment to complete this lesson and unlock the next topic.'}
              </p>

              <div className="flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => setLessonAssessOpen(true)}
                  className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 font-display text-xs font-black uppercase text-white cursor-pointer"
                >
                  {lp.is_completed ? 'Retake Lesson Assessment' : 'Open Lesson Assessment Popup'}
                </button>

                {lp.is_completed && selectedTopicIdx < data.topics.length - 1 && (
                  <button
                    onClick={() => selectLesson(selectedTopicIdx + 1)}
                    className="animate-neon-pulse flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-3 font-display text-xs font-black uppercase text-slate-950 cursor-pointer"
                  >
                    Next Lesson →
                  </button>
                )}

                <button
                  onClick={() =>
                    setFeedbackCtx({
                      open: true,
                      targetType: 'lesson',
                      targetId: currentTopic.id,
                      topicId: currentTopic.id,
                      titleLabel: `Lesson Complete: ${currentTopic.name}`,
                    })
                  }
                  className="rounded-xl border border-purple-400/50 bg-purple-500/15 px-5 py-3 text-xs font-bold uppercase text-purple-200 cursor-pointer"
                >
                  Optional Honest Feedback
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Unique Lesson Game Modal */}
      <GamePlayerModal
        gameId={activeGameId}
        onClose={() => setActiveGameId(null)}
        onCompleted={() => {
          loadLevel(false);
          refreshUser();
        }}
      />

      {/* Per-Lesson Assessment Popup */}
      <LessonAssessmentModal
        open={lessonAssessOpen}
        topicId={currentTopic.id}
        topicName={currentTopic.name}
        onClose={() => setLessonAssessOpen(false)}
        onPassedAndNext={async (unlockedNextId) => {
          setLessonAssessOpen(false);
          await Promise.all([loadLevel(false), refreshUser()]);
          if (unlockedNextId) {
            const nextIdx = data.topics.findIndex((t) => t.id === unlockedNextId);
            if (nextIdx >= 0) {
              setSelectedTopicIdx(nextIdx);
              setActiveStep(1);
              return;
            }
          }
          setActiveStep(6);
        }}
      />

      {/* Honest Feedback Modal */}
      <HonestFeedbackModal
        open={feedbackCtx.open}
        targetType={feedbackCtx.targetType}
        targetId={feedbackCtx.targetId}
        topicId={feedbackCtx.topicId}
        titleLabel={feedbackCtx.titleLabel}
        onClose={() => setFeedbackCtx({ ...feedbackCtx, open: false })}
      />
    </div>
  );
};
