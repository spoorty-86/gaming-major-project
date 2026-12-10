import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<DashboardData>('/api/dashboard')
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center font-display text-cyan-300">
        Loading Student Telemetry...
      </div>
    );
  }

  const u = data.user;
  const al = data.activeLevelStats;
  const continueUrl = al ? `/worlds/${al.world_slug}/levels/${al.slug}` : '/worlds';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      {/* Header + Continue Where You Stopped */}
      <div className="glow-card rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-3 py-1 font-display text-xs font-bold text-cyan-300">
              {u.rank_title}
            </span>
            <span className="rounded-lg border border-purple-400/40 bg-purple-500/15 px-3 py-1 font-display text-xs font-bold text-purple-200">
              LVL {u.level}
            </span>
            <span className="rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1 font-display text-xs font-bold text-amber-200">
              Rank #{u.global_rank}
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-black text-white">
            Welcome, <span className="text-cyan-300">{u.display_name}</span>
          </h1>
          <p className="text-sm text-slate-400">
            Active World: <strong className="text-white">{al?.world_name || 'Python World'}</strong> • Level:{' '}
            <strong className="text-purple-300">{al?.title || 'Level 1 – Basic'}</strong> • Overall Course Progress:{' '}
            <strong className="text-emerald-300">{u.overall_progress_pct ?? 0}%</strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to={continueUrl}
            className="animate-neon-pulse hud-chamfer flex items-center gap-3 bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 px-6 py-4 font-display text-sm font-black uppercase tracking-wider text-white hover:brightness-110 transition"
          >
            <Play className="h-5 w-5 fill-current" />
            <div>
              <div className="text-[10px] opacity-90">Continue Where You Stopped</div>
              <div>{al ? `${al.title} (${al.lastSection})` : 'Start Learning'}</div>
            </div>
          </Link>
          <Link
            to="/worlds"
            className="flex items-center gap-2 rounded-xl border border-orange-400/50 bg-orange-500/15 px-5 py-4 font-display text-xs font-bold uppercase text-orange-200"
          >
            <Globe className="h-4 w-4" /> All Worlds
          </Link>
        </div>
      </div>

      {/* Top Resource Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glow-card rounded-2xl p-4">
          <p className="text-xs uppercase text-slate-400 font-bold flex items-center justify-between">
            Total XP <Zap className="h-4 w-4 text-cyan-400" />
          </p>
          <p className="mt-2 font-display text-2xl font-black text-cyan-300">{u.xp}</p>
        </div>
        <div className="glow-card rounded-2xl p-4">
          <p className="text-xs uppercase text-slate-400 font-bold flex items-center justify-between">
            Total Coins <Coins className="h-4 w-4 text-amber-400" />
          </p>
          <p className="mt-2 font-display text-2xl font-black text-amber-300">{u.coins}</p>
        </div>
        <div className="glow-card rounded-2xl p-4">
          <p className="text-xs uppercase text-slate-400 font-bold flex items-center justify-between">
            Learning Streak <Flame className="h-4 w-4 text-orange-400" />
          </p>
          <p className="mt-2 font-display text-2xl font-black text-orange-300">{u.streak_days} Days</p>
        </div>
        <div className="glow-card rounded-2xl p-4">
          <p className="text-xs uppercase text-slate-400 font-bold flex items-center justify-between">
            Overall Progress <Award className="h-4 w-4 text-emerald-400" />
          </p>
          <p className="mt-2 font-display text-2xl font-black text-emerald-300">{u.overall_progress_pct ?? 0}%</p>
        </div>
      </div>

      {/* Current Level 5-Section Breakdown */}
      {al && (
        <div className="glow-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-display text-xs font-bold uppercase tracking-wider text-purple-300">
                Active Level Progress Breakdown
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
              { icon: Film, label: 'Video Completion', val: `${al.videosDone} / ${al.totalTopics}`, pct: (al.videosDone / Math.max(1, al.totalTopics)) * 100, color: 'bg-blue-400' },
              { icon: Sparkles, label: 'Animated Explanations Used', val: `${al.animationsDone} / ${al.totalTopics}`, pct: (al.animationsDone / Math.max(1, al.totalTopics)) * 100, color: 'bg-purple-400' },
              { icon: Gamepad2, label: 'Games Completed', val: `${al.gamesDone} / ${al.totalGames}`, pct: (al.gamesDone / Math.max(1, al.totalGames)) * 100, color: 'bg-orange-400' },
              { icon: Code2, label: 'Coding Problems Solved', val: `${al.probsDone} / ${al.totalProblems}`, pct: (al.probsDone / Math.max(1, al.totalProblems)) * 100, color: 'bg-emerald-400' },
              { icon: ClipboardCheck, label: 'Assessment Score', val: `${al.assessmentCorrectApprox} / ${al.assessmentMax} (${al.bestAssessmentScore}%)`, pct: al.bestAssessmentScore, color: 'bg-amber-400' },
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

      {/* Badges & Invite Friends Banner */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 glow-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-black text-white flex items-center gap-2">
              <Award className="h-5 w-5 text-purple-400" /> Badges Earned ({data.badges.length})
            </h2>
            <Link to="/profile" className="text-xs font-bold uppercase text-purple-300 hover:underline">
              View All →
            </Link>
          </div>
          {data.badges.length === 0 ? (
            <p className="text-sm text-slate-400">Complete your first lesson, game, or coding problem to earn badges!</p>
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
              <UserPlus className="h-4 w-4" /> Invite Your Friends
            </div>
            <h2 className="font-display text-xl font-black text-white">Earn 100 Coins Per Friend!</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Share your unique referral code <strong className="font-mono text-cyan-300">{u.referral_code}</strong>.
              Friends get 50 welcome coins, and you compete together on the Friends Leaderboard!
            </p>
          </div>
          <Link
            to="/invite"
            className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3 text-center font-display text-xs font-black uppercase text-slate-950 hover:brightness-110 transition"
          >
            Open Referral Hub
          </Link>
        </div>
      </div>
    </div>
  );
};
