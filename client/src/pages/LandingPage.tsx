import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Play,
  Trees,
  Cpu,
  Database,
  BookOpen,
  Film,
  Gamepad2,
  Code2,
  ClipboardCheck,
  Users,
  ArrowRight,
  Sparkles,
  Brain,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Intro3DCinematicPlayer } from '../components/Intro3DCinematicPlayer';

export const LandingPage: React.FC = () => {
  const { user } = useAuth();

  const journey = [
    '1. Learn Concept',
    '2. Understand Concept',
    '3. Animated Video',
    '4. 15 Games',
    '5. Coding Practice',
    '6. 20-Q Assessment',
    '7. Earn XP & Badges',
    '8. Invite Friends',
  ];

  const worlds = [
    {
      title: 'WORLD 1: PYTHON',
      theme: 'Futuristic Jungle Survival',
      desc: 'Basic, Intermediate & Advanced Python — 36 topics from variables & loops to OOP, decorators, generators & multiprocessing.',
      color: 'from-emerald-500/20 to-cyan-500/10 border-emerald-400/40',
      badge: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/15',
      icon: Trees,
    },
    {
      title: 'WORLD 2: JAVA',
      theme: 'Futuristic Cyber City',
      desc: 'Basic, Intermediate & Advanced Java — 36 topics from JVM & arrays to Polymorphism, Collections, JDBC & Streams.',
      color: 'from-blue-500/20 to-purple-500/10 border-blue-400/40',
      badge: 'text-blue-300 border-blue-400/40 bg-blue-500/15',
      icon: Cpu,
    },
    {
      title: 'WORLD 3: SQL',
      theme: 'Underground Database Lab',
      desc: 'Basic, Intermediate & Advanced SQL — 35 topics from SELECT & JOINs to CTEs, Window Functions, Indexes & Transactions.',
      color: 'from-orange-500/20 to-rose-500/10 border-orange-400/40',
      badge: 'text-orange-300 border-orange-400/40 bg-orange-500/15',
      icon: Database,
    },
    {
      title: 'WORLD 4: APTITUDE',
      theme: '3D Brain Logic Arena',
      desc: '54 placement topics across Quantitative Aptitude, Logical Reasoning, Verbal Ability & Data Interpretation + Company Mocks.',
      color: 'from-pink-500/20 to-purple-500/10 border-pink-400/40',
      badge: 'text-pink-300 border-pink-400/40 bg-pink-500/15',
      icon: Brain,
    },
  ];

  return (
    <div className="relative overflow-hidden cyber-grid-bg">
      <div className="pointer-events-none absolute -top-36 left-1/4 h-96 w-96 rounded-full bg-cyan-500/15 blur-[130px]" />
      <div className="pointer-events-none absolute top-40 right-1/5 h-96 w-96 rounded-full bg-purple-600/15 blur-[140px]" />

      <section className="mx-auto max-w-7xl px-4 pt-16 pb-16 sm:px-6 lg:pt-20">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-cyan-300"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Learn It. Play It. Code It. Master It.
          </motion.div>

          <h1 className="font-display text-4xl font-black leading-[1.08] text-white sm:text-5xl lg:text-6xl">
            PLAY TO LEARN. LEARN TO CODE.{' '}
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
              CODE TO CONQUER!
            </span>
          </h1>

          <p className="mx-auto max-w-2xl text-lg text-slate-300 leading-relaxed">
            Code2Learn transforms Python, Java, and SQL into an interactive gaming universe. Master every topic with
            detailed lessons, normal &amp; animated video explanations, 15 educational games per level, live sandboxed
            coding problems, and 20-question mastery assessments.
          </p>

          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link
              to={user ? '/dashboard' : '/auth'}
              className="animate-neon-pulse hud-chamfer inline-flex items-center gap-2.5 bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 px-8 py-4 font-display text-sm font-black uppercase tracking-wider text-white hover:brightness-110 transition"
            >
              <Play className="h-4 w-4 fill-current" />
              {user ? 'Continue Learning' : 'Start Your Journey'}
            </Link>
            <Link
              to={user ? '/worlds' : '/register'}
              className="inline-flex items-center gap-2 rounded-xl border border-orange-400/50 bg-orange-500/10 px-6 py-4 font-display text-sm font-bold uppercase tracking-wider text-orange-300 hover:bg-orange-500/20 transition"
            >
              {user ? 'Explore 3 Worlds' : 'Create Free Account'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 8-Step Learning Journey */}
      <section className="border-y border-slate-800/80 bg-[#070b18]/90 py-5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-wrap justify-center gap-2 text-xs font-display font-bold">
          {journey.map((step) => (
            <span key={step} className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-cyan-200">
              {step}
            </span>
          ))}
        </div>
      </section>

      {/* Cinematic 3D Introduction Video */}
      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <Intro3DCinematicPlayer />
      </section>

      {/* 4 Worlds */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {worlds.map((w) => {
            const Icon = w.icon;
            return (
              <div key={w.title} className={`rounded-2xl border bg-gradient-to-br ${w.color} p-6 space-y-3`}>
                <span className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-bold ${w.badge}`}>
                  <Icon className="h-4 w-4" /> {w.theme}
                </span>
                <h2 className="font-display text-2xl font-black text-white">{w.title}</h2>
                <p className="text-sm text-slate-300 leading-relaxed">{w.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5 Compulsory Learning Sections */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <h2 className="text-center font-display text-2xl font-black text-white mb-8">
          5 Compulsory Sections in Every Difficulty Level
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {[
            { icon: BookOpen, title: '1. Learn Lesson', desc: 'In-depth explanations, syntax, mistakes & interview Q&A.' },
            { icon: Film, title: '2. Video & Animation', desc: 'Normal video + topic-specific animated explanations.' },
            { icon: Gamepad2, title: '3. 15 Games', desc: '3D Battle Royale, Race, Boss Battle, Maze & 11 more.' },
            { icon: Code2, title: '4. 2 Code Problems', desc: 'Live Python, Java 24 & SQL sandbox test-case judge.' },
            { icon: ClipboardCheck, title: '5. 20-Q Assessment', desc: '10 MCQ + 5 Output + 3 Error + 2 Conceptual (70% pass).' },
            { icon: Users, title: 'Invite & Compete', desc: 'Referral coins + Global, Friends, Weekly & World ranks.' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="glow-card rounded-2xl p-4 space-y-2">
                <Icon className="h-6 w-6 text-cyan-400" />
                <h3 className="font-display text-sm font-bold text-white">{item.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
