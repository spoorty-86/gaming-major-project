import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Brain,
  Clock,
  CheckCircle2,
  XCircle,
  Target,
  TrendingUp,
  Briefcase,
  Play,
  RotateCcw,
  Award,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

interface AptitudeProgress {
  completedTopics: number;
  totalTopics: number;
  questionsAttempted: number;
  correctAnswers: number;
  incorrectAnswers: number;
  accuracyPct: number;
  avgTimePerQuestionSec: number;
  mockTests: Array<{
    id: number;
    mode: string;
    company_tag: string | null;
    total_questions: number;
    correct_count: number;
    accuracy_pct: number;
    time_taken_sec: number;
    created_at: string;
  }>;
  strongTopics: Array<{ slug: string; topicName: string; accuracyPct: number; total: number }>;
  weakTopics: Array<{ slug: string; topicName: string; accuracyPct: number; total: number }>;
  topicsCatalog: Array<{ slug: string; name: string; section: string; level: string }>;
}

interface AptitudeQ {
  id: string;
  topicSlug: string;
  topicName: string;
  section: string;
  difficulty: string;
  companyTag: string;
  question: string;
  options: string[];
}

interface SubmitResult {
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  accuracyPct: number;
  avgTimePerQuestionSec: number;
  xpAwarded: number;
  coinAwarded: number;
  results: Array<{
    questionId: string;
    topicName: string;
    question: string;
    correct: boolean;
    selectedOption: string;
    correctAnswer: string;
    solution: string;
    shortcut: string;
  }>;
}

const COMPANIES = ['Infosys', 'TCS', 'Wipro', 'Accenture', 'Cognizant', 'Capgemini'] as const;

export const AptitudeArenaPage: React.FC = () => {
  const { refreshUser } = useAuth();
  const [progress, setProgress] = useState<AptitudeProgress | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters & active quiz state
  const [mode, setMode] = useState<'practice' | 'mock' | 'company'>('practice');
  const [section, setSection] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [topicSlug, setTopicSlug] = useState('all');
  const [companyTag, setCompanyTag] = useState<string>('Infosys');
  const [questionCount, setQuestionCount] = useState(10);

  const [questions, setQuestions] = useState<AptitudeQ[]>([]);
  const [disclaimer, setDisclaimer] = useState('');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);

  const loadProgress = useCallback(async () => {
    try {
      const res = await apiFetch<AptitudeProgress>('/api/aptitude/progress');
      setProgress(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProgress();
  }, [loadProgress]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const startTest = async (overrideMode?: 'practice' | 'mock' | 'company', overrideCompany?: string) => {
    const activeMode = overrideMode || mode;
    const activeCompany = overrideCompany || (activeMode === 'company' ? companyTag : 'all');
    const count = activeMode === 'mock' ? 20 : activeMode === 'company' ? 15 : questionCount;

    const params = new URLSearchParams({
      section: activeMode === 'practice' ? section : 'all',
      difficulty: activeMode === 'practice' ? difficulty : 'all',
      topicSlug: activeMode === 'practice' ? topicSlug : 'all',
      company: activeCompany,
      count: String(count),
    });

    const res = await apiFetch<{ disclaimer: string; questions: AptitudeQ[] }>(
      `/api/aptitude/questions?${params.toString()}`
    );
    setMode(activeMode);
    if (overrideCompany) setCompanyTag(overrideCompany);
    setDisclaimer(res.disclaimer);
    setQuestions(res.questions);
    setCurrentIdx(0);
    setAnswers({});
    setElapsedSec(0);
    setResult(null);
    setRunning(true);
  };

  const handleSubmitTest = async () => {
    setRunning(false);
    const payload = {
      mode,
      section,
      difficulty,
      companyTag: mode === 'company' ? companyTag : null,
      timeTakenSec: Math.max(1, elapsedSec),
      answers: questions.map((q) => ({
        questionId: q.id,
        selectedOption: answers[q.id] || '',
      })),
    };
    const res = await apiFetch<SubmitResult>('/api/aptitude/submit', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setResult(res);
    await Promise.all([loadProgress(), refreshUser()]);
  };

  if (loading || !progress) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center font-display text-pink-300">
        Loading Aptitude &amp; Placement Arena...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      {/* Hero Banner */}
      <div className="glow-card relative overflow-hidden rounded-3xl p-6 sm:p-8 border-pink-400/40">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-pink-500/15 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-[0.25em] text-pink-300">
              <Brain className="h-4 w-4" /> World 4 • Placement &amp; Aptitude Hub
            </p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-black text-white">
              Aptitude Practice, Mock Tests &amp; Company Prep
            </h1>
            <p className="mt-1.5 text-sm text-slate-400 max-w-2xl">
              Master all 54 topics across Quantitative Aptitude, Logical Reasoning, Verbal Ability &amp; Data Interpretation with timed mocks and shortcuts.
            </p>
          </div>
          <Link
            to="/worlds/aptitude/levels/basic"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 px-5 py-3 font-display text-xs font-black uppercase text-white hover:brightness-110 transition"
          >
            <BookOpen className="h-4 w-4" /> Open 54 Aptitude Lessons
          </Link>
        </div>
      </div>

      {/* Aptitude Progress Dashboard */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Topics Completed', val: `${progress.completedTopics} / ${progress.totalTopics}`, icon: CheckCircle2, color: 'text-emerald-300' },
          { label: 'Questions Attempted', val: String(progress.questionsAttempted), icon: Target, color: 'text-cyan-300' },
          { label: 'Correct / Wrong', val: `${progress.correctAnswers} / ${progress.incorrectAnswers}`, icon: Sparkles, color: 'text-amber-300' },
          { label: 'Overall Accuracy', val: `${progress.accuracyPct}%`, icon: TrendingUp, color: 'text-pink-300' },
          { label: 'Avg Time / Q', val: `${progress.avgTimePerQuestionSec}s`, icon: Clock, color: 'text-purple-300' },
        ].map((st) => {
          const Icon = st.icon;
          return (
            <div key={st.label} className="glow-card rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-400">
                <span>{st.label}</span>
                <Icon className={`h-4 w-4 ${st.color}`} />
              </div>
              <p className={`mt-2 font-display text-2xl font-black ${st.color}`}>{st.val}</p>
            </div>
          );
        })}
      </div>

      {/* Strong vs Needs Improvement */}
      {(progress.strongTopics.length > 0 || progress.weakTopics.length > 0) && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="glow-card rounded-2xl p-5 space-y-3">
            <h2 className="font-display text-sm font-black uppercase text-emerald-300">Strong Topics (70%+)</h2>
            {progress.strongTopics.length === 0 ? (
              <p className="text-xs text-slate-400">Complete practice sets to identify your strongest topics.</p>
            ) : (
              <div className="space-y-2">
                {progress.strongTopics.map((t) => (
                  <div key={t.slug} className="space-y-1 text-xs">
                    <div className="flex justify-between font-semibold text-white">
                      <span>{t.topicName}</span>
                      <span className="text-emerald-300">{t.accuracyPct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-emerald-400" style={{ width: `${t.accuracyPct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glow-card rounded-2xl p-5 space-y-3">
            <h2 className="font-display text-sm font-black uppercase text-amber-300">Needs Improvement (&lt; 70%)</h2>
            {progress.weakTopics.length === 0 ? (
              <p className="text-xs text-slate-400">No weak topics flagged yet — keep practicing!</p>
            ) : (
              <div className="space-y-2">
                {progress.weakTopics.map((t) => (
                  <div key={t.slug} className="space-y-1 text-xs">
                    <div className="flex justify-between font-semibold text-white">
                      <span>{t.topicName}</span>
                      <span className="text-amber-300">{t.accuracyPct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-amber-400" style={{ width: `${Math.max(8, t.accuracyPct)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Active Test Runner OR Launcher */}
      {questions.length > 0 && !result ? (
        <div className="glow-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <span className="font-display text-xs font-bold uppercase text-pink-300">
                {mode === 'company' ? `${companyTag} Placement Practice` : mode === 'mock' ? 'Timed Placement Mock' : 'Topic Practice'}
              </span>
              <h2 className="font-display text-xl font-black text-white">
                Question {currentIdx + 1} of {questions.length}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 font-mono text-xs font-bold text-cyan-300">
                <Clock className="h-3.5 w-3.5" /> {elapsedSec}s
              </span>
              <button
                type="button"
                onClick={handleSubmitTest}
                className="rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2 font-display text-xs font-black uppercase text-slate-950 cursor-pointer"
              >
                Submit Test
              </button>
            </div>
          </div>

          {disclaimer && <p className="text-[11px] text-slate-400 italic">{disclaimer}</p>}

          {(() => {
            const q = questions[currentIdx];
            return (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                  <span className="rounded-full bg-pink-500/15 border border-pink-400/40 px-2.5 py-0.5 text-pink-300">
                    {q.topicName}
                  </span>
                  <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-slate-300 uppercase">
                    {q.difficulty}
                  </span>
                  <span className="rounded-full bg-amber-500/15 border border-amber-400/40 px-2.5 py-0.5 text-amber-300">
                    {q.companyTag} Pattern
                  </span>
                </div>

                <p className="text-base sm:text-lg font-bold text-white leading-relaxed">{q.question}</p>

                <div className="grid gap-3 sm:grid-cols-2">
                  {q.options.map((opt) => {
                    const selected = answers[q.id] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                        className={`rounded-xl border p-4 text-left text-sm font-semibold transition cursor-pointer ${
                          selected
                            ? 'border-pink-400 bg-pink-500/20 text-white'
                            : 'border-slate-800 bg-slate-900/75 text-slate-200 hover:border-slate-600'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-bold uppercase text-slate-300 disabled:opacity-40 cursor-pointer"
                  >
                    ← Previous
                  </button>
                  {currentIdx < questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                      className="rounded-xl bg-pink-500 px-5 py-2 font-display text-xs font-black uppercase text-white cursor-pointer"
                    >
                      Next →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmitTest}
                      className="rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-2 font-display text-xs font-black uppercase text-slate-950 cursor-pointer"
                    >
                      Finish &amp; View Solutions
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      ) : result ? (
        <div className="glow-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <p className="font-display text-xs font-bold uppercase text-emerald-300">Performance Analysis</p>
              <h2 className="font-display text-2xl font-black text-white flex items-center gap-2">
                <Award className="h-6 w-6 text-amber-400" />
                Score: {result.correctCount} / {result.totalQuestions} ({result.accuracyPct}%)
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Avg Time/Question: {result.avgTimePerQuestionSec}s • Earned +{result.xpAwarded} XP &amp; +{result.coinAwarded} Coins
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setQuestions([]);
                setResult(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-pink-500 px-4 py-2.5 font-display text-xs font-black uppercase text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Practice Again
            </button>
          </div>

          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {result.results.map((r, i) => (
              <div
                key={r.questionId + i}
                className={`rounded-xl border p-4 text-xs space-y-1.5 ${
                  r.correct ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-rose-500/40 bg-rose-500/10'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span className="text-white">Q{i + 1}. {r.question}</span>
                  {r.correct ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                  )}
                </div>
                <p className="text-slate-300">
                  Your Answer: <strong>{r.selectedOption || 'Skipped'}</strong> • Correct:{' '}
                  <strong className="text-emerald-300">{r.correctAnswer}</strong>
                </p>
                <p className="text-slate-300"><strong>Solution:</strong> {r.solution}</p>
                <p className="text-amber-300"><strong>Shortcut:</strong> {r.shortcut}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Custom Practice & Timed Mock */}
          <div className="lg:col-span-6 glow-card rounded-3xl p-6 space-y-5">
            <h2 className="font-display text-lg font-black text-white">Topic &amp; Timed Mock Practice</h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-semibold text-white"
              >
                <option value="all">All 4 Sections</option>
                <option value="quantitative">Quantitative Aptitude (20)</option>
                <option value="logical">Logical Reasoning (15)</option>
                <option value="verbal">Verbal Ability (12)</option>
                <option value="data_interpretation">Data Interpretation (7)</option>
              </select>

              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-semibold text-white"
              >
                <option value="all">All Difficulty Levels</option>
                <option value="basic">Level 1 – Basic</option>
                <option value="intermediate">Level 2 – Intermediate</option>
                <option value="advanced">Level 3 – Advanced</option>
              </select>

              <select
                value={topicSlug}
                onChange={(e) => setTopicSlug(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-semibold text-white sm:col-span-2"
              >
                <option value="all">Random / All 54 Topics</option>
                {progress.topicsCatalog.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.name} ({t.level})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => startTest('practice')}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 py-3 px-4 font-display text-xs font-black uppercase text-white cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" /> Start {questionCount}-Q Practice
              </button>
              <button
                type="button"
                onClick={() => startTest('mock')}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-400/50 bg-cyan-500/15 py-3 px-4 font-display text-xs font-black uppercase text-cyan-200 cursor-pointer"
              >
                <Clock className="h-4 w-4" /> 20-Q Full Placement Mock
              </button>
            </div>
          </div>

          {/* Company Placement Preparation */}
          <div className="lg:col-span-6 glow-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-black text-white flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-amber-400" /> Company Placement Prep
              </h2>
              <span className="text-[10px] font-bold uppercase text-amber-300">Practice Patterns</span>
            </div>
            <p className="text-xs text-slate-400">
              Practice tests inspired by campus recruitment assessment formats across top IT companies (original practice questions, not official exam papers).
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {COMPANIES.map((comp) => (
                <button
                  key={comp}
                  type="button"
                  onClick={() => startTest('company', comp)}
                  className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-3.5 text-left hover:border-amber-400 transition cursor-pointer"
                >
                  <div className="font-display text-sm font-black text-white">{comp}</div>
                  <div className="text-[11px] text-amber-300 font-semibold mt-0.5">15-Q Practice Test →</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
