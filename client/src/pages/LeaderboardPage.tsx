import React, { useEffect, useState } from 'react';
import { Trophy, Users, Calendar, Globe, Flame, Crown, Medal } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { LeaderboardEntry } from '../types';

export const LeaderboardPage: React.FC = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState<'global' | 'friends' | 'weekly' | 'monthly' | 'world'>('global');
  const [worldSlug, setWorldSlug] = useState<'python' | 'java' | 'sql'>('python');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch<{ leaderboard: LeaderboardEntry[] }>(`/api/leaderboard?tab=${tab}&worldSlug=${worldSlug}`)
      .then((res) => setEntries(res.leaderboard))
      .finally(() => setLoading(false));
  }, [tab, worldSlug]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="glow-card relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-amber-500/15 blur-3xl" />
        <p className="font-display text-xs font-bold uppercase tracking-[0.25em] text-amber-300">
          Competitive Esports Rankings
        </p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-black text-white flex items-center gap-3">
          <Trophy className="h-8 w-8 text-amber-400" />
          Code2Learn Leaderboards
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Climb the global, friends, weekly, and world rankings by completing 3D lessons, winning games, and solving code challenges!
        </p>
      </div>

      {/* Stepped Esports Champions Podium (#2 Left, #1 Tall Center, #3 Right) */}
      {!loading && entries.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3 items-end pt-2">
          {[1, 0, 2].map((rankIdx) => {
            const e = entries[rankIdx];
            if (!e) return <div key={rankIdx} className="hidden sm:block" />;
            const isFirst = rankIdx === 0;
            const podiumStyle =
              rankIdx === 0
                ? 'sm:order-2 border-amber-400/70 bg-gradient-to-b from-amber-500/25 via-orange-500/10 to-slate-900/90 sm:py-8 shadow-[0_0_32px_rgba(251,191,36,0.2)]'
                : rankIdx === 1
                ? 'sm:order-1 border-cyan-400/50 bg-gradient-to-b from-cyan-500/20 to-slate-900/90 sm:py-5'
                : 'sm:order-3 border-orange-500/50 bg-gradient-to-b from-orange-500/20 to-slate-900/90 sm:py-4';
            const badgeText = ['#1 CHAMPION', '#2 RUNNER-UP', '#3 CONTENDER'][rankIdx];
            return (
              <div key={e.id} className={`rounded-3xl border p-5 text-center space-y-2 transition hover:-translate-y-1 ${podiumStyle}`}>
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900/90 border border-white/10 shadow-lg">
                  {isFirst ? <Crown className="h-7 w-7 text-amber-400" /> : <Medal className="h-6 w-6 text-cyan-300" />}
                </div>
                <p className="font-display text-[11px] font-black uppercase tracking-wider text-amber-300">{badgeText}</p>
                <h3 className="font-display text-lg font-black text-white truncate">{e.display_name}</h3>
                <p className="font-display text-xl font-black text-cyan-300">{e.xp.toLocaleString()} XP</p>
                <p className="text-xs text-slate-400">LVL {e.level} • {e.rank_title}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* 5 Leaderboard Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'global', label: 'Global', icon: Trophy },
            { key: 'friends', label: 'Friends', icon: Users },
            { key: 'weekly', label: 'Weekly', icon: Flame },
            { key: 'monthly', label: 'Monthly', icon: Calendar },
            { key: 'world', label: 'World-Wise', icon: Globe },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key as typeof tab)}
                className={`flex items-center gap-1.5 rounded-xl border px-4 py-2 font-display text-xs font-bold uppercase cursor-pointer ${
                  active
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                    : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        {tab === 'world' && (
          <div className="flex gap-1.5">
            {(['python', 'java', 'sql'] as const).map((w) => (
              <button
                key={w}
                onClick={() => setWorldSlug(w)}
                className={`rounded-lg border px-3 py-1.5 font-display text-xs font-bold uppercase cursor-pointer ${
                  worldSlug === w
                    ? 'border-orange-400 bg-orange-500/20 text-orange-200'
                    : 'border-slate-700 bg-slate-900 text-slate-400'
                }`}
              >
                {w}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="glow-card rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center font-display text-cyan-300">Loading Standings...</div>
        ) : entries.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-400">
            No entries found for this filter yet. Invite friends or complete challenges to rank up!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/90 font-display text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3.5">Rank</th>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">Title &amp; Level</th>
                  <th className="px-5 py-3.5">XP Points</th>
                  <th className="px-5 py-3.5">Completed Worlds</th>
                  <th className="px-5 py-3.5">Assessment Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-sm">
                {entries.map((e) => {
                  const isMe = user?.id === e.id;
                  return (
                    <tr key={e.id} className={isMe ? 'bg-cyan-500/10' : 'hover:bg-slate-900/60'}>
                      <td className="px-5 py-4 font-display font-black text-white">#{e.rank}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-white/30"
                            style={{ backgroundColor: e.skin_color || '#0ea5e9' }}
                          />
                          <div>
                            <div className="font-bold text-white">
                              {e.display_name} {isMe && <span className="text-xs text-cyan-300">(You)</span>}
                            </div>
                            <div className="text-xs text-slate-400">@{e.username}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="font-display text-xs font-bold text-purple-300">{e.rank_title}</span>
                        <span className="ml-2 text-xs text-slate-400">LVL {e.level}</span>
                      </td>
                      <td className="px-5 py-4 font-display font-black text-cyan-300">{e.xp} XP</td>
                      <td className="px-5 py-4 text-emerald-300 font-bold">{e.completed_worlds} / 3</td>
                      <td className="px-5 py-4 font-bold text-amber-300">{e.avg_assessment_score}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
