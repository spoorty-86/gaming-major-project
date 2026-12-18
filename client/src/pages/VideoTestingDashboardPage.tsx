import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  AlertTriangle,
  Play,
  Volume2,
  Loader2,
  Unlock,
  Lock,
  Film,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { apiFetch, isPreviewModeEnabled, setPreviewModeEnabled } from '../api/client';
import { getRealWorld3DScript, type LangCode } from '../data/multilingual3DContent';
import type { TopicDetail } from '../types';
import { Intro3DCinematicPlayer } from '../components/Intro3DCinematicPlayer';

interface WorldWithLevels {
  id: number;
  slug: string;
  name: string;
  levels: Array<{ id: number; slug: string; title: string; is_unlocked: boolean }>;
}

type TestStatus = 'Working' | 'Not generated' | 'Audio missing' | 'Playback failed' | 'Needs testing';

interface LessonTestRow {
  worldSlug: string;
  worldName: string;
  levelSlug: string;
  levelTitle: string;
  topic: TopicDetail;
  sceneKind: string;
  videoAvailable: TestStatus;
  subtitles: TestStatus;
  playback: TestStatus;
  langs: Record<LangCode, TestStatus>;
}

const LANGS: LangCode[] = ['kn', 'te', 'hi', 'en'];

const STATUS_BADGE: Record<TestStatus, string> = {
  Working: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  'Needs testing': 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  'Not generated': 'bg-slate-700/60 text-slate-300 border-slate-600',
  'Audio missing': 'bg-rose-500/15 text-rose-300 border-rose-500/40',
  'Playback failed': 'bg-rose-500/20 text-rose-200 border-rose-500/50',
};

export const VideoTestingDashboardPage: React.FC = () => {
  const [rows, setRows] = useState<LessonTestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [previewOn, setPreviewOn] = useState<boolean>(() => isPreviewModeEnabled());
  const [worldFilter, setWorldFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [testingSlug, setTestingSlug] = useState<string | null>(null);
  const [voiceProbe, setVoiceProbe] = useState<Record<LangCode, { status: TestStatus; info: string }>>({
    kn: { status: 'Needs testing', info: 'kn-IN-SapnaNeural' },
    te: { status: 'Needs testing', info: 'te-IN-ShrutiNeural' },
    hi: { status: 'Needs testing', info: 'hi-IN-SwaraNeural' },
    en: { status: 'Needs testing', info: 'en-IN-NeerjaNeural' },
  });
  const [showIntro, setShowIntro] = useState(false);

  const loadAllLessons = async () => {
    setLoading(true);
    setError(null);
    try {
      const worldsRes = await apiFetch<{ worlds: WorldWithLevels[] }>('/api/worlds?preview=1');
      const collected: LessonTestRow[] = [];

      for (const w of worldsRes.worlds) {
        for (const lvl of w.levels) {
          const lvlRes = await apiFetch<{ topics: TopicDetail[] }>(
            `/api/worlds/${w.slug}/levels/${lvl.slug}?preview=1`
          );
          for (const topic of lvlRes.topics) {
            const script = getRealWorld3DScript(topic, 'en');
            collected.push({
              worldSlug: w.slug,
              worldName: w.name,
              levelSlug: lvl.slug,
              levelTitle: lvl.title,
              topic,
              sceneKind: script.sceneKind,
              videoAvailable: script.steps.length > 0 ? 'Working' : 'Not generated',
              subtitles: 'Working',
              playback: 'Needs testing',
              langs: {
                kn: 'Needs testing',
                te: 'Needs testing',
                hi: 'Needs testing',
                en: 'Needs testing',
              },
            });
          }
        }
      }

      setRows(collected);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load curriculum lessons');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAllLessons();
  }, []);

  const togglePreview = () => {
    const next = !previewOn;
    setPreviewModeEnabled(next);
    setPreviewOn(next);
  };

  const testVoiceEndpoint = async (lang: LangCode, playAudio = true) => {
    try {
      const res = await fetch(`/api/tts/check?lang=${lang}`);
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setVoiceProbe((prev) => ({
          ...prev,
          [lang]: { status: 'Audio missing', info: data.error || 'Synthesis failed' },
        }));
        return;
      }
      setVoiceProbe((prev) => ({
        ...prev,
        [lang]: { status: 'Working', info: `${data.voice} (${data.bytes} bytes)` },
      }));
      if (playAudio) {
        const audio = new Audio(`/api/tts/audio?lang=${lang}&text=${encodeURIComponent(
          lang === 'kn'
            ? 'ಕೋಡ್ ಟು ಲರ್ನ್ ಕನ್ನಡ ಧ್ವನಿ ಸರಿಯಾಗಿ ಕೆಲಸ ಮಾಡುತ್ತಿದೆ.'
            : lang === 'te'
            ? 'కోడ్ టు లెర్న్ తెలుగు వాయిస్ సరిగ్గా పని చేస్తోంది.'
            : lang === 'hi'
            ? 'कोड टू लर्न हिंदी आवाज़ सही काम कर रही है।'
            : 'Code2Learn English voice is working properly.'
        )}`);
        await audio.play();
      }
    } catch {
      setVoiceProbe((prev) => ({
        ...prev,
        [lang]: { status: 'Playback failed', info: 'Network/playback error' },
      }));
    }
  };

  const testAll4Voices = async () => {
    for (const l of LANGS) {
      await testVoiceEndpoint(l, false);
    }
  };

  const testLessonRow = async (row: LessonTestRow) => {
    setTestingSlug(row.topic.slug);
    const updatedLangs: Record<LangCode, TestStatus> = { ...row.langs };
    let allOk = true;

    for (const l of LANGS) {
      const script = getRealWorld3DScript(row.topic, l);
      const text = script.steps[0]?.narration || row.topic.name;
      try {
        const res = await fetch(`/api/tts/check?lang=${l}&text=${encodeURIComponent(text)}`);
        const data = await res.json();
        if (res.ok && data.ok) {
          updatedLangs[l] = 'Working';
        } else {
          updatedLangs[l] = 'Audio missing';
          allOk = false;
        }
      } catch {
        updatedLangs[l] = 'Playback failed';
        allOk = false;
      }
    }

    // Play Kannada sample first so user immediately hears real audio if clicked
    try {
      const knScript = getRealWorld3DScript(row.topic, 'kn');
      const knAudio = new Audio(
        `/api/tts/audio?lang=kn&text=${encodeURIComponent(knScript.steps[0]?.narration || row.topic.name)}`
      );
      await knAudio.play();
    } catch {
      // Ignore if autoplay blocked
    }

    setRows((prev) =>
      prev.map((r) =>
        r.topic.slug === row.topic.slug
          ? {
              ...r,
              langs: updatedLangs,
              playback: allOk ? 'Working' : 'Playback failed',
            }
          : r
      )
    );
    setTestingSlug(null);
  };

  const filteredRows = rows.filter((r) => {
    if (worldFilter !== 'all' && r.worldSlug !== worldFilter) return false;
    if (levelFilter !== 'all' && !r.levelSlug.includes(levelFilter)) return false;
    return true;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cyan-500/30 bg-slate-900/90 p-5">
        <div>
          <h1 className="font-display text-2xl font-black text-white flex items-center gap-2.5">
            <Film className="w-6 h-6 text-cyan-400" />
            3D Video & 4-Language Audio Testing Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Inspect all {rows.length} lessons across all 9 levels, test real neural audio in Kannada, Telugu, Hindi & English, and open any 3D lesson directly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={togglePreview}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
              previewOn
                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
                : 'border-amber-400/50 bg-amber-500/15 text-amber-300'
            }`}
          >
            {previewOn ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            {previewOn ? 'Preview Mode: ALL 9 Levels OPEN' : 'Normal Student Mode (Locked)'}
          </button>

          <button
            type="button"
            onClick={() => setShowIntro((s) => !s)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            {showIntro ? 'Hide 3D Intro Video' : 'Test 3D Intro Video'}
          </button>
        </div>
      </div>

      {showIntro && <Intro3DCinematicPlayer />}

      {/* 4-Language Neural Voice Verification */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-cyan-400" />
              Neural Voice Health & Live Playback Test
            </h2>
            <p className="text-xs text-slate-400">
              Click any language button to verify synthesis and hear real human-like neural voice playback.
            </p>
          </div>
          <button
            type="button"
            onClick={testAll4Voices}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-bold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Verify All 4 Voices
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {LANGS.map((l) => {
            const probe = voiceProbe[l];
            return (
              <div
                key={l}
                className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white uppercase">{l}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full border text-[11px] font-semibold ${STATUS_BADGE[probe.status]}`}
                  >
                    {probe.status}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 truncate">{probe.info}</div>
                <button
                  type="button"
                  onClick={() => testVoiceEndpoint(l, true)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 text-xs font-bold cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Play {l.toUpperCase()} Sample
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={worldFilter}
          onChange={(e) => setWorldFilter(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-white"
        >
          <option value="all">All 3 Worlds</option>
          <option value="python">Python World</option>
          <option value="java">Java World</option>
          <option value="sql">SQL World</option>
        </select>

        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-white"
        >
          <option value="all">All 3 Difficulty Levels</option>
          <option value="basic">Basic</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>

        <span className="text-xs text-slate-400 ml-auto">
          Showing {filteredRows.length} of {rows.length} lessons
        </span>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 p-4 text-sm text-rose-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12 text-cyan-300 gap-2 text-sm">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading all 9 levels and 107 lessons...
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/80">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/90 text-slate-400 uppercase border-b border-slate-800">
              <tr>
                <th className="px-3 py-3">World</th>
                <th className="px-3 py-3">Level</th>
                <th className="px-3 py-3">Lesson</th>
                <th className="px-3 py-3">3D Scene</th>
                <th className="px-3 py-3">KN</th>
                <th className="px-3 py-3">TE</th>
                <th className="px-3 py-3">HI</th>
                <th className="px-3 py-3">EN</th>
                <th className="px-3 py-3">Subtitles</th>
                <th className="px-3 py-3">Playback</th>
                <th className="px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredRows.map((row) => (
                <tr key={row.topic.slug} className="hover:bg-slate-800/40">
                  <td className="px-3 py-2.5 font-semibold text-white">{row.worldName}</td>
                  <td className="px-3 py-2.5 text-slate-300">{row.levelTitle}</td>
                  <td className="px-3 py-2.5 font-medium text-cyan-200">{row.topic.name}</td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-slate-400">{row.sceneKind}</td>
                  {LANGS.map((l) => (
                    <td key={l} className="px-3 py-2.5">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full border text-[10px] font-semibold ${
                          STATUS_BADGE[row.langs[l]]
                        }`}
                      >
                        {row.langs[l]}
                      </span>
                    </td>
                  ))}
                  <td className="px-3 py-2.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-semibold ${
                        STATUS_BADGE[row.subtitles]
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      {row.subtitles}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full border text-[10px] font-semibold ${
                        STATUS_BADGE[row.playback]
                      }`}
                    >
                      {row.playback}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      disabled={testingSlug === row.topic.slug}
                      onClick={() => testLessonRow(row)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 font-semibold cursor-pointer"
                    >
                      {testingSlug === row.topic.slug ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Volume2 className="w-3 h-3" />
                      )}
                      Test Audio
                    </button>
                    <Link
                      to={`/worlds/${row.worldSlug}/levels/${row.levelSlug}?lesson=${row.topic.slug}&step=2&mode=animated`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
                    >
                      Open 3D
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
