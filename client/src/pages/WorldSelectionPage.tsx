import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trees, Cpu, Database, Lock, CheckCircle2, Play } from 'lucide-react';
import { apiFetch } from '../api/client';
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

  const iconMap = { python: Trees, java: Cpu, sql: Database };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div>
        <p className="font-display text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">
          Three Programming Worlds
        </p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-black text-white">
          Choose Your World &amp; Difficulty Level
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Every difficulty level includes Lessons, Normal &amp; Animated Videos, 15 Games, 2 Coding Problems, and a 20-Question Final Assessment.
        </p>
      </div>

      <div className="space-y-8">
        {worlds.map((w) => {
          const Icon = iconMap[w.slug] || Trees;
          return (
            <div key={w.id} className="glow-card rounded-2xl p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-4">
                  <div
                    className="flex h-14 w-14 items-center justify-center rounded-2xl border bg-slate-950"
                    style={{ borderColor: w.accent_color, color: w.accent_color }}
                  >
                    <Icon className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{w.theme_name}</p>
                    <h2 className="font-display text-2xl font-black text-white">{w.name}</h2>
                    <p className="text-xs text-slate-300 max-w-2xl mt-0.5">{w.description}</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-display text-3xl font-black" style={{ color: w.accent_color }}>
                    {w.completion_percent}%
                  </span>
                  <p className="text-xs text-slate-400">
                    {w.completed_levels}/{w.total_levels} Levels Mastered
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {w.levels.map((lvl) => (
                  <div
                    key={lvl.id}
                    className={`rounded-xl border p-5 flex flex-col justify-between space-y-4 ${
                      !lvl.is_unlocked
                        ? 'border-slate-800 bg-slate-950/70 opacity-60'
                        : lvl.is_completed
                          ? 'border-emerald-500/40 bg-emerald-950/15'
                          : 'border-cyan-500/35 bg-slate-900/80'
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
