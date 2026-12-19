import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Swords, UserPlus, LogIn, ShieldCheck, AlertCircle, Gift, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../api/client';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (cfg: {
            client_id: string;
            callback: (resp: { credential?: string }) => void;
          }) => void;
          renderButton: (
            el: HTMLElement,
            opts: { theme?: string; size?: string; width?: number; text?: string; shape?: string }
          ) => void;
        };
      };
    };
  }
}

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
  const [googleClientId, setGoogleClientId] = useState<string | null>(
    (import.meta as unknown as { env?: { VITE_GOOGLE_CLIENT_ID?: string } }).env?.VITE_GOOGLE_CLIENT_ID || null
  );
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showClientIdBox, setShowClientIdBox] = useState(false);
  const [manualClientId, setManualClientId] = useState('');
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  const { user, login, register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!googleClientId) {
      apiFetch<{ enabled: boolean; clientId: string | null }>('/api/auth/google-config')
        .then((res) => {
          if (res.enabled && res.clientId) setGoogleClientId(res.clientId);
        })
        .catch(() => {});
    }
  }, [googleClientId]);

  useEffect(() => {
    if (!googleClientId || !googleBtnRef.current) return;

    const initGoogle = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response: { credential?: string }) => {
          if (!response.credential) {
            setError('Google Sign-In did not return a valid credential.');
            return;
          }
          setError(null);
          setGoogleLoading(true);
          try {
            const res = await loginWithGoogle(response.credential, referralCode);
            navigate(res.user.role === 'admin' ? '/admin' : '/dashboard');
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Google Sign-In failed.');
          } finally {
            setGoogleLoading(false);
          }
        },
      });
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 360,
        text: 'continue_with',
        shape: 'pill',
      });
    };

    if (window.google?.accounts?.id) {
      initGoogle();
      return;
    }

    const existingScript = document.getElementById('google-gsi-client');
    if (existingScript) {
      existingScript.addEventListener('load', initGoogle);
      return () => existingScript.removeEventListener('load', initGoogle);
    }

    const script = document.createElement('script');
    script.id = 'google-gsi-client';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initGoogle;
    document.head.appendChild(script);
  }, [googleClientId, loginWithGoogle, navigate, referralCode]);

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

        {/* Continue with Google OAuth */}
        <div className="space-y-2.5">
          <div className="relative flex items-center justify-center">
            <span className="h-px w-full bg-slate-800" />
            <span className="bg-slate-900 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">
              Or continue with
            </span>
            <span className="h-px w-full bg-slate-800" />
          </div>

          {googleLoading ? (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 py-3 text-xs font-semibold text-cyan-300">
              <Loader2 className="h-4 w-4 animate-spin" />
              Verifying Google Account...
            </div>
          ) : googleClientId ? (
            <div className="flex justify-center">
              <div ref={googleBtnRef} />
            </div>
          ) : (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setShowClientIdBox((v) => !v)}
                className="w-full flex items-center justify-center gap-3 rounded-xl border border-slate-700 bg-white py-2.5 px-4 text-sm font-bold text-slate-900 hover:bg-slate-100 transition cursor-pointer shadow-sm"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                </svg>
                Continue with Google
              </button>

              {showClientIdBox && (
                <div className="rounded-xl border border-cyan-500/35 bg-slate-900/90 p-3.5 space-y-2 text-xs">
                  <p className="font-bold text-cyan-300">Connect Your Google OAuth Client ID</p>
                  <p className="text-slate-400">
                    Google Sign-In requires a real Web Client ID from{' '}
                    <a
                      href="https://console.cloud.google.com/apis/credentials"
                      target="_blank"
                      rel="noreferrer"
                      className="text-cyan-300 underline"
                    >
                      Google Cloud Console
                    </a>{' '}
                    and <code className="text-amber-300">GOOGLE_CLIENT_ID=...</code> in your server <code className="text-amber-300">.env</code> file.
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={manualClientId}
                      onChange={(e) => setManualClientId(e.target.value)}
                      placeholder="123456-abc.apps.googleusercontent.com"
                      className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const clean = manualClientId.trim();
                        if (clean) setGoogleClientId(clean);
                      }}
                      className="rounded-lg bg-cyan-500 px-3 py-1.5 font-bold text-slate-950 cursor-pointer"
                    >
                      Load
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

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
