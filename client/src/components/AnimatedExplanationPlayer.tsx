import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Sparkles, CheckCircle2, User } from 'lucide-react';
import type { TopicDetail } from '../types';

interface AnimatedExplanationPlayerProps {
  topic: TopicDetail;
  watched: boolean;
  onMarkWatched: () => void;
}

export const AnimatedExplanationPlayer: React.FC<AnimatedExplanationPlayerProps> = ({
  topic,
  watched,
  onMarkWatched,
}) => {
  const { animation } = topic;
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [voiceOn, setVoiceOn] = useState(false);

  useEffect(() => {
    setStepIdx(0);
    setPlaying(true);
    window.speechSynthesis?.cancel();
  }, [topic.id]);

  useEffect(() => {
    if (!playing) {
      window.speechSynthesis?.cancel();
      return;
    }

    const current = animation.steps[stepIdx];
    if (voiceOn && current && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(`${current.label}. ${current.caption}`);
      utt.rate = speed;
      window.speechSynthesis.speak(utt);
    }

    const timer = setTimeout(() => {
      if (stepIdx < animation.steps.length - 1) {
        setStepIdx((i) => i + 1);
      } else {
        setPlaying(false);
        onMarkWatched();
      }
    }, Math.round(4200 / speed));

    return () => clearTimeout(timer);
  }, [playing, stepIdx, speed, voiceOn, animation.steps, onMarkWatched]);

  const currentStep = animation.steps[stepIdx] || animation.steps[0];

  const renderVisualDiagram = () => {
    const scene = animation.scene_type;
    return (
      <div className="relative flex flex-col items-center justify-center rounded-xl border border-purple-500/30 bg-[#050817] p-6 min-h-[210px] overflow-hidden">
        {/* Animated Character Avatar */}
        <motion.div
          key={`char-${stepIdx}`}
          initial={{ x: -24, opacity: 0.6 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.45 / speed }}
          className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-1 text-xs font-bold text-cyan-200"
        >
          <User className="h-3.5 w-3.5 text-cyan-300" />
          {animation.character_name}
        </motion.div>

        <span className="absolute right-4 top-4 rounded-md border border-orange-400/40 bg-orange-500/15 px-2.5 py-0.5 font-display text-[10px] font-bold uppercase text-orange-200">
          {scene.replace('_', ' ')}
        </span>

        {/* Scene-Specific Animated Diagram */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${topic.id}-${stepIdx}`}
            initial={{ opacity: 0, scale: 0.88, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.38 / speed }}
            className="mt-6 flex flex-wrap items-center justify-center gap-4"
          >
            {scene === 'box_storage' || scene === 'key_locker' ? (
              <>
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ repeat: Infinity, duration: 2 / speed }}
                  className="rounded-xl border-2 border-cyan-400 bg-cyan-500/15 px-6 py-4 text-center shadow-[0_0_24px_rgba(34,211,238,0.25)]"
                >
                  <p className="font-mono text-[11px] uppercase text-cyan-300">Label / Key</p>
                  <p className="font-display text-lg font-black text-white">{topic.name.split(' ')[0]}</p>
                </motion.div>
                <span className="font-display text-2xl text-orange-400">→</span>
                <motion.div
                  initial={{ scale: 0.7 }}
                  animate={{ scale: 1 }}
                  className="rounded-xl border-2 border-emerald-400 bg-emerald-500/15 px-6 py-4 text-center shadow-[0_0_24px_rgba(16,185,129,0.25)]"
                >
                  <p className="font-mono text-[11px] uppercase text-emerald-300">Stored Value</p>
                  <p className="font-mono text-lg font-black text-white">{currentStep?.highlight || 'Value'}</p>
                </motion.div>
              </>
            ) : scene === 'flow_gate' || scene === 'shield_try' ? (
              <div className="flex items-center gap-4">
                <div className="rounded-xl border border-purple-400/60 bg-purple-500/15 px-4 py-3 text-xs font-mono text-purple-200">
                  Input Signal
                </div>
                <motion.div
                  animate={{ rotate: [0, 4, -4, 0] }}
                  transition={{ repeat: Infinity, duration: 1.8 / speed }}
                  className="rounded-2xl border-2 border-orange-400 bg-orange-500/20 px-5 py-4 font-display text-sm font-black text-orange-200"
                >
                  {currentStep?.label}
                </motion.div>
                <span className="font-display text-xl text-cyan-300">⇒</span>
                <div className="rounded-xl border border-emerald-400/60 bg-emerald-500/20 px-4 py-3 font-mono text-sm font-bold text-emerald-200">
                  {currentStep?.highlight || 'Safe Path'}
                </div>
              </div>
            ) : scene === 'loop_track' || scene === 'thread_lanes' || scene === 'pipe_stream' ? (
              <div className="flex flex-col items-center gap-3 w-full max-w-md">
                <div className="flex items-center gap-3 w-full">
                  <span className="rounded-lg bg-slate-800 px-3 py-1.5 font-mono text-xs text-cyan-300">IN</span>
                  <div className="relative h-4 flex-1 rounded-full bg-slate-800 overflow-hidden border border-cyan-500/40">
                    <motion.div
                      initial={{ x: '-100%' }}
                      animate={{ x: '100%' }}
                      transition={{ repeat: Infinity, duration: 1.6 / speed, ease: 'linear' }}
                      className="h-full w-1/2 bg-gradient-to-r from-cyan-400 via-purple-500 to-orange-400"
                    />
                  </div>
                  <span className="rounded-lg bg-emerald-500/20 border border-emerald-400/50 px-3 py-1.5 font-mono text-xs font-bold text-emerald-200">
                    {currentStep?.highlight || 'OUT'}
                  </span>
                </div>
                <p className="font-display text-xs font-bold uppercase tracking-wider text-purple-300">
                  {currentStep?.label}
                </p>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="rounded-xl border-2 border-purple-400 bg-purple-500/15 px-5 py-4 text-center">
                  <p className="text-[10px] uppercase text-purple-300 font-display">{currentStep?.label}</p>
                  <p className="font-mono text-base font-black text-white mt-1">
                    {currentStep?.highlight || topic.name}
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Highlighted Keywords */}
        <div className="mt-5 flex flex-wrap justify-center gap-1.5">
          {animation.keywords.map((kw) => (
            <span
              key={kw}
              className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[11px] text-cyan-200"
            >
              {kw}
            </span>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4 rounded-2xl border border-purple-500/45 bg-gradient-to-br from-[#0d0a21] to-[#060916] p-5 sm:p-6 shadow-[0_0_40px_rgba(168,85,247,0.2)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-purple-400" />
          <h3 className="font-display text-sm sm:text-base font-black uppercase tracking-wider text-purple-200">
            Option B: Animated Visual Explanation — {topic.name}
          </h3>
        </div>
        <span className="font-mono text-xs text-slate-400">
          Step {stepIdx + 1} / {animation.steps.length}
        </span>
      </div>

      {/* Visual Metaphor & Real-Life Analogy */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-1.5 text-sm">
        <p className="text-slate-200">
          <strong className="text-orange-300">Visual Story: </strong>
          {animation.visual_metaphor}
        </p>
        <p className="text-slate-300 text-xs">
          <strong className="text-cyan-300">Real-Life Example: </strong>
          {animation.real_life_example}
        </p>
      </div>

      {renderVisualDiagram()}

      {/* Current Step Caption & Code Execution Highlight */}
      {currentStep && (
        <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-4 space-y-2">
          <p className="font-display text-xs font-bold uppercase text-cyan-300">{currentStep.label}</p>
          <p className="text-sm text-slate-100">{currentStep.caption}</p>
          {currentStep.codeLine && (
            <pre className="rounded-lg bg-[#03050c] border border-slate-800 px-3.5 py-2 font-mono text-xs text-emerald-300">
              <code>{currentStep.codeLine}</code>
            </pre>
          )}
        </div>
      )}

      {/* Replay & Speed Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPlaying(!playing)}
            className="flex items-center gap-1.5 rounded-lg bg-purple-500 px-4 py-2 font-display text-xs font-black uppercase text-white hover:brightness-110 cursor-pointer"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            onClick={() => {
              setStepIdx(0);
              setPlaying(true);
            }}
            className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Replay
          </button>
          <button
            onClick={() => setVoiceOn(!voiceOn)}
            className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 hover:text-white cursor-pointer"
          >
            {voiceOn ? <Volume2 className="h-3.5 w-3.5 text-purple-300" /> : <VolumeX className="h-3.5 w-3.5 text-slate-500" />}
            Narration {voiceOn ? 'On' : 'Off'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Speed:</span>
          {[0.75, 1, 1.25, 1.5].map((sp) => (
            <button
              key={sp}
              onClick={() => setSpeed(sp)}
              className={`rounded px-2 py-1 text-xs font-bold cursor-pointer ${
                speed === sp ? 'bg-purple-500/30 text-purple-200 border border-purple-400/50' : 'text-slate-400'
              }`}
            >
              {sp}x
            </button>
          ))}

          <button
            onClick={onMarkWatched}
            className={`ml-2 flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold cursor-pointer ${
              watched
                ? 'border border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                : 'border border-cyan-400/40 bg-cyan-500/15 text-cyan-200'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {watched ? 'Watched' : 'Done (+20 XP)'}
          </button>
        </div>
      </div>
    </div>
  );
};
