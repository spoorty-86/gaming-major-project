import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trees, Cpu, Database, Lock, CheckCircle2, Play, Sparkles, Unlock, Brain } from 'lucide-react';
import { apiFetch, isPreviewModeEnabled } from '../api/client';
import type { WorldItem } from '../types';

export const WorldSelectionPage: React.FC = () => {
  const [worlds, setWorlds] = useState<WorldItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ worlds: WorldItem[] }>('/api/worlds')
      .then((res) => setWorlds(res.worlds))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center font-display text-cyan-300">
        Scanning Programming Worlds...
      </div>
    );
  }

  const iconMap: Record<string, typeof Trees> = { python: Trees, java: Cpu, sql: Database, aptitude: Brain };
  const previewOpen = isPreviewModeEnabled();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      <div className="glow-card relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" /> Four Learning Worlds • 12 Levels
            </p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-black text-white">
              Choose Your World &amp; Difficulty Level
            </h1>
            <p className="mt-2 text-sm text-slate-400 max-w-2xl">
              Every level includes Notebook Lessons, 4-Language 3D Story Videos, Unique Playable Games, Coding Problems, and a 20-Question Final Assessment.
            </p>
          </div>
          {previewOpen && (
            <span className="inline-flex items-center gap-2 rounded-2xl border border-emerald-400/50 bg-emerald-500/15 px-4 py-2.5 font-display text-xs font-bold uppercase text-emerald-300">
              <Unlock className="h-4 w-4" /> Preview Mode: All 9 Levels Open
            </span>
          )}
        </div>
      </div>

      <div className="space-y-8">
        {worlds.map((w) => {
          const Icon = iconMap[w.slug] || Trees;
          const biomeStyles: Record<string, { shell: string; tag: string; emoji: string }> = {
            python: {
              shell: 'border-emerald-400/45 bg-gradient-to-br from-emerald-500/15 via-teal-500/5 to-cyan-500/15',
              tag: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
              emoji: '🌴🐍',
            },
            java: {
              shell: 'border-blue-400/45 bg-gradient-to-br from-blue-500/15 via-indigo-500/5 to-purple-500/15',
              tag: 'bg-blue-500/20 text-blue-300 border-blue-400/40',
              emoji: '🏙️⚡',
            },
            sql: {
              shell: 'border-orange-400/45 bg-gradient-to-br from-orange-500/15 via-amber-500/5 to-rose-500/15',
              tag: 'bg-orange-500/20 text-orange-300 border-orange-400/40',
              emoji: '🔐🗄️',
            },
            aptitude: {
              shell: 'border-pink-400/45 bg-gradient-to-br from-pink-500/15 via-fuchsia-500/5 to-purple-500/15',
              tag: 'bg-pink-500/20 text-pink-300 border-pink-400/40',
              emoji: '🧠⚡',
            },
          };
          const biome = biomeStyles[w.slug] || biomeStyles.python;
          return (
            <div key={w.id} className={`rounded-3xl border p-6 sm:p-7 space-y-6 shadow-xl ${biome.shell}`}>
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-700/40 pb-5">
                <div className="flex items-center gap-4">
                  <div
                    className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 bg-slate-950/90 shadow-lg"
                    style={{ borderColor: w.accent_color, color: w.accent_color }}
                  >
                    <Icon className="h-8 w-8" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${biome.tag}`}>
                        {w.theme_name}
                      </span>
                      <span className="text-lg">{biome.emoji}</span>
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl font-black text-white mt-1">{w.name}</h2>
                    <p className="text-xs text-slate-300 max-w-2xl mt-0.5">{w.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {w.slug === 'aptitude' && (
                    <Link
                      to="/aptitude-arena"
                      className="rounded-2xl border border-pink-400/50 bg-pink-500/15 px-4 py-3 font-display text-xs font-black uppercase text-pink-200 hover:bg-pink-500/25 transition"
                    >
                      Placement Mock Hub →
                    </Link>
                  )}
                  <div className="rounded-2xl border border-slate-700/50 bg-slate-900/60 px-5 py-3 text-right">
                  <span className="font-display text-3xl font-black" style={{ color: w.accent_color }}>
                    {w.completion_percent}%
                  </span>
                  <p className="text-xs text-slate-400">
                    {w.completed_levels}/{w.total_levels} Levels Mastered
                  </p>
                </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {w.levels.map((lvl) => (
                  <div
                    key={lvl.id}
                    className={`rounded-2xl border p-5 flex flex-col justify-between space-y-4 transition hover:-translate-y-0.5 ${
                      !lvl.is_unlocked
                        ? 'border-slate-800 bg-slate-950/70 opacity-60'
                        : lvl.is_completed
                          ? 'border-emerald-500/40 bg-emerald-500/10'
                          : 'border-cyan-500/35 bg-slate-900/80 shadow-md'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="font-display uppercase text-purple-300">{lvl.slug}</span>
                        {!lvl.is_unlocked ? (
                          <Lock className="h-4 w-4 text-slate-500" />
                        ) : lvl.is_completed ? (
                          <span className="flex items-center gap-1 text-emerald-300">
                            <CheckCircle2 className="h-4 w-4" /> Completed
                          </span>
                        ) : (
                          <span className="text-cyan-300">{lvl.progress_percent}%</span>
                        )}
                      </div>

                      <h3 className="font-display text-lg font-black text-white">{lvl.title}</h3>
                      <p className="text-xs text-slate-400">{lvl.description}</p>

                      <div className="grid grid-cols-2 gap-1.5 pt-2 text-[11px] text-slate-300">
                        <div>Lessons: {lvl.stats.lessonsDone}/{lvl.stats.totalTopics}</div>
                        <div>Videos: {lvl.stats.videosDone}/{lvl.stats.totalTopics}</div>
                        <div>Games: {lvl.stats.gamesDone}/{lvl.stats.totalGames}</div>
                        <div>Code: {lvl.stats.probsDone}/{lvl.stats.totalProblems}</div>
                        <div className="col-span-2 text-amber-300">
                          Best Assessment: {lvl.stats.bestAssessmentScore}% {lvl.stats.assessmentPassed ? '(Passed)' : '(70% req)'}
                        </div>
                      </div>
                    </div>

                    {lvl.is_unlocked ? (
                      <Link
                        to={`/worlds/${w.slug}/levels/${lvl.slug}`}
                        className="flex items-center justify-center gap-2 rounded-xl py-2.5 font-display text-xs font-black uppercase text-slate-950 hover:brightness-110 transition"
                        style={{ backgroundColor: w.accent_color }}
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        Enter {lvl.slug} Zone
                      </Link>
                    ) : (
                      <div className="rounded-xl border border-slate-800 bg-slate-900 py-2.5 text-center font-display text-xs font-bold uppercase text-slate-500">
                        Complete Previous Level
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
