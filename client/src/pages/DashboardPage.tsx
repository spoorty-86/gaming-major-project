import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Play,
  Zap,
  Coins,
  Flame,
  BookOpen,
  Film,
  Sparkles,
  Gamepad2,
  Code2,
  ClipboardCheck,
  Award,
  Globe,
  UserPlus,
  Trophy,
  Trees,
  Cpu,
  Database,
  Rocket,
  ArrowRight,
  Brain,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import type { BadgeItem, UserProfile } from '../types';

interface DashboardData {
  user: UserProfile;
  activeLevelStats: {
    world_slug: string;
    world_name: string;
    slug: string;
    title: string;
    lessonsDone: number;
    totalTopics: number;
    videosDone: number;
    animationsDone: number;
    gamesDone: number;
    totalGames: number;
    probsDone: number;
    totalProblems: number;
    bestAssessmentScore: number;
    assessmentMax: number;
    assessmentCorrectApprox: number;
    lastSection: string;
  } | null;
  badges: BadgeItem[];
}

interface WorldRow {
  id: number;
  slug: string;
  name: string;
  subtitle: string;
  theme_name: string;
  levels: Array<{ slug: string; title: string; progress_percent: number; is_unlocked: boolean }>;
}

const WORLD_THEMES: Record<
  string,
  { icon: typeof Trees; gradient: string; badge: string; accent: string; emoji: string }
> = {
  python: {
    icon: Trees,
    gradient: 'from-emerald-500/20 via-teal-500/10 to-cyan-500/15 border-emerald-400/40',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    accent: 'from-emerald-400 to-cyan-500',
    emoji: '🐍',
  },
  java: {
    icon: Cpu,
    gradient: 'from-blue-500/20 via-indigo-500/10 to-purple-500/15 border-blue-400/40',
    badge: 'bg-blue-500/20 text-blue-300 border-blue-400/40',
    accent: 'from-blue-400 to-purple-500',
    emoji: '⚡',
  },
  sql: {
    icon: Database,
    gradient: 'from-orange-500/20 via-amber-500/10 to-rose-500/15 border-orange-400/40',
    badge: 'bg-orange-500/20 text-orange-300 border-orange-400/40',
    accent: 'from-orange-400 to-rose-500',
    emoji: '🗄️',
  },
  aptitude: {
    icon: Brain,
    gradient: 'from-pink-500/20 via-fuchsia-500/10 to-purple-500/15 border-pink-400/40',
    badge: 'bg-pink-500/20 text-pink-300 border-pink-400/40',
    accent: 'from-pink-400 to-purple-500',
    emoji: '🧠',
  },
};

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [worlds, setWorlds] = useState<WorldRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<DashboardData>('/api/dashboard'),
      apiFetch<{ worlds: WorldRow[] }>('/api/worlds').catch(() => ({ worlds: [] })),
    ])
      .then(([dashRes, worldsRes]) => {
        setData(dashRes);
        setWorlds(worldsRes.worlds || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center font-display text-cyan-300">
        Loading Player Command Hub...
      </div>
    );
  }

  const u = data.user;
  const al = data.activeLevelStats;
  const continueUrl = al ? `/worlds/${al.world_slug}/levels/${al.slug}` : '/worlds';
  const initials = (u.display_name || u.username || 'P').slice(0, 2).toUpperCase();
  const xpIntoLevel = u.xp % 500;
  const xpLevelPct = Math.min(100, Math.round((xpIntoLevel / 500) * 100));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-7">
      {/* Teen Gamer Hero Command Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glow-card relative overflow-hidden rounded-3xl p-6 sm:p-8"
      >
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-purple-500/15 blur-3xl" />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4 sm:gap-5">
            {/* Avatar Crest */}
            <div className="relative shrink-0">
              {u.avatar_url ? (
                <img
                  src={u.avatar_url}
                  alt={u.display_name}
                  className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl object-cover border-2 border-cyan-400/60 shadow-xl"
                />
              ) : (
                <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-600 to-purple-600 font-display text-2xl sm:text-3xl font-black text-white shadow-xl">
                  {initials}
                </div>
              )}
              <span className="absolute -bottom-2 -right-2 rounded-lg bg-amber-400 px-2 py-0.5 font-display text-[10px] font-black text-slate-950 shadow">
                LVL {u.level}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-cyan-400/50 bg-cyan-500/15 px-3 py-0.5 font-display text-[11px] font-bold text-cyan-300">
                  {u.rank_title}
                </span>
                <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-0.5 font-display text-[11px] font-bold text-amber-300">
                  Rank #{u.global_rank}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-orange-400/40 bg-orange-500/15 px-3 py-0.5 font-display text-[11px] font-bold text-orange-300">
                  <Flame className="h-3.5 w-3.5 text-orange-400" /> {u.streak_days}d Streak
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-black text-white">
                Yo, <span className="text-cyan-300">{u.display_name}</span>! Ready to level up?
              </h1>

              {/* Live XP Bar to Next Level */}
              <div className="max-w-md space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                  <span>Next Level Progress ({xpIntoLevel} / 500 XP)</span>
                  <span className="text-cyan-300">{xpLevelPct}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-800/90 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 transition-all duration-500"
                    style={{ width: `${xpLevelPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to={continueUrl}
              className="animate-neon-pulse hud-chamfer flex items-center gap-3 bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 px-6 py-4 font-display text-sm font-black uppercase tracking-wider text-white hover:brightness-110 transition"
            >
              <Play className="h-5 w-5 fill-current" />
              <div>
                <div className="text-[10px] opacity-90">Resume Active Quest</div>
                <div>{al ? `${al.title}` : 'Start Playing'}</div>
              </div>
            </Link>
            <Link
              to="/aptitude-arena"
              className="flex items-center gap-2 rounded-2xl border border-pink-400/50 bg-pink-500/15 px-5 py-4 font-display text-xs font-bold uppercase text-pink-200 hover:bg-pink-500/25 transition"
            >
              <Brain className="h-4 w-4" /> Placement Prep
            </Link>
            <Link
              to="/video-testing"
              className="flex items-center gap-2 rounded-2xl border border-purple-400/50 bg-purple-500/15 px-5 py-4 font-display text-xs font-bold uppercase text-purple-200 hover:bg-purple-500/25 transition"
            >
              <Film className="h-4 w-4" /> 3D Story Hub
            </Link>
          </div>
        </div>
      </motion.div>

      {/* 4 Vibrant Arcade Stat Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total XP', val: u.xp.toLocaleString(), sub: 'Keep grinding!', icon: Zap, color: 'text-cyan-300', border: 'border-cyan-400/35' },
          { label: 'Coin Stash', val: u.coins.toLocaleString(), sub: 'Earn +100 / invite', icon: Coins, color: 'text-amber-300', border: 'border-amber-400/35' },
          { label: 'Daily Streak', val: `${u.streak_days} Days`, sub: 'Don’t break the chain', icon: Flame, color: 'text-orange-300', border: 'border-orange-400/35' },
          { label: 'Course Mastery', val: `${u.overall_progress_pct ?? 0}%`, sub: 'Across all 3 worlds', icon: Trophy, color: 'text-emerald-300', border: 'border-emerald-400/35' },
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`glow-card rounded-2xl p-4 sm:p-5 border ${stat.border} hover:-translate-y-0.5 transition`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase text-slate-400 font-bold">{stat.label}</span>
                <Icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <p className={`mt-2 font-display text-2xl sm:text-3xl font-black ${stat.color}`}>
                {stat.val}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">{stat.sub}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Choose Your Battleground — 3 Interactive World Quest Cards */}
      {worlds.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <Rocket className="h-5 w-5 text-cyan-400" /> Choose Your Coding Battleground
            </h2>
            <Link to="/worlds" className="text-xs font-bold uppercase text-cyan-300 hover:underline flex items-center gap-1">
              All 9 Levels <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {worlds.map((w) => {
              const style = WORLD_THEMES[w.slug] || WORLD_THEMES.python;
              const Icon = style.icon;
              const avgPct =
                w.levels.length > 0
                  ? Math.round(w.levels.reduce((sum, l) => sum + (l.progress_percent || 0), 0) / w.levels.length)
                  : 0;
              const firstLevel = w.levels[0]?.slug || 'basic';
              return (
                <div
                  key={w.slug}
                  className={`rounded-2xl border bg-gradient-to-br ${style.gradient} p-5 flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition shadow-lg`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${style.badge}`}>
                        <Icon className="h-3.5 w-3.5" /> {w.theme_name}
                      </span>
                      <span className="text-xl">{style.emoji}</span>
                    </div>
                    <h3 className="font-display text-lg font-black text-white">{w.name}</h3>
                    <p className="text-xs text-slate-300 line-clamp-2">{w.subtitle}</p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                      <span>World Progress</span>
                      <span>{avgPct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800/80 overflow-hidden">
                      <div className={`h-full bg-gradient-to-r ${style.accent}`} style={{ width: `${avgPct}%` }} />
                    </div>
                    <Link
                      to={`/worlds/${w.slug}/levels/${firstLevel}`}
                      className="mt-2 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-2.5 font-display text-xs font-black uppercase text-white hover:brightness-110 transition"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" /> Jump Into {w.name.split(' ')[0]}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Current Level 5-Section Breakdown */}
      {al && (
        <div className="glow-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-display text-xs font-bold uppercase tracking-wider text-purple-300">
                Active Mission Tracker
              </p>
              <h2 className="font-display text-xl font-black text-white">
                {al.world_name} — {al.title}
              </h2>
            </div>
            <Link to={continueUrl} className="text-xs font-bold uppercase text-cyan-300 hover:underline">
              Open Level Workspace →
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: BookOpen, label: 'Completed Lessons', val: `${al.lessonsDone} / ${al.totalTopics}`, pct: (al.lessonsDone / Math.max(1, al.totalTopics)) * 100, color: 'bg-cyan-400' },
              { icon: Film, label: '3D Video Stories', val: `${al.videosDone} / ${al.totalTopics}`, pct: (al.videosDone / Math.max(1, al.totalTopics)) * 100, color: 'bg-blue-400' },
              { icon: Sparkles, label: 'Interactive 3D Scenes', val: `${al.animationsDone} / ${al.totalTopics}`, pct: (al.animationsDone / Math.max(1, al.totalTopics)) * 100, color: 'bg-purple-400' },
              { icon: Gamepad2, label: 'Unique Games Won', val: `${al.gamesDone} / ${al.totalGames}`, pct: (al.gamesDone / Math.max(1, al.totalGames)) * 100, color: 'bg-orange-400' },
              { icon: Code2, label: 'Coding Problems Solved', val: `${al.probsDone} / ${al.totalProblems}`, pct: (al.probsDone / Math.max(1, al.totalProblems)) * 100, color: 'bg-emerald-400' },
              { icon: ClipboardCheck, label: 'Final Assessment', val: `${al.assessmentCorrectApprox} / ${al.assessmentMax} (${al.bestAssessmentScore}%)`, pct: al.bestAssessmentScore, color: 'bg-amber-400' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="rounded-xl border border-slate-800 bg-slate-900/75 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <Icon className="h-4 w-4 text-cyan-300" /> {item.label}
                    </span>
                    <span className="font-display text-white">{item.val}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className={`h-full ${item.color}`} style={{ width: `${Math.min(100, Math.round(item.pct))}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Trophy Showcase & Squad Referral */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 glow-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-black text-white flex items-center gap-2">
              <Award className="h-5 w-5 text-purple-400" /> Trophy Showcase ({data.badges.length})
            </h2>
            <div className="flex items-center gap-4">
              <Link to="/leaderboard" className="text-xs font-bold uppercase text-cyan-300 hover:underline flex items-center gap-1">
                <Trophy className="h-3.5 w-3.5" /> Leaderboard
              </Link>
              <Link to="/profile" className="text-xs font-bold uppercase text-purple-300 hover:underline">
                View All →
              </Link>
            </div>
          </div>
          {data.badges.length === 0 ? (
            <p className="text-sm text-slate-400">Complete your first lesson, game, or coding problem to unlock shiny badges!</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {data.badges.slice(0, 4).map((b) => (
                <div key={b.id} className="rounded-xl border border-purple-500/30 bg-purple-500/10 p-3.5">
                  <p className="font-display text-[10px] uppercase text-purple-300">{b.rarity}</p>
                  <h3 className="font-display text-sm font-bold text-white">{b.name}</h3>
                  <p className="text-xs text-slate-300 mt-1">{b.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 glow-card rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-amber-300 font-display text-xs font-bold uppercase">
              <UserPlus className="h-4 w-4" /> Squad Referral Challenge
            </div>
            <h2 className="font-display text-xl font-black text-white">Invite Friends, Stack +100 Coins!</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Share your code <strong className="font-mono text-cyan-300">{u.referral_code}</strong> with friends. They get 50 welcome coins, and you climb the Friends Leaderboard together!
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <Link
              to="/invite"
              className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3 text-center font-display text-xs font-black uppercase text-slate-950 hover:brightness-110 transition"
            >
              Invite Squad
            </Link>
            <Link
              to="/worlds"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/10 py-3 font-display text-xs font-bold uppercase text-cyan-300 hover:bg-cyan-500/20 transition"
            >
              <Globe className="h-4 w-4" /> Explore Worlds
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
