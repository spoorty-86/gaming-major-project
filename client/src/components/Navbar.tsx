import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Swords,
  LayoutDashboard,
  Globe,
  Trophy,
  User,
  UserPlus,
  ShieldAlert,
  LogOut,
  Coins,
  Zap,
  Menu,
  X,
  Film,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path: string) =>
    location.pathname === path || (path !== '/' && location.pathname.startsWith(path));

  const navLinks = user
    ? [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/worlds', label: 'Worlds', icon: Globe },
        { to: '/video-testing', label: '3D Videos', icon: Film },
        { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
        { to: '/invite', label: 'Invite Friends', icon: UserPlus },
        { to: '/profile', label: 'Profile', icon: User },
        ...(user.role === 'admin' ? [{ to: '/admin', label: 'Admin', icon: ShieldAlert }] : []),
      ]
    : [];

  return (
    <header className="sticky top-0 z-40 border-b border-cyan-500/20 bg-[#05070e]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-400/50 bg-gradient-to-br from-cyan-500/25 via-purple-600/25 to-orange-500/25 shadow-[0_0_18px_rgba(6,182,212,0.35)] group-hover:scale-105 transition">
            <Swords className="h-5 w-5 text-cyan-300" />
          </div>
          <div>
            <span className="font-display text-lg font-black tracking-wider text-white">
              CODE<span className="text-cyan-400">2</span>
              <span className="text-orange-400">LEARN</span>
            </span>
            <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400 -mt-1">
              Learn It • Play It • Code It
            </p>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-0.5">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/40 shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white border border-transparent'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/85 px-2.5 py-2 text-xs font-bold text-amber-300 hover:border-cyan-400/60 transition cursor-pointer"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Light/Dark Theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-600" />}
            <span className="hidden xl:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
          {user ? (
            <>
              <div className="hidden sm:flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 text-xs font-semibold">
                <span className="flex items-center gap-1 text-cyan-300">
                  <Zap className="h-3.5 w-3.5 text-cyan-400" />
                  {user.xp} XP
                </span>
                <span className="text-slate-600">|</span>
                <span className="flex items-center gap-1 text-amber-300">
                  <Coins className="h-3.5 w-3.5 text-amber-400" />
                  {user.coins}
                </span>
                <span className="text-slate-600">|</span>
                <span className="font-display text-[11px] text-purple-300">LVL {user.level}</span>
              </div>

              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="hidden lg:flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold uppercase tracking-wider text-rose-300 hover:bg-rose-500/20 transition cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Exit
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className="rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-4 py-2 font-display text-xs font-bold uppercase tracking-wider text-cyan-200 hover:bg-cyan-500/25 transition"
            >
              Login / Register
            </Link>
          )}

          {user && (
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          )}
        </div>
      </div>

      {user && mobileOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-[#070b17] px-4 py-3 space-y-1">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold ${
                  isActive(item.to) ? 'bg-cyan-500/15 text-cyan-300' : 'text-slate-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
          <button
            onClick={() => {
              setMobileOpen(false);
              logout();
              navigate('/');
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold text-rose-300"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      )}
    </header>
  );
};
