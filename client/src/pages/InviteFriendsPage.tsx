import React, { useEffect, useState } from 'react';
import { Copy, Check, Share2, Users, Coins, Trophy, MessageCircle } from 'lucide-react';
import { apiFetch } from '../api/client';

interface ReferralsResponse {
  referralCode: string;
  totalInvited: number;
  successful: number;
  pending: number;
  coinsEarned: number;
  referrals: Array<{
    id: number;
    username: string;
    display_name: string;
    status: string;
    xp: number;
    level: number;
    referrer_coins_awarded: number;
    created_at: string;
  }>;
  referralLeaderboard: Array<{
    id: number;
    username: string;
    display_name: string;
    code: string;
    referral_count: number;
    coins_earned: number;
  }>;
}

export const InviteFriendsPage: React.FC = () => {
  const [data, setData] = useState<ReferralsResponse | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    apiFetch<ReferralsResponse>('/api/referrals').then((res) => setData(res));
  }, []);

  if (!data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center font-display text-cyan-300">
        Loading Referral Hub...
      </div>
    );
  }

  const inviteLink = `${window.location.origin}/register?ref=${data.referralCode}`;

  const copyText = (text: string, which: 'code' | 'link') => {
    navigator.clipboard?.writeText(text);
    if (which === 'code') {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } else {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Join me on Code2Learn! Learn Python, Java & SQL through 3D games and get 50 welcome coins using my invite link: ${inviteLink}`
  )}`;

  const handleNativeShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: 'Join Code2Learn!',
        text: 'Learn Python, Java & SQL through gaming and earn 50 welcome coins!',
        url: inviteLink,
      }).catch(() => {});
    } else {
      copyText(inviteLink, 'link');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      <div className="glow-card relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-amber-500/15 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-[0.25em] text-amber-300">
              Squad Referral Hub
            </p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-black text-white">Invite Your Friends</h1>
            <p className="mt-1 text-sm text-slate-400">
              Earn <strong className="text-amber-300">100 Coins</strong> for every friend who joins via your link — and your
              friend gets <strong className="text-cyan-300">50 Welcome Coins</strong>!
            </p>
          </div>
          <span className="rounded-2xl border border-amber-400/50 bg-amber-500/15 px-4 py-2.5 font-display text-xs font-black uppercase text-amber-300">
            +100 Coins / Friend
          </span>
        </div>
      </div>

      {/* VIP Referral Ticket & Squad Coin Ladder */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-3xl border-2 border-dashed border-amber-400/50 bg-gradient-to-br from-amber-500/10 via-slate-900/90 to-cyan-500/10 p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-amber-400/20 pb-3">
            <span className="font-display text-xs font-black uppercase tracking-widest text-amber-300">
              VIP Squad Invite Pass
            </span>
            <span className="rounded-full bg-emerald-500/20 px-3 py-0.5 text-[11px] font-bold text-emerald-300">
              Active Bonus
            </span>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                Your Unique Referral Code
              </label>
              <div className="flex items-center gap-2">
                <div className="flex-1 rounded-xl border border-cyan-400/40 bg-[#050914] px-4 py-3 font-mono text-lg font-black text-cyan-300">
                  {data.referralCode}
                </div>
                <button
                  onClick={() => copyText(data.referralCode, 'code')}
                  className="flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-3.5 font-display text-xs font-black uppercase text-slate-950 hover:brightness-110 cursor-pointer"
                >
                  {copiedCode ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copiedCode ? 'Copied' : 'Copy Code'}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                Your Invitation Link
              </label>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={inviteLink}
                  className="flex-1 rounded-xl border border-slate-700 bg-[#050914] px-4 py-3 font-mono text-xs text-slate-200"
                />
                <button
                  onClick={() => copyText(inviteLink, 'link')}
                  className="flex items-center gap-1.5 rounded-xl bg-purple-500 px-4 py-3 font-display text-xs font-black uppercase text-white hover:brightness-110 cursor-pointer"
                >
                  {copiedLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copiedLink ? 'Copied' : 'Copy Link'}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-display text-xs font-black uppercase text-slate-950 hover:brightness-110 transition"
            >
              <MessageCircle className="h-4 w-4" /> Share on WhatsApp
            </a>
            <button
              onClick={handleNativeShare}
              className="flex items-center gap-2 rounded-xl border border-orange-400/50 bg-orange-500/15 px-5 py-3 font-display text-xs font-bold uppercase text-orange-200 hover:bg-orange-500/25 cursor-pointer"
            >
              <Share2 className="h-4 w-4" /> Share Invitation
            </button>
          </div>
        </div>

        {/* Squad Coin Milestone Ladder */}
        <div className="lg:col-span-4 glow-card rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-sm font-black uppercase tracking-wider text-amber-300 flex items-center gap-2">
            <Coins className="h-4 w-4" /> Squad Coin Ladder
          </h2>
          <div className="space-y-2.5 text-xs">
            {[
              { target: 1, reward: '+100 Coins', title: 'First Recruit' },
              { target: 3, reward: '+300 Coins', title: 'Squad Captain' },
              { target: 5, reward: '+500 Coins', title: 'Clan Legend' },
            ].map((m) => {
              const reached = data.successful >= m.target;
              return (
                <div
                  key={m.target}
                  className={`flex items-center justify-between rounded-xl border p-3 ${
                    reached ? 'border-emerald-400/50 bg-emerald-500/15' : 'border-slate-800 bg-slate-900/70'
                  }`}
                >
                  <div>
                    <div className="font-bold text-white">{m.title}</div>
                    <div className="text-[11px] text-slate-400">{m.target} Successful Invites</div>
                  </div>
                  <span className="font-display font-black text-amber-300">{m.reward}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glow-card rounded-xl p-4">
          <p className="text-xs uppercase text-slate-400 font-bold">Total Invited</p>
          <p className="mt-1 font-display text-2xl font-black text-white">{data.totalInvited}</p>
        </div>
        <div className="glow-card rounded-xl p-4">
          <p className="text-xs uppercase text-slate-400 font-bold">Successful Referrals</p>
          <p className="mt-1 font-display text-2xl font-black text-emerald-300">{data.successful}</p>
        </div>
        <div className="glow-card rounded-xl p-4">
          <p className="text-xs uppercase text-slate-400 font-bold">Pending Referrals</p>
          <p className="mt-1 font-display text-2xl font-black text-orange-300">{data.pending}</p>
        </div>
        <div className="glow-card rounded-xl p-4">
          <p className="text-xs uppercase text-slate-400 font-bold">Coins Earned</p>
          <p className="mt-1 font-display text-2xl font-black text-amber-300 flex items-center gap-1.5">
            <Coins className="h-5 w-5" /> {data.coinsEarned}
          </p>
        </div>
      </div>

      {/* Invited Friends + Referral Leaderboard */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glow-card rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-black text-white flex items-center gap-2">
            <Users className="h-5 w-5 text-cyan-400" /> Your Invited Friends
          </h2>
          {data.referrals.length === 0 ? (
            <p className="text-sm text-slate-400">No friends joined yet. Share your link to start earning coins!</p>
          ) : (
            <div className="space-y-2.5">
              {data.referrals.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/75 px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-bold text-white">{r.display_name}</p>
                    <p className="text-xs text-slate-400">@{r.username} • LVL {r.level} ({r.xp} XP)</p>
                  </div>
                  <span className="rounded-lg bg-emerald-500/15 border border-emerald-400/40 px-2.5 py-1 text-xs font-bold text-emerald-300 uppercase">
                    {r.status} (+{r.referrer_coins_awarded}C)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glow-card rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-black text-white flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-400" /> Referral Leaderboard
          </h2>
          <div className="space-y-2">
            {data.referralLeaderboard.map((rl, i) => (
              <div
                key={rl.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/75 px-4 py-2.5 text-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="font-display font-black text-cyan-300">#{i + 1}</span>
                  <div>
                    <p className="font-bold text-white">{rl.display_name}</p>
                    <p className="text-[11px] font-mono text-slate-400">{rl.code}</p>
                  </div>
                </div>
                <div className="text-right text-xs font-bold">
                  <p className="text-emerald-300">{rl.referral_count} Invites</p>
                  <p className="text-amber-300">{rl.coins_earned} Coins</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
