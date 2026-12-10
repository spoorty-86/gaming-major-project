import React, { useEffect, useState } from 'react';
import { Trophy, Users, Calendar, Globe, Flame } from 'lucide-react';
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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-6">
      <div>
        <p className="font-display text-xs font-bold uppercase tracking-[0.25em] text-amber-300">
          Competitive Rankings
        </p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-black text-white flex items-center gap-3">
          <Trophy className="h-8 w-8 text-amber-400" />
          Code2Learn Leaderboards
        </h1>
      </div>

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
