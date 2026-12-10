import React, { useState } from 'react';
import { Star, X, MessageSquareHeart, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../api/client';

interface HonestFeedbackModalProps {
  open: boolean;
  targetType: 'lesson' | 'game' | 'assessment' | 'video';
  targetId?: number;
  topicId?: number;
  titleLabel: string;
  onClose: () => void;
}

export const HonestFeedbackModal: React.FC<HonestFeedbackModalProps> = ({
  open,
  targetType,
  targetId,
  topicId,
  titleLabel,
  onClose,
}) => {
  const [rating, setRating] = useState(0);
  const [reaction, setReaction] = useState<'happy' | 'neutral' | 'unhappy'>('happy');
  const [understood, setUnderstood] = useState(true);
  const [easyToUnderstand, setEasyToUnderstand] = useState(true);
  const [videoHelpful, setVideoHelpful] = useState(true);
  const [animatedUseful, setAnimatedUseful] = useState(true);
  const [gameInteresting, setGameInteresting] = useState(true);
  const [difficultyFaced, setDifficultyFaced] = useState('');
  const [suggestions, setSuggestions] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1) {
      setError('Please select a 1–5 star rating.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch('/api/feedback', {
        method: 'POST',
        body: JSON.stringify({
          targetType,
          targetId,
          topicId,
          rating,
          reaction,
          understood,
          easyToUnderstand,
          videoHelpful,
          animatedUseful,
          gameInteresting,
          difficultyFaced,
          suggestions,
          isAnonymous,
        }),
      });
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        onClose();
      }, 1400);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="relative w-full max-w-xl rounded-2xl border border-cyan-400/40 bg-[#080d1e] p-6 shadow-[0_0_50px_rgba(6,182,212,0.25)] max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {submitted ? (
          <div className="py-12 text-center space-y-3">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <h3 className="font-display text-xl font-black text-white">Thank You for Your Honest Feedback!</h3>
            <p className="text-sm text-slate-300">Your input directly helps us improve Code2Learn.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2.5">
              <MessageSquareHeart className="h-6 w-6 text-cyan-400" />
              <div>
                <p className="font-display text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Honest Feedback (Optional)
                </p>
                <h2 className="font-display text-lg font-black text-white">{titleLabel}</h2>
              </div>
            </div>

            {error && <p className="text-xs font-bold text-rose-400">{error}</p>}

            {/* Star Rating + Emoji Reaction */}
            <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-2">1–5 Star Rating</label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      className="p-1 cursor-pointer transition hover:scale-110"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          n <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-2">Your Reaction</label>
                <div className="flex gap-2">
                  {[
                    { key: 'happy', emoji: '😊', label: 'Happy' },
                    { key: 'neutral', emoji: '😐', label: 'Neutral' },
                    { key: 'unhappy', emoji: '😕', label: 'Unhappy' },
                  ].map((r) => (
                    <button
                      key={r.key}
                      type="button"
                      onClick={() => setReaction(r.key as typeof reaction)}
                      className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                        reaction === r.key
                          ? 'border-cyan-400 bg-cyan-500/20 text-white'
                          : 'border-slate-700 bg-slate-950 text-slate-400'
                      }`}
                    >
                      <span>{r.emoji}</span> {r.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 5 Yes/No Questions */}
            <div className="space-y-2 text-xs">
              {[
                { label: '1. Did you understand this topic?', val: understood, set: setUnderstood },
                { label: '2. Was the explanation easy to understand?', val: easyToUnderstand, set: setEasyToUnderstand },
                { label: '3. Was the video helpful?', val: videoHelpful, set: setVideoHelpful },
                { label: '4. Was the animated explanation useful?', val: animatedUseful, set: setAnimatedUseful },
                { label: '5. Was the game interesting?', val: gameInteresting, set: setGameInteresting },
              ].map((q) => (
                <div
                  key={q.label}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2"
                >
                  <span className="text-slate-200 font-semibold">{q.label}</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => q.set(true)}
                      className={`rounded px-2.5 py-1 font-bold cursor-pointer ${
                        q.val ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/50' : 'text-slate-400'
                      }`}
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => q.set(false)}
                      className={`rounded px-2.5 py-1 font-bold cursor-pointer ${
                        !q.val ? 'bg-rose-500/25 text-rose-200 border border-rose-400/50' : 'text-slate-400'
                      }`}
                    >
                      No
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                6. What difficulty did you face?
              </label>
              <input
                type="text"
                value={difficultyFaced}
                onChange={(e) => setDifficultyFaced(e.target.value)}
                placeholder="Be completely honest—e.g. 'Loop syntax was tricky' or 'None'"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                7. What improvements would you suggest?
              </label>
              <textarea
                rows={2}
                value={suggestions}
                onChange={(e) => setSuggestions(e.target.value)}
                placeholder="Share your honest suggestions..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="rounded border-slate-600"
              />
              Submit feedback anonymously
            </label>

            <div className="flex gap-3 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 py-3 font-display text-xs font-black uppercase tracking-wider text-white cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit Feedback'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-xs font-bold text-slate-300 cursor-pointer"
              >
                Skip
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
