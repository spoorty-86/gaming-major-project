import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Swords, UserPlus, LogIn, ShieldCheck, AlertCircle, Gift } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AuthPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const refFromUrl = (searchParams.get('ref') || '').trim().toUpperCase();
  const isRegisterRoute = location.pathname === '/register' || searchParams.get('mode') === 'register' || Boolean(refFromUrl);

  const [mode, setMode] = useState<'login' | 'register'>(isRegisterRoute ? 'register' : 'login');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState(refFromUrl);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { user, login, register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (refFromUrl) {
      setMode('register');
      setReferralCode(refFromUrl);
    }
  }, [refFromUrl]);

  useEffect(() => {
    if (user) {
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const loggedUser = await login(username, password);
        navigate(loggedUser.role === 'admin' ? '/admin' : '/dashboard');
      } else {
        const res = await register(username, password, displayName || username, email, referralCode);
        navigate(res.user.role === 'admin' ? '/admin' : '/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-70px)] cyber-grid-bg flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md glow-card rounded-2xl p-7 space-y-5"
      >
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/50 bg-cyan-500/15 text-cyan-300">
            <Swords className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-black text-white">
            {mode === 'login' ? 'OPERATIVE LOGIN' : 'CREATE YOUR ACCOUNT'}
          </h1>
          <p className="mt-1 text-xs text-slate-400">Learn It. Play It. Code It. Master It.</p>
        </div>

        {mode === 'register' && referralCode && (
          <div className="flex items-center gap-2.5 rounded-xl border border-amber-400/40 bg-amber-500/15 px-4 py-3 text-xs font-semibold text-amber-200">
            <Gift className="h-4 w-4 shrink-0 text-amber-300" />
            <span>
              Referral code <strong>{referralCode}</strong> captured! You&apos;ll receive <strong>+50 Welcome Coins</strong>.
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-900/90 p-1 border border-slate-800">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`flex items-center justify-center gap-2 rounded-lg py-2.5 font-display text-xs font-bold uppercase cursor-pointer ${
              mode === 'login' ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40' : 'text-slate-400'
            }`}
          >
            <LogIn className="h-3.5 w-3.5" /> Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`flex items-center justify-center gap-2 rounded-lg py-2.5 font-display text-xs font-bold uppercase cursor-pointer ${
              mode === 'register' ? 'bg-purple-500/20 text-purple-200 border border-purple-400/40' : 'text-slate-400'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" /> Register
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-300 mb-1">Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. spoorthi_dev"
              className="w-full rounded-xl border border-slate-700 bg-[#050914] px-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>

          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-300 mb-1">Display Name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Spoorthi"
                  className="w-full rounded-xl border border-slate-700 bg-[#050914] px-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-300 mb-1">Email (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-700 bg-[#050914] px-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-slate-300 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-xl border border-slate-700 bg-[#050914] px-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
                Friend Referral Code (Optional)
              </label>
              <input
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                placeholder="e.g. C2L-SPOORTHI25"
                className="w-full rounded-xl border border-slate-700 bg-[#050914] px-4 py-2.5 font-mono text-sm text-amber-300 focus:border-amber-400 focus:outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 py-3 font-display text-sm font-black uppercase tracking-wider text-white cursor-pointer"
          >
            {submitting ? 'Authenticating...' : mode === 'login' ? 'Enter Code2Learn' : 'Register & Claim Starter Coins'}
          </button>
        </form>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-400">
            <ShieldCheck className="h-4 w-4 text-cyan-400" /> Demo Accounts
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setUsername('demo_student');
                setPassword('student123');
              }}
              className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 cursor-pointer"
            >
              Student (demo_student)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setUsername('admin');
                setPassword('admin123');
              }}
              className="rounded-lg border border-orange-500/30 bg-orange-500/10 px-3 py-1.5 text-xs font-semibold text-orange-200 cursor-pointer"
            >
              Admin (admin)
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
