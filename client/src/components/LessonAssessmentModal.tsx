import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, XCircle, Award, RotateCcw, ArrowRight, ClipboardCheck } from 'lucide-react';
import { apiFetch } from '../api/client';

interface LessonQ {
  id: number;
  question_type: string;
  prompt: string;
  code_snippet: string;
  options: string[];
}

interface LessonAssessResult {
  correctCount: number;
  total: number;
  scorePct: number;
  passed: boolean;
  xpEarned: number;
  coinsEarned: number;
  unlockedNextTopicId: number | null;
  breakdown: Array<{
    questionId: number;
    questionType: string;
    prompt: string;
    selectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    explanation: string;
  }>;
}

interface LessonAssessmentModalProps {
  open: boolean;
  topicId: number | null;
  topicName: string;
  onClose: () => void;
  onPassedAndNext: (unlockedNextTopicId: number | null) => void;
}

export const LessonAssessmentModal: React.FC<LessonAssessmentModalProps> = ({
  open,
  topicId,
  topicName,
  onClose,
  onPassedAndNext,
}) => {
  const [questions, setQuestions] = useState<LessonQ[]>([]);
  const [loading, setLoading] = useState(false);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<LessonAssessResult | null>(null);

  const loadQuestions = () => {
    if (!topicId) return;
    setLoading(true);
    setIdx(0);
    setAnswers({});
    setResult(null);
    apiFetch<{ questions: LessonQ[] }>(`/api/assessments/lesson/${topicId}`)
      .then((res) => setQuestions(res.questions))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (open && topicId) {
      loadQuestions();
    }
  }, [open, topicId]);

  if (!open || !topicId) return null;

  const currentQ = questions[idx];

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await apiFetch<LessonAssessResult>(`/api/assessments/lesson/${topicId}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      });
      setResult(res);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="relative w-full max-w-2xl rounded-2xl border border-cyan-400/40 bg-[#080d1e] overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.28)] max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="h-5 w-5 text-cyan-400" />
            <div>
              <p className="font-display text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                Step 5 — Lesson Assessment (70% to Pass)
              </p>
              <h2 className="font-display text-base font-black text-white">{topicName}</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-950 p-1.5 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {loading ? (
            <div className="py-12 text-center font-display text-cyan-300">Randomizing Lesson Questions...</div>
          ) : result ? (
            <div className="space-y-5">
              <div
                className={`rounded-2xl border p-6 text-center space-y-2 ${
                  result.passed ? 'border-emerald-400/50 bg-emerald-500/10' : 'border-rose-400/50 bg-rose-500/10'
                }`}
              >
                <Award className={`mx-auto h-12 w-12 ${result.passed ? 'text-emerald-300' : 'text-rose-300'}`} />
                <h3 className="font-display text-2xl font-black text-white">
                  {result.scorePct}% ({result.correctCount}/{result.total})
                </h3>
                <p className="text-sm font-semibold text-slate-200">
                  {result.passed
                    ? 'Lesson Completed! Next Lesson Unlocked.'
                    : 'Score below 70%. Review explanations below and retry!'}
                </p>
                {result.xpEarned > 0 && (
                  <p className="font-display text-xs font-bold text-cyan-300">
                    +{result.xpEarned} XP • +{result.coinsEarned} Coins Earned!
                  </p>
                )}
              </div>

              <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                {result.breakdown.map((b, i) => (
                  <div
                    key={b.questionId}
                    className={`rounded-xl border p-3.5 text-xs space-y-1 ${
                      b.isCorrect ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-rose-500/30 bg-rose-500/5'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-white">
                      {b.isCorrect ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                      )}
                      <span>
                        Q{i + 1} ({b.questionType.toUpperCase()}): {b.prompt}
                      </span>
                    </div>
                    {!b.isCorrect && (
                      <p className="text-rose-300">
                        Your Answer: {b.selectedAnswer || '(None)'} • Correct: <strong>{b.correctAnswer}</strong>
                      </p>
                    )}
                    <p className="text-slate-300">{b.explanation}</p>
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                {result.passed ? (
                  <button
                    onClick={() => onPassedAndNext(result.unlockedNextTopicId)}
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 py-3 font-display text-xs font-black uppercase text-slate-950 cursor-pointer"
                  >
                    {result.unlockedNextTopicId ? 'Continue to Next Lesson' : 'Finish Level Lessons'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    onClick={loadQuestions}
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 py-3 font-display text-xs font-black uppercase text-white cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" /> Retry Assessment
                  </button>
                )}
              </div>
            </div>
          ) : currentQ ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="font-display text-cyan-300 uppercase">
                  Question {idx + 1} / {questions.length}
                </span>
                <span className="rounded bg-purple-500/20 border border-purple-400/40 px-2.5 py-0.5 uppercase text-purple-200">
                  {currentQ.question_type}
                </span>
              </div>

              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all"
                  style={{ width: `${Math.round(((idx + 1) / questions.length) * 100)}%` }}
                />
              </div>

              <h3 className="text-base sm:text-lg font-bold text-white">{currentQ.prompt}</h3>

              {currentQ.code_snippet && (
                <pre className="rounded-xl border border-slate-800 bg-[#040711] p-4 font-mono text-xs text-emerald-300 overflow-x-auto">
                  <code>{currentQ.code_snippet}</code>
                </pre>
              )}

              <div className="space-y-2.5">
                {currentQ.options.map((opt, oi) => {
                  const selected = answers[String(currentQ.id)] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers({ ...answers, [String(currentQ.id)]: opt })}
                      className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm cursor-pointer transition ${
                        selected
                          ? 'border-cyan-400 bg-cyan-500/20 text-white'
                          : 'border-slate-800 bg-slate-900/80 text-slate-200 hover:border-slate-600'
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

              <div className="flex justify-between pt-2">
                <button
                  disabled={idx === 0}
                  onClick={() => setIdx((i) => i - 1)}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold uppercase text-slate-300 disabled:opacity-40 cursor-pointer"
                >
                  ← Previous
                </button>
                {idx < questions.length - 1 ? (
                  <button
                    disabled={!answers[String(currentQ.id)]}
                    onClick={() => setIdx((i) => i + 1)}
                    className="rounded-xl bg-cyan-500 px-5 py-2.5 font-display text-xs font-black uppercase text-slate-950 disabled:opacity-40 cursor-pointer"
                  >
                    Next →
                  </button>
                ) : (
                  <button
                    disabled={submitting || !answers[String(currentQ.id)]}
                    onClick={handleSubmit}
                    className="rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-2.5 font-display text-xs font-black uppercase text-slate-950 disabled:opacity-40 cursor-pointer"
                  >
                    {submitting ? 'Evaluating...' : 'Submit Assessment'}
                  </button>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
