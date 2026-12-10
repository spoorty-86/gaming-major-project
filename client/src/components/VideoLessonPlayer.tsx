import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, CheckCircle2, Film } from 'lucide-react';
import type { TopicDetail } from '../types';

interface VideoLessonPlayerProps {
  topic: TopicDetail;
  completed: boolean;
  onMarkComplete: () => void;
  onOpenAnimated: () => void;
}

export const VideoLessonPlayer: React.FC<VideoLessonPlayerProps> = ({
  topic,
  completed,
  onMarkComplete,
  onOpenAnimated,
}) => {
  const { video } = topic;
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [voiceOn, setVoiceOn] = useState(true);

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
    window.speechSynthesis?.cancel();
  }, [topic.id]);

  useEffect(() => {
    if (!playing) {
      window.speechSynthesis?.cancel();
      return;
    }

    const current = video.steps[stepIdx];
    if (voiceOn && current && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(`${current.title}. ${current.text}`);
      utt.rate = speed;
      window.speechSynthesis.speak(utt);
    }

    const timer = setTimeout(() => {
      if (stepIdx < video.steps.length - 1) {
        setStepIdx((i) => i + 1);
      } else {
        setPlaying(false);
        onMarkComplete();
      }
    }, Math.round(5500 / speed));

    return () => clearTimeout(timer);
  }, [playing, stepIdx, speed, voiceOn, video.steps, onMarkComplete]);

  const currentStep = video.steps[stepIdx] || video.steps[0];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-cyan-500/35 bg-[#050a18] overflow-hidden shadow-[0_0_40px_rgba(6,182,212,0.15)]">
        {/* Video Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/90 px-5 py-3">
          <div className="flex items-center gap-2.5">
            <Film className="h-4 w-4 text-cyan-400" />
            <span className="font-display text-xs font-bold uppercase tracking-wider text-cyan-300">
              Option A: Normal Video Lesson
            </span>
          </div>
          <span className="text-xs text-slate-400">
            Slide {stepIdx + 1} / {video.steps.length} • {Math.floor(video.duration_seconds / 60)}m{' '}
            {video.duration_seconds % 60}s
          </span>
        </div>

        {/* Custom Admin Uploaded Video or Interactive Slide Player */}
        {video.video_url ? (
          <div className="bg-black aspect-video flex items-center justify-center">
            <video src={video.video_url} controls className="h-full w-full" onEnded={onMarkComplete} />
          </div>
        ) : (
          <div className="p-6 sm:p-8 min-h-[270px] flex flex-col justify-between bg-gradient-to-br from-[#071024] via-[#050914] to-[#0b1128]">
            {currentStep && (
              <div className="space-y-4">
                <div className="inline-block rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-3 py-1 font-display text-xs font-bold text-cyan-300">
                  {currentStep.title}
                </div>
                <p className="text-base sm:text-lg text-slate-100 leading-relaxed">{currentStep.text}</p>

                {currentStep.code && (
                  <pre className="rounded-xl border border-slate-700 bg-[#03060f] p-4 font-mono text-sm text-emerald-300 overflow-x-auto">
                    <code>{currentStep.code}</code>
                  </pre>
                )}

                {currentStep.output && (
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 font-mono text-xs text-emerald-200">
                    Output: {currentStep.output}
                  </div>
                )}
              </div>
            )}

            {/* Step Dots */}
            <div className="flex gap-2 pt-6">
              {video.steps.map((s, idx) => (
                <button
                  key={s.title}
                  onClick={() => setStepIdx(idx)}
                  className={`h-2 flex-1 rounded-full transition cursor-pointer ${
                    idx === stepIdx ? 'bg-cyan-400' : idx < stepIdx ? 'bg-cyan-700' : 'bg-slate-800'
                  }`}
                  title={s.title}
                />
              ))}
            </div>
          </div>
        )}

        {/* Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-slate-950/90 px-5 py-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPlaying(!playing)}
              className="flex items-center gap-1.5 rounded-lg bg-cyan-500 px-4 py-2 font-display text-xs font-black uppercase text-slate-950 hover:brightness-110 cursor-pointer"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
              {playing ? 'Pause' : 'Play Video'}
            </button>
            <button
              onClick={() => {
                setStepIdx(0);
                setPlaying(true);
              }}
              className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:text-white cursor-pointer"
              title="Replay"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              onClick={() => setVoiceOn(!voiceOn)}
              className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
            >
              {voiceOn ? <Volume2 className="h-3.5 w-3.5 text-cyan-400" /> : <VolumeX className="h-3.5 w-3.5 text-rose-400" />}
              Voice {voiceOn ? 'On' : 'Muted'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Speed:</span>
            {[0.75, 1, 1.25, 1.5].map((sp) => (
              <button
                key={sp}
                onClick={() => setSpeed(sp)}
                className={`rounded px-2 py-1 text-xs font-bold cursor-pointer ${
                  speed === sp ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50' : 'text-slate-400 hover:text-white'
                }`}
              >
                {sp}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Action Bar: Complete + "Still Confused? Watch Animated Explanation" */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onMarkComplete}
          className={`flex items-center gap-2 rounded-xl px-5 py-3 font-display text-xs font-black uppercase tracking-wider transition cursor-pointer ${
            completed
              ? 'border border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
              : 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 hover:brightness-110'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          {completed ? 'Normal Video Completed' : 'Mark Video Completed (+20 XP)'}
        </button>

        <button
          onClick={onOpenAnimated}
          className="animate-neon-pulse rounded-xl border border-purple-400/60 bg-gradient-to-r from-purple-600/30 to-orange-500/25 px-5 py-3 font-display text-xs font-black uppercase tracking-wider text-purple-100 hover:brightness-110 transition cursor-pointer"
        >
          Still Confused? Watch Animated Explanation →
        </button>
      </div>
    </div>
  );
};
