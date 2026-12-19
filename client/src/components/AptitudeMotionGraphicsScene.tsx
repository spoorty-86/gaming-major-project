import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Sparkles, ArrowRight, Calculator, Brain } from 'lucide-react';
import type { TopicDetail } from '../types';
import type { SceneStep3D } from '../data/multilingual3DContent';

interface AptitudeMotionGraphicsSceneProps {
  topic: TopicDetail;
  stepIndex: number;
  activeStep: SceneStep3D;
  isPlaying: boolean;
}

const STAGE_BADGES = [
  'PROBLEM HOOK',
  'PATTERN',
  'STEP-BY-STEP',
  'WHY IT WORKS',
  'RULE',
  'EXAMPLE',
  'FINAL ANSWER',
  'SUMMARY & SHORTCUT',
];

export const AptitudeMotionGraphicsScene: React.FC<AptitudeMotionGraphicsSceneProps> = ({
  topic,
  stepIndex,
  activeStep,
}) => {
  const isNumberSystem = topic.slug === 'apt-number-system';
  const badge = STAGE_BADGES[stepIndex % STAGE_BADGES.length];
  const formulaLine = topic.lesson.syntax.split('\n').find((l) => l.trim() && !l.endsWith(':')) || topic.lesson.definition;
  const exampleTitle = topic.lesson.practical_examples[0]?.title || topic.name;
  const exampleCode = topic.lesson.practical_examples[0]?.code || '';
  const exampleOut = topic.lesson.practical_examples[0]?.output || 'Solved!';

  return (
    <div
      className="relative w-full h-[320px] sm:h-[380px] rounded-xl overflow-hidden border border-slate-700/80 flex flex-col items-center justify-center p-5 select-none"
      style={{
        background: 'radial-gradient(circle at 50% 35%, #112240 0%, #070d1a 70%, #04070f 100%)',
      }}
    >
      {/* Subtle animated ambient glow rings */}
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.18, 0.32, 0.18] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute w-72 h-72 rounded-full bg-cyan-500/20 blur-3xl"
      />

      {/* Top Reference-Style Category Pill */}
      <motion.div
        key={`badge-${stepIndex}`}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-4 px-3.5 py-1 rounded-full border border-cyan-400/50 bg-slate-900/90 text-[11px] font-display font-bold tracking-widest text-cyan-300 uppercase shadow"
      >
        {badge}
      </motion.div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`stage-${topic.slug}-${stepIndex}`}
          initial={{ opacity: 0, scale: 0.94, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 1.04, y: -10 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-lg flex flex-col items-center justify-center text-center space-y-4"
        >
          {/* SCENE 0: Hook (Reference style: Big Equation + Calculator vs 2-sec Brain Shortcut) */}
          {stepIndex === 0 && (
            <>
              <div className="text-2xl sm:text-4xl font-display font-black text-white tracking-wide">
                {isNumberSystem ? (
                  <>
                    4<sup className="text-amber-400">31</sup> + 4<sup className="text-amber-400">32</sup>
                  </>
                ) : (
                  <span className="text-amber-300">{exampleTitle}</span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3 w-full max-w-md pt-1">
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.25 }}
                  className="rounded-xl border border-rose-500/40 bg-slate-900/90 p-3 flex flex-col items-center gap-1"
                >
                  <Calculator className="w-6 h-6 text-rose-400" />
                  <span className="text-[11px] font-bold text-rose-300">Long Method</span>
                  <span className="text-xs font-mono text-slate-400">Too Slow / Overflow</span>
                </motion.div>
                <motion.div
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.45 }}
                  className="rounded-xl border border-amber-400/60 bg-amber-500/15 p-3 flex flex-col items-center gap-1"
                >
                  <Brain className="w-6 h-6 text-amber-400" />
                  <span className="text-[11px] font-bold text-amber-300">Placement Trick</span>
                  <span className="text-xs font-mono text-emerald-300 font-bold">2 Seconds ⚡</span>
                </motion.div>
              </div>
            </>
          )}

          {/* SCENE 1: Formula Reveal */}
          {stepIndex === 1 && (
            <div className="w-full space-y-3">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="rounded-2xl border-2 border-amber-400/60 bg-slate-900/95 px-5 py-4 shadow-xl"
              >
                <div className="text-[11px] uppercase tracking-wider text-amber-300 font-bold mb-1">
                  Core Formula
                </div>
                <div className="font-mono text-sm sm:text-base font-bold text-white">
                  {formulaLine}
                </div>
              </motion.div>
              <div className="flex justify-center gap-2 text-xs text-cyan-300 font-semibold">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>{topic.name}</span>
              </div>
            </div>
          )}

          {/* SCENE 2: Step-by-step Table with Glowing Vertical Highlight Box */}
          {stepIndex === 2 && (
            <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900/90 p-4 space-y-2 font-mono text-sm sm:text-base">
              {isNumberSystem ? (
                [
                  { expr: '4¹ =', prefix: '', digit: '4' },
                  { expr: '4² =', prefix: '1', digit: '6' },
                  { expr: '4³ =', prefix: '6', digit: '4' },
                  { expr: '4⁴ =', prefix: '25', digit: '6' },
                ].map((row, idx) => (
                  <motion.div
                    key={row.expr}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.22 }}
                    className="flex items-center justify-between px-4 py-1 rounded-lg bg-slate-950/70"
                  >
                    <span className="text-slate-200 font-bold">{row.expr}</span>
                    <span>
                      <span className="text-slate-400">{row.prefix}</span>
                      <span className="px-1.5 py-0.5 rounded border border-amber-400/70 bg-amber-500/20 text-amber-300 font-black">
                        {row.digit}
                      </span>
                    </span>
                  </motion.div>
                ))
              ) : (
                exampleCode
                  .split('\n')
                  .filter((l) => l.trim())
                  .slice(0, 4)
                  .map((line, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.22 }}
                      className="px-3 py-1.5 rounded-lg bg-slate-950/80 border-l-2 border-amber-400 text-left text-xs sm:text-sm text-amber-200"
                    >
                      {line}
                    </motion.div>
                  ))
              )}
            </div>
          )}

          {/* SCENE 3: Animated Cycle / Diagram with Connecting Arrows */}
          {stepIndex === 3 && (
            <div className="flex items-center justify-center gap-4 sm:gap-6">
              <motion.div
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 1.8, repeat: Infinity }}
                className="w-20 h-20 rounded-full border-2 border-amber-400 bg-amber-500/15 flex items-center justify-center font-display text-2xl font-black text-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.35)]"
              >
                {isNumberSystem ? '4' : 'IN'}
              </motion.div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-[11px] font-mono text-amber-300 font-bold">
                  {isNumberSystem ? '× 4' : 'Formula'}
                </span>
                <motion.div
                  animate={{ x: [-6, 6, -6] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                >
                  <ArrowRight className="w-7 h-7 text-cyan-400" />
                </motion.div>
              </div>
              <motion.div
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 1.8, repeat: Infinity, delay: 0.9 }}
                className="w-20 h-20 rounded-full border-2 border-cyan-400 bg-cyan-500/15 flex items-center justify-center font-display text-2xl font-black text-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.35)]"
              >
                {isNumberSystem ? '6' : 'OUT'}
              </motion.div>
            </div>
          )}

          {/* SCENE 4: Rule Pills */}
          {stepIndex === 4 && (
            <div className="flex flex-wrap items-center justify-center gap-3">
              {isNumberSystem ? (
                <>
                  <motion.div
                    initial={{ y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="flex items-center gap-2 rounded-full border border-amber-400/60 bg-slate-900 px-4 py-2 text-sm font-bold text-white"
                  >
                    <span className="text-amber-300">Odd Power</span>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                    <span className="text-amber-400 font-display text-lg">4</span>
                  </motion.div>
                  <motion.div
                    initial={{ y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="flex items-center gap-2 rounded-full border border-cyan-400/60 bg-slate-900 px-4 py-2 text-sm font-bold text-white"
                  >
                    <span className="text-cyan-300">Even Power</span>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                    <span className="text-cyan-400 font-display text-lg">6</span>
                  </motion.div>
                </>
              ) : (
                <div className="rounded-2xl border border-cyan-400/50 bg-slate-900/90 px-5 py-3 text-sm font-semibold text-cyan-200 max-w-md">
                  {activeStep.pillText || formulaLine}
                </div>
              )}
            </div>
          )}

          {/* SCENE 5 & 6: Calculation + Final Answer */}
          {(stepIndex === 5 || stepIndex === 6) && (
            <div className="w-full max-w-md space-y-3">
              <div className="rounded-xl border border-slate-700 bg-slate-900/90 p-3.5 font-mono text-sm text-slate-200">
                {isNumberSystem ? (
                  <div className="space-y-1.5">
                    <div>4³¹ (odd) → <span className="text-amber-300 font-bold">4</span></div>
                    <div>4³² (even) → <span className="text-cyan-300 font-bold">6</span></div>
                    <div className="pt-1 border-t border-slate-800 text-base font-black text-emerald-300">
                      4 + 6 = 10 → Unit Digit = 0
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="text-xs text-slate-400">{exampleTitle}</div>
                    <div className="text-lg font-black text-emerald-300">{exampleOut}</div>
                  </div>
                )}
              </div>
              {stepIndex === 6 && (
                <motion.div
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-400/60 bg-emerald-500/20 px-4 py-1.5 text-sm font-black text-emerald-300"
                >
                  <CheckCircle2 className="w-4 h-4" /> Verified Answer!
                </motion.div>
              )}
            </div>
          )}

          {/* SCENE 7: Summary & Your Turn */}
          {stepIndex >= 7 && (
            <div className="rounded-2xl border-2 border-emerald-400/50 bg-emerald-500/10 px-6 py-4 max-w-md space-y-2">
              <div className="text-xs font-display font-bold uppercase text-emerald-300">
                Speed Takeaway
              </div>
              <p className="text-sm font-semibold text-white">
                {activeStep.subtitle}
              </p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
