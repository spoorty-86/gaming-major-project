import React, { useEffect, useState, useCallback } from 'react';
import { Award, Sparkles, Coins, CheckCircle2, Lock, FileBadge2 } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { CertificateModal } from '../components/CertificateModal';
import type { BadgeItem, CertificateItem, SkinItem, UserProfile } from '../types';

interface ProfileResponse {
  user: UserProfile;
  achievements: BadgeItem[];
  skins: SkinItem[];
  certificates: CertificateItem[];
  recentRewards: Array<{ id: number; description: string; xp_amount: number; coin_amount: number; created_at: string }>;
}

export const ProfilePage: React.FC = () => {
  const { refreshUser } = useAuth();
  const [data, setData] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);

  const loadProfile = useCallback(async () => {
    try {
      const res = await apiFetch<ProfileResponse>('/api/profile');
      setData(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleBuySkin = async (skinCode: string) => {
    setMessage(null);
    try {
      await apiFetch('/api/profile/skins/buy', { method: 'POST', body: JSON.stringify({ skinCode }) });
      await Promise.all([loadProfile(), refreshUser()]);
      setMessage('Skin unlocked and equipped on your 3D character!');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Purchase failed');
    }
  };

  const handleEquipSkin = async (skinCode: string) => {
    setMessage(null);
    try {
      await apiFetch('/api/profile/skins/equip', { method: 'POST', body: JSON.stringify({ skinCode }) });
      await Promise.all([loadProfile(), refreshUser()]);
      setMessage('Skin equipped!');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Equip failed');
    }
  };

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center font-display text-cyan-300">
        Loading Operative Profile...
      </div>
    );
  }

  const u = data.user;

  const initials = (u.display_name || u.username || 'P').slice(0, 2).toUpperCase();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      <div className="glow-card relative overflow-hidden rounded-3xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-purple-500/15 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <div className="relative shrink-0">
            {u.avatar_url ? (
              <img
                src={u.avatar_url}
                alt={u.display_name}
                className="h-16 w-16 rounded-2xl object-cover border-2 border-purple-400/60 shadow-xl"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 via-indigo-600 to-cyan-500 font-display text-2xl font-black text-white shadow-xl">
                {initials}
              </div>
            )}
            <span className="absolute -bottom-2 -right-2 rounded-lg bg-amber-400 px-2 py-0.5 font-display text-[10px] font-black text-slate-950 shadow">
              LVL {u.level}
            </span>
          </div>
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-[0.25em] text-purple-300">
              Player Profile, Skins &amp; Certificates
            </p>
            <h1 className="mt-1 font-display text-3xl font-black text-white">{u.display_name}</h1>
            <p className="text-sm text-slate-400">
              @{u.username} • <span className="text-cyan-300 font-semibold">{u.rank_title}</span>
            </p>
          </div>
        </div>

        <div className="flex gap-3 text-center">
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 px-4 py-2.5">
            <p className="text-[11px] uppercase text-slate-400">XP</p>
            <p className="font-display text-xl font-black text-cyan-300">{u.xp}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 px-4 py-2.5">
            <p className="text-[11px] uppercase text-slate-400">Coins</p>
            <p className="font-display text-xl font-black text-amber-300">{u.coins}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 px-4 py-2.5">
            <p className="text-[11px] uppercase text-slate-400">Certificates</p>
            <p className="font-display text-xl font-black text-emerald-300">{data.certificates.length}</p>
          </div>
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-3 text-sm font-semibold text-cyan-200">
          {message}
        </div>
      )}

      {/* World & Master Certificates */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-black text-white flex items-center gap-2">
          <FileBadge2 className="h-5 w-5 text-amber-400" /> World &amp; Master Certificates
        </h2>
        {data.certificates.length === 0 ? (
          <div className="glow-card rounded-2xl p-6 text-sm text-slate-400">
            Complete Basic, Intermediate, and Advanced levels in Python, Java, or SQL to earn World Certificates and the
            Code2Learn Master Certificate!
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.certificates.map((cert) => (
              <div key={cert.certificate_type} className="glow-card rounded-2xl p-5 space-y-3">
                <p className="font-display text-[11px] uppercase text-amber-300">{cert.certificate_type} tier</p>
                <h3 className="font-display text-base font-bold text-white">{cert.title}</h3>
                <p className="text-xs text-slate-400">Avg Assessment: {cert.avg_assessment_score}%</p>
                <button
                  onClick={() => setActiveCert(cert)}
                  className="w-full rounded-xl border border-amber-400/50 bg-amber-500/15 py-2 font-display text-xs font-bold uppercase text-amber-200 cursor-pointer"
                >
                  Open / Download
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3D Character Skin Armory */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-black text-white flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-cyan-400" /> 3D Hero Skin Armory
          </h2>
          <span className="rounded-full border border-cyan-400/40 bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-300">
            Equipped: {u.equipped_skin}
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.skins.map((s) => {
            const owned = u.unlocked_skins.includes(s.code);
            const equipped = u.equipped_skin === s.code;
            return (
              <div
                key={s.id}
                className={`rounded-3xl border p-5 flex flex-col justify-between space-y-4 transition hover:-translate-y-0.5 ${
                  equipped
                    ? 'border-emerald-400/60 bg-gradient-to-br from-emerald-500/15 to-cyan-500/10 shadow-lg'
                    : 'glow-card'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="rounded bg-purple-500/15 border border-purple-400/30 px-2.5 py-0.5 text-[11px] font-bold uppercase text-purple-200">
                      {s.rarity}
                    </span>
                    <div className="flex gap-1.5">
                      <span className="h-4 w-4 rounded-full border border-white/40" style={{ backgroundColor: s.primary_color }} />
                      <span className="h-4 w-4 rounded-full border border-white/40" style={{ backgroundColor: s.visor_color }} />
                    </div>
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">{s.name}</h3>
                  <p className="mt-1 text-xs text-slate-400">{s.description}</p>
                </div>

                {equipped ? (
                  <div className="rounded-xl border border-cyan-400/50 bg-cyan-500/15 py-2.5 text-center font-display text-xs font-bold uppercase text-cyan-200">
                    Equipped
                  </div>
                ) : owned ? (
                  <button
                    onClick={() => handleEquipSkin(s.code)}
                    className="rounded-xl border border-slate-600 bg-slate-800 py-2.5 font-display text-xs font-bold uppercase text-white cursor-pointer"
                  >
                    Equip
                  </button>
                ) : (
                  <button
                    onClick={() => handleBuySkin(s.code)}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-2.5 font-display text-xs font-black uppercase text-slate-950 cursor-pointer"
                  >
                    <Coins className="h-3.5 w-3.5" /> Unlock ({s.price_coins} Coins)
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Badges */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-black text-white flex items-center gap-2">
          <Award className="h-5 w-5 text-purple-400" /> Achievements (
          {data.achievements.filter((a) => a.earned_at).length}/{data.achievements.length})
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {data.achievements.map((b) => {
            const earned = Boolean(b.earned_at);
            return (
              <div
                key={b.id}
                className={`rounded-xl border p-4 space-y-1.5 ${
                  earned ? 'border-purple-400/50 bg-purple-500/10' : 'border-slate-800 bg-slate-950/60 opacity-55'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-[10px] uppercase text-purple-300">{b.rarity}</span>
                  {earned ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <Lock className="h-3.5 w-3.5 text-slate-500" />}
                </div>
                <h3 className="font-display text-sm font-bold text-white">{b.name}</h3>
                <p className="text-xs text-slate-300">{b.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <CertificateModal certificate={activeCert} playerName={u.display_name} onClose={() => setActiveCert(null)} />
    </div>
  );
};
