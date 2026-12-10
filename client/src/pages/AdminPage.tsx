import React, { useEffect, useState, useCallback } from 'react';
import {
  ShieldAlert,
  BookOpen,
  Gamepad2,
  Code2,
  ClipboardCheck,
  Users,
  MessageSquareHeart,
  Share2,
  CheckCircle2,
  Trash2,
  Plus,
  Edit3,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

interface AdminOverview {
  stats: {
    totalStudents: number;
    totalLessons: number;
    totalGames: number;
    totalProblems: number;
    totalAssessQs: number;
    totalReferrals: number;
    totalFeedback: number;
    avgRating: number;
  };
  levels: Array<{ id: number; world_name: string; title: string }>;
  courseCompletion: Array<{
    id: number;
    title: string;
    world_name: string;
    enrolled_count: number;
    completed_count: number;
    avg_score: number | null;
  }>;
}

export const AdminPage: React.FC = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState<'lessons' | 'games' | 'problems' | 'assessments' | 'students' | 'referrals' | 'feedback'>('lessons');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [selectedLevelId, setSelectedLevelId] = useState<string>('');
  const [notice, setNotice] = useState<string | null>(null);

  const [lessons, setLessons] = useState<Array<Record<string, unknown>>>([]);
  const [games, setGames] = useState<Array<Record<string, unknown>>>([]);
  const [problems, setProblems] = useState<Array<Record<string, unknown>>>([]);
  const [assessQs, setAssessQs] = useState<Array<Record<string, unknown>>>([]);
  const [students, setStudents] = useState<Array<Record<string, unknown>>>([]);
  const [referrals, setReferrals] = useState<Array<Record<string, unknown>>>([]);
  const [feedbackData, setFeedbackData] = useState<{
    summary: Record<string, number>;
    difficultTopics: Array<{ topic_name: string; feedback_count: number; avg_rating: number }>;
    items: Array<Record<string, unknown>>;
  } | null>(null);

  // Add/Edit Lesson Form
  const [editingTopicId, setEditingTopicId] = useState<number | null>(null);
  const [lessonForm, setLessonForm] = useState({
    levelId: 1,
    topicName: '',
    definition: '',
    introduction: '',
    detailedExplanation: '',
    syntax: '',
    summary: '',
    videoUrl: '',
    visualMetaphor: '',
    sceneType: 'box_storage',
  });

  // Add Assessment Question Form
  const [assessForm, setAssessForm] = useState({
    levelId: 1,
    category: 'mcq',
    prompt: '',
    codeSnippet: '',
    optA: '',
    optB: '',
    optC: '',
    optD: '',
    correctAnswer: '',
    explanation: '',
  });

  const loadAll = useCallback(async () => {
    const q = selectedLevelId ? `?levelId=${selectedLevelId}` : '';
    const [ov, ls, gs, ps, aq, st, rf, fb] = await Promise.all([
      apiFetch<AdminOverview>('/api/admin/overview'),
      apiFetch<{ lessons: Array<Record<string, unknown>> }>(`/api/admin/lessons${q}`),
      apiFetch<{ games: Array<Record<string, unknown>> }>(`/api/admin/games${q}`),
      apiFetch<{ problems: Array<Record<string, unknown>> }>('/api/admin/problems'),
      apiFetch<{ questions: Array<Record<string, unknown>> }>(`/api/admin/assessments/questions${q}`),
      apiFetch<{ students: Array<Record<string, unknown>> }>('/api/admin/students'),
      apiFetch<{ referrals: Array<Record<string, unknown>> }>('/api/admin/referrals'),
      apiFetch<NonNullable<typeof feedbackData>>('/api/admin/feedback'),
    ]);
    setOverview(ov);
    setLessons(ls.lessons);
    setGames(gs.games);
    setProblems(ps.problems);
    setAssessQs(aq.questions);
    setStudents(st.students);
    setReferrals(rf.referrals);
    setFeedbackData(fb);
  }, [selectedLevelId]);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAll();
    }
  }, [user, loadAll]);

  if (user?.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-rose-400 mb-3" />
        <h1 className="font-display text-2xl font-black text-white">Admin Privileges Required</h1>
      </div>
    );
  }

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTopicId) {
      await apiFetch(`/api/admin/lessons/${editingTopicId}`, {
        method: 'PUT',
        body: JSON.stringify(lessonForm),
      });
      setNotice('Lesson, video & animation updated!');
    } else {
      await apiFetch('/api/admin/lessons', {
        method: 'POST',
        body: JSON.stringify(lessonForm),
      });
      setNotice('New lesson, normal video, and animated explanation added!');
    }
    setEditingTopicId(null);
    setLessonForm({
      levelId: 1,
      topicName: '',
      definition: '',
      introduction: '',
      detailedExplanation: '',
      syntax: '',
      summary: '',
      videoUrl: '',
      visualMetaphor: '',
      sceneType: 'box_storage',
    });
    await loadAll();
  };

  const handleAddAssessQ = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/assessments/questions', {
      method: 'POST',
      body: JSON.stringify({
        ...assessForm,
        options: [assessForm.optA, assessForm.optB, assessForm.optC, assessForm.optD],
      }),
    });
    setNotice('Assessment question added!');
    setAssessForm({
      levelId: 1,
      category: 'mcq',
      prompt: '',
      codeSnippet: '',
      optA: '',
      optB: '',
      optC: '',
      optD: '',
      correctAnswer: '',
      explanation: '',
    });
    await loadAll();
  };

  const handleGrantXp = async (uid: number) => {
    await apiFetch(`/api/admin/students/${uid}/reward`, {
      method: 'POST',
      body: JSON.stringify({ xpDelta: 100, coinsDelta: 50, reason: 'Admin bonus' }),
    });
    setNotice('Granted +100 XP & +50 Coins!');
    await loadAll();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-display text-xs font-bold uppercase tracking-[0.25em] text-orange-300">
            Code2Learn Command Center
          </p>
          <h1 className="font-display text-3xl font-black text-white">Administrator Dashboard</h1>
        </div>

        <select
          value={selectedLevelId}
          onChange={(e) => setSelectedLevelId(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-bold text-white"
        >
          <option value="">All 9 Difficulty Levels</option>
          {overview?.levels.map((l) => (
            <option key={l.id} value={l.id}>
              {l.world_name} — {l.title}
            </option>
          ))}
        </select>
      </div>

      {/* Overview Stats */}
      {overview && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { label: 'Students', val: overview.stats.totalStudents, c: 'text-cyan-300' },
            { label: 'Lessons', val: overview.stats.totalLessons, c: 'text-blue-300' },
            { label: 'Games', val: overview.stats.totalGames, c: 'text-orange-300' },
            { label: 'Problems', val: overview.stats.totalProblems, c: 'text-emerald-300' },
            { label: 'Assess Qs', val: overview.stats.totalAssessQs, c: 'text-purple-300' },
            { label: 'Referrals', val: overview.stats.totalReferrals, c: 'text-amber-300' },
            { label: 'Feedback', val: overview.stats.totalFeedback, c: 'text-pink-300' },
            { label: 'Avg Rating', val: `${overview.stats.avgRating}★`, c: 'text-yellow-300' },
          ].map((s) => (
            <div key={s.label} className="glow-card rounded-xl p-3">
              <p className="text-[10px] uppercase font-bold text-slate-400">{s.label}</p>
              <p className={`font-display text-xl font-black ${s.c}`}>{s.val}</p>
            </div>
          ))}
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-sm font-semibold text-emerald-200">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}

      {/* Admin Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'lessons', label: 'Lessons & Videos', icon: BookOpen },
          { key: 'games', label: '15 Games / Level', icon: Gamepad2 },
          { key: 'problems', label: 'Coding Problems', icon: Code2 },
          { key: 'assessments', label: 'Assessments', icon: ClipboardCheck },
          { key: 'students', label: 'Students & Completion', icon: Users },
          { key: 'referrals', label: 'Referrals', icon: Share2 },
          { key: 'feedback', label: 'Honest Feedback', icon: MessageSquareHeart },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key as typeof tab)}
              className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 font-display text-xs font-bold uppercase cursor-pointer ${
                tab === t.key
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB: LESSONS & VIDEOS */}
      {tab === 'lessons' && (
        <div className="space-y-6">
          <form onSubmit={handleSaveLesson} className="glow-card rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-cyan-400" />
              {editingTopicId ? `Edit Topic #${editingTopicId}` : 'Add New Lesson + Normal & Animated Videos'}
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <select
                value={lessonForm.levelId}
                onChange={(e) => setLessonForm({ ...lessonForm, levelId: Number(e.target.value) })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              >
                {overview?.levels.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.world_name} — {l.title}
                  </option>
                ))}
              </select>
              <input
                required
                placeholder="Topic Name"
                value={lessonForm.topicName}
                onChange={(e) => setLessonForm({ ...lessonForm, topicName: e.target.value })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <input
                placeholder="Normal Video MP4/WebM URL (optional)"
                value={lessonForm.videoUrl}
                onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
            </div>
            <input
              required
              placeholder="Definition"
              value={lessonForm.definition}
              onChange={(e) => setLessonForm({ ...lessonForm, definition: e.target.value })}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
            <textarea
              rows={2}
              placeholder="Detailed Explanation"
              value={lessonForm.detailedExplanation}
              onChange={(e) => setLessonForm({ ...lessonForm, detailedExplanation: e.target.value })}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                placeholder="Syntax Snippet"
                value={lessonForm.syntax}
                onChange={(e) => setLessonForm({ ...lessonForm, syntax: e.target.value })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-emerald-300"
              />
              <input
                placeholder="Animated Visual Metaphor"
                value={lessonForm.visualMetaphor}
                onChange={(e) => setLessonForm({ ...lessonForm, visualMetaphor: e.target.value })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-purple-200"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2 font-display text-xs font-black uppercase text-white cursor-pointer"
            >
              {editingTopicId ? 'Update Lesson & Videos' : 'Save Lesson & Videos'}
            </button>
          </form>

          <div className="glow-card rounded-2xl p-5 space-y-2 max-h-[480px] overflow-y-auto">
            {lessons.map((l) => (
              <div
                key={Number(l.topic_id)}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/75 p-3.5 text-xs"
              >
                <div>
                  <span className="font-bold text-cyan-300">{String(l.world_name)}</span> •{' '}
                  <span className="text-purple-300">{String(l.level_title)}</span>
                  <h3 className="font-display text-sm font-bold text-white">{String(l.topic_name)}</h3>
                  <p className="text-slate-400">{String(l.definition).slice(0, 95)}...</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditingTopicId(Number(l.topic_id));
                      setLessonForm({
                        levelId: Number(l.difficulty_level_id),
                        topicName: String(l.topic_name),
                        definition: String(l.definition),
                        introduction: String(l.introduction),
                        detailedExplanation: String(l.detailed_explanation),
                        syntax: String(l.syntax),
                        summary: String(l.summary),
                        videoUrl: String(l.video_url || ''),
                        visualMetaphor: String(l.visual_metaphor || ''),
                        sceneType: String(l.scene_type || 'box_storage'),
                      });
                    }}
                    className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-cyan-300 cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={async () => {
                      await apiFetch(`/api/admin/lessons/${l.topic_id}`, { method: 'DELETE' });
                      loadAll();
                    }}
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: GAMES */}
      {tab === 'games' && (
        <div className="glow-card rounded-2xl p-5 space-y-2 max-h-[560px] overflow-y-auto">
          <h2 className="font-display text-base font-bold text-white mb-2">
            Gaming Challenges ({games.length} total — 15 per level)
          </h2>
          {games.map((g) => (
            <div key={Number(g.id)} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/75 p-3 text-xs">
              <div>
                <span className="text-orange-300 font-bold">#{String(g.game_number)} {String(g.title)}</span> •{' '}
                <span className="text-slate-400">{String(g.world_name)} / {String(g.level_title)}</span>
                <p className="text-slate-400 mt-0.5">{String(g.instructions)}</p>
              </div>
              <span className="font-display font-bold text-cyan-300">
                +{String(g.xp_reward)} XP / +{String(g.coin_reward)}C
              </span>
            </div>
          ))}
        </div>
      )}

      {/* TAB: CODING PROBLEMS */}
      {tab === 'problems' && (
        <div className="glow-card rounded-2xl p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-white">
            Coding Practice Problems ({problems.length} total — 2 per level)
          </h2>
          {problems.map((p) => (
            <div key={Number(p.id)} className="rounded-xl border border-slate-800 bg-slate-900/75 p-4 text-xs space-y-1">
              <div className="flex justify-between font-bold">
                <span className="text-emerald-300">{String(p.world_name)} — {String(p.level_title)}</span>
                <span className="text-cyan-300">+{String(p.xp_reward)} XP</span>
              </div>
              <h3 className="font-display text-sm font-bold text-white">
                Problem {String(p.problem_number)}: {String(p.title)}
              </h3>
              <p className="text-slate-300">{String(p.description)}</p>
            </div>
          ))}
        </div>
      )}

      {/* TAB: ASSESSMENTS */}
      {tab === 'assessments' && (
        <div className="space-y-6">
          <form onSubmit={handleAddAssessQ} className="glow-card rounded-2xl p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-white">Add Assessment Question</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={assessForm.levelId}
                onChange={(e) => setAssessForm({ ...assessForm, levelId: Number(e.target.value) })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              >
                {overview?.levels.map((l) => (
                  <option key={l.id} value={l.id}>{l.world_name} — {l.title}</option>
                ))}
              </select>
              <select
                value={assessForm.category}
                onChange={(e) => setAssessForm({ ...assessForm, category: e.target.value })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              >
                <option value="mcq">MCQ</option>
                <option value="output">Predict Output</option>
                <option value="error">Find Error</option>
                <option value="conceptual">Conceptual</option>
              </select>
            </div>
            <input
              required
              placeholder="Question Prompt"
              value={assessForm.prompt}
              onChange={(e) => setAssessForm({ ...assessForm, prompt: e.target.value })}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
            <div className="grid gap-2 sm:grid-cols-4">
              <input placeholder="Option A" value={assessForm.optA} onChange={(e) => setAssessForm({ ...assessForm, optA: e.target.value })} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" />
              <input placeholder="Option B" value={assessForm.optB} onChange={(e) => setAssessForm({ ...assessForm, optB: e.target.value })} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" />
              <input placeholder="Option C" value={assessForm.optC} onChange={(e) => setAssessForm({ ...assessForm, optC: e.target.value })} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" />
              <input placeholder="Option D" value={assessForm.optD} onChange={(e) => setAssessForm({ ...assessForm, optD: e.target.value })} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <input required placeholder="Exact Correct Answer" value={assessForm.correctAnswer} onChange={(e) => setAssessForm({ ...assessForm, correctAnswer: e.target.value })} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" />
              <input required placeholder="Explanation" value={assessForm.explanation} onChange={(e) => setAssessForm({ ...assessForm, explanation: e.target.value })} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" />
            </div>
            <button type="submit" className="rounded-xl bg-cyan-500 px-5 py-2 font-display text-xs font-black uppercase text-slate-950 cursor-pointer">
              Add Question
            </button>
          </form>

          <div className="glow-card rounded-2xl p-5 space-y-2 max-h-[420px] overflow-y-auto">
            <h3 className="font-display text-sm font-bold text-white">Assessment Questions ({assessQs.length})</h3>
            {assessQs.map((q) => (
              <div key={Number(q.id)} className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/75 p-3 text-xs">
                <div>
                  <span className="font-bold text-purple-300 uppercase">{String(q.category)}</span> •{' '}
                  <span className="text-cyan-300">{String(q.level_title)}</span>
                  <p className="text-white font-semibold mt-0.5">{String(q.prompt)}</p>
                  <p className="text-emerald-300 font-mono">Ans: {String(q.correct_answer)}</p>
                </div>
                <button
                  onClick={async () => {
                    await apiFetch(`/api/admin/assessments/questions/${q.id}`, { method: 'DELETE' });
                    loadAll();
                  }}
                  className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: STUDENTS & COURSE COMPLETION */}
      {tab === 'students' && (
        <div className="space-y-6">
          <div className="glow-card rounded-2xl p-5">
            <h2 className="font-display text-base font-bold text-white mb-3">Course Completion Tracking</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {overview?.courseCompletion.map((cc) => (
                <div key={cc.id} className="rounded-xl border border-slate-800 bg-slate-900/75 p-3.5 text-xs">
                  <p className="text-cyan-300 font-bold">{cc.world_name}</p>
                  <p className="font-display font-bold text-white">{cc.title}</p>
                  <p className="text-slate-400 mt-1">
                    Completed: {cc.completed_count}/{cc.enrolled_count} • Avg Exam: {cc.avg_score ?? 0}%
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="glow-card rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/90 font-display uppercase text-slate-400">
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">XP / Level</th>
                  <th className="px-4 py-3">Coins</th>
                  <th className="px-4 py-3">Completed Levels</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {students.map((st) => (
                  <tr key={Number(st.id)}>
                    <td className="px-4 py-3 font-bold text-white">
                      {String(st.display_name)} <span className="text-slate-400 font-normal">@{String(st.username)}</span>
                    </td>
                    <td className="px-4 py-3 text-cyan-300 font-bold">{String(st.xp)} XP (LVL {String(st.level)})</td>
                    <td className="px-4 py-3 text-amber-300 font-bold">{String(st.coins)}</td>
                    <td className="px-4 py-3 text-emerald-300 font-bold">{String(st.completed_levels)} / 9</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleGrantXp(Number(st.id))}
                        className="rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-1 font-bold text-cyan-200 cursor-pointer"
                      >
                        +100 XP / +50C
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: REFERRALS */}
      {tab === 'referrals' && (
        <div className="glow-card rounded-2xl p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-white">Verified Referrals ({referrals.length})</h2>
          {referrals.map((r) => (
            <div key={Number(r.id)} className="flex justify-between rounded-xl border border-slate-800 bg-slate-900/75 p-3 text-xs">
              <span>
                <strong className="text-cyan-300">@{String(r.referrer_username)}</strong> invited{' '}
                <strong className="text-white">@{String(r.referred_username)}</strong> (Code: {String(r.referral_code)})
              </span>
              <span className="text-emerald-300 font-bold uppercase">{String(r.status)}</span>
            </div>
          ))}
        </div>
      )}

      {/* TAB: HONEST FEEDBACK ANALYTICS */}
      {tab === 'feedback' && feedbackData && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="glow-card rounded-xl p-4">
              <p className="text-xs uppercase text-slate-400">Average Rating</p>
              <p className="font-display text-2xl font-black text-amber-300">{feedbackData.summary.avg_rating || 0} / 5</p>
            </div>
            <div className="glow-card rounded-xl p-4">
              <p className="text-xs uppercase text-slate-400">Happy / Neutral / Unhappy</p>
              <p className="font-display text-lg font-black text-white">
                {feedbackData.summary.happy_count || 0} / {feedbackData.summary.neutral_count || 0} /{' '}
                {feedbackData.summary.unhappy_count || 0}
              </p>
            </div>
            <div className="glow-card rounded-xl p-4">
              <p className="text-xs uppercase text-slate-400">Videos Needing Work</p>
              <p className="font-display text-2xl font-black text-orange-300">{feedbackData.summary.video_needs_work || 0}</p>
            </div>
            <div className="glow-card rounded-xl p-4">
              <p className="text-xs uppercase text-slate-400">Topics Not Understood</p>
              <p className="font-display text-2xl font-black text-rose-300">{feedbackData.summary.not_understood_count || 0}</p>
            </div>
            <div className="glow-card rounded-xl p-4">
              <p className="text-xs uppercase text-slate-400">Total Responses</p>
              <p className="font-display text-2xl font-black text-cyan-300">{feedbackData.summary.total || 0}</p>
            </div>
          </div>

          {feedbackData.difficultTopics.length > 0 && (
            <div className="glow-card rounded-2xl p-5 space-y-2">
              <h3 className="font-display text-sm font-bold text-rose-300 uppercase">Difficult Topics Identified</h3>
              {feedbackData.difficultTopics.map((dt) => (
                <div key={dt.topic_name} className="flex justify-between text-xs border-b border-slate-800 pb-2">
                  <span className="text-white font-bold">{dt.topic_name}</span>
                  <span className="text-amber-300">{dt.avg_rating}★ ({dt.feedback_count} reviews)</span>
                </div>
              ))}
            </div>
          )}

          <div className="glow-card rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-white uppercase">Student Feedback &amp; Suggestions</h3>
            {feedbackData.items.length === 0 ? (
              <p className="text-xs text-slate-400">No student feedback submitted yet.</p>
            ) : (
              feedbackData.items.map((f) => (
                <div key={Number(f.id)} className="rounded-xl border border-slate-800 bg-slate-900/75 p-4 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="font-bold text-cyan-300">
                      {f.is_anonymous ? 'Anonymous Student' : `@${String(f.username || 'student')}`} •{' '}
                      {String(f.target_type).toUpperCase()} {f.topic_name ? `(${String(f.topic_name)})` : ''}
                    </span>
                    <span className="text-amber-300 font-bold">{String(f.rating)}★ ({String(f.reaction)})</span>
                  </div>
                  {f.difficulty_faced ? <p className="text-orange-200">Difficulty: {String(f.difficulty_faced)}</p> : null}
                  {f.suggestions ? <p className="text-slate-300">Suggestion: {String(f.suggestions)}</p> : null}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
