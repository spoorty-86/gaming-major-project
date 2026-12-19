import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Subtitles,
  Globe2,
  Sparkles,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Terminal,
  RefreshCw,
  Loader2,
  AlertTriangle,
  Music,
} from 'lucide-react';
import type { TopicDetail } from '../types';
import {
  LANGUAGES,
  getRealWorld3DScript,
  type LangCode,
} from '../data/multilingual3DContent';
import { RealWorld3DScene, type SceneInteractionEvent } from './RealWorld3DScene';
import { AptitudeMotionGraphicsScene } from './AptitudeMotionGraphicsScene';

interface AnimatedExplanationPlayerProps {
  topic: TopicDetail;
  watched: boolean;
  onMarkWatched: () => void;
  onPrevLesson?: () => void;
  onNextLesson?: () => void;
}

const LANG_ORDER: LangCode[] = ['en', 'kn', 'te', 'hi'];
const SPEEDS = [0.75, 1, 1.25, 1.5];

export function buildNeuralTtsUrl(lang: LangCode, text: string): string {
  const params = new URLSearchParams({ lang, text });
  return `/api/tts/audio?${params.toString()}`;
}

const audioBlobCache = new Map<string, string>();
const audioBlobInFlight = new Map<string, Promise<string>>();

export async function fetchBufferedTtsBlobUrl(lang: LangCode, text: string): Promise<string> {
  const key = `${lang}|${text}`;
  const cached = audioBlobCache.get(key);
  if (cached) return cached;

  let pending = audioBlobInFlight.get(key);
  if (!pending) {
    pending = (async () => {
      const url = buildNeuralTtsUrl(lang, text);
      const res = await fetch(url);
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload.error || `HTTP ${res.status}`);
      }
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      audioBlobCache.set(key, objUrl);
      return objUrl;
    })().finally(() => {
      audioBlobInFlight.delete(key);
    });
    audioBlobInFlight.set(key, pending);
  }
  return pending;
}

export function prefetchSceneAudios(lang: LangCode, narrations: string[]): void {
  narrations.forEach((txt) => {
    if (txt.trim()) {
      void fetchBufferedTtsBlobUrl(lang, txt).catch(() => {});
    }
  });
}

export const AnimatedExplanationPlayer: React.FC<AnimatedExplanationPlayerProps> = ({
  topic,
  watched,
  onMarkWatched,
  onPrevLesson,
  onNextLesson,
}) => {
  const [lang, setLang] = useState<LangCode>('en');
  const [hasStarted, setHasStarted] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [volume, setVolume] = useState<number>(0.9);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [showSubtitles, setShowSubtitles] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [interactMsg, setInteractMsg] = useState<string | null>(null);
  const [selectedQuizOption, setSelectedQuizOption] = useState<string | null>(null);
  const [quizChecked, setQuizChecked] = useState<boolean>(false);

  // Real audio state
  const [audioLoading, setAudioLoading] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [audioNonce, setAudioNonce] = useState<number>(0);
  const [bgmEnabled, setBgmEnabled] = useState<boolean>(false);

  const playerRootRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const bgmCtxRef = useRef<AudioContext | null>(null);
  const bgmGainRef = useRef<GainNode | null>(null);

  const script = useMemo(() => getRealWorld3DScript(topic, lang), [topic, lang]);
  const ui = LANGUAGES[lang];
  const steps = script.steps;
  const activeStep = steps[Math.min(stepIndex, steps.length - 1)];
  const totalSteps = steps.length;
  const progressPct = totalSteps > 0 ? Math.round(((stepIndex + 1) / totalSteps) * 100) : 0;

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.oncanplay = null;
      audioRef.current.pause();
      audioRef.current.src = '';
    }
  }, []);

  // Reset state when topic changes
  useEffect(() => {
    stopAudio();
    setHasStarted(false);
    setStepIndex(0);
    setIsPlaying(false);
    setInteractMsg(null);
    setSelectedQuizOption(null);
    setQuizChecked(false);
    setAudioError(null);
    setAudioLoading(false);
  }, [topic.id, stopAudio]);

  // Ambient soft Web Audio background pad when toggled
  useEffect(() => {
    if (!bgmEnabled || !hasStarted || !isPlaying || isMuted) {
      if (bgmGainRef.current && bgmCtxRef.current) {
        bgmGainRef.current.gain.setTargetAtTime(0, bgmCtxRef.current.currentTime, 0.2);
      }
      return;
    }

    try {
      if (!bgmCtxRef.current) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.value = 174.61; // F3 warm pad
        osc2.frequency.value = 261.63; // C4 fifth
        gain.gain.value = 0.025;
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        osc1.start();
        osc2.start();
        bgmCtxRef.current = ctx;
        bgmGainRef.current = gain;
      } else if (bgmCtxRef.current.state === 'suspended') {
        void bgmCtxRef.current.resume();
      }
      if (bgmGainRef.current && bgmCtxRef.current) {
        bgmGainRef.current.gain.setTargetAtTime(0.025 * volume, bgmCtxRef.current.currentTime, 0.2);
      }
    } catch {
      // Ignore Web Audio restriction
    }
  }, [bgmEnabled, hasStarted, isPlaying, isMuted, volume]);

  // Cleanup audio & bgm on unmount
  useEffect(() => {
    return () => {
      stopAudio();
      if (bgmCtxRef.current) {
        void bgmCtxRef.current.close();
        bgmCtxRef.current = null;
      }
    };
  }, [stopAudio]);

  // Play fully-buffered neural MP3 for the active step & language (and prefetch upcoming steps)
  useEffect(() => {
    if (!hasStarted || !isPlaying || !activeStep) {
      if (audioRef.current && !isPlaying) {
        audioRef.current.pause();
      }
      return;
    }

    let cancelled = false;
    setAudioError(null);
    setAudioLoading(true);

    // Prefetch upcoming scene audios so transitions are instant with zero clipping
    prefetchSceneAudios(
      lang,
      steps.slice(stepIndex + 1, stepIndex + 4).map((s) => s.narration)
    );

    const audio = audioRef.current ?? new Audio();
    audioRef.current = audio;
    audio.pause();

    const advanceStep = () => {
      if (cancelled) return;
      if (stepIndex < totalSteps - 1) {
        setStepIndex((prev) => prev + 1);
      } else {
        setIsPlaying(false);
        if (!watched) {
          onMarkWatched();
        }
      }
    };

    void (async () => {
      try {
        const blobUrl = await fetchBufferedTtsBlobUrl(lang, activeStep.narration);
        if (cancelled) return;

        audio.src = blobUrl;
        audio.playbackRate = speed;
        audio.volume = isMuted ? 0 : volume;
        audio.muted = isMuted;

        audio.onended = () => {
          if (!cancelled) {
            window.setTimeout(advanceStep, 550);
          }
        };

        audio.onerror = () => {
          if (cancelled) return;
          setAudioLoading(false);
          setIsPlaying(false);
          setAudioError(
            `Audio playback error for ${ui.nativeName} (${ui.ttsLang}). Click Retry Audio.`
          );
        };

        await audio.play();
        if (!cancelled) setAudioLoading(false);
      } catch (err: unknown) {
        if (cancelled) return;
        setAudioLoading(false);
        setIsPlaying(false);
        const msg = err instanceof Error ? err.message : '';
        if (msg.toLowerCase().includes('interact') || msg.toLowerCase().includes('notallowed')) {
          setAudioError(
            `Browser blocked autoplay for ${ui.nativeName}. Click "Play" or "Retry Audio" to hear narration.`
          );
        } else {
          setAudioError(
            msg || `Could not load ${ui.nativeName} (${ui.ttsLang}) neural audio. Click Retry Audio.`
          );
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    hasStarted,
    isPlaying,
    stepIndex,
    totalSteps,
    lang,
    audioNonce,
    activeStep,
    steps,
    watched,
    onMarkWatched,
    ui.nativeName,
    ui.ttsLang,
  ]);

  // Live volume / speed updates without restarting the audio track
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
      audioRef.current.muted = isMuted;
      audioRef.current.playbackRate = speed;
    }
  }, [volume, isMuted, speed]);

  // Sync fullscreen state
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleStartWithLang = (chosenLang: LangCode) => {
    setLang(chosenLang);
    setHasStarted(true);
    setStepIndex(0);
    setAudioError(null);
    setIsPlaying(true);
    setAudioNonce((n) => n + 1);
  };

  const handleLanguageSwitch = (newLang: LangCode) => {
    setLang(newLang);
    setInteractMsg(null);
    setSelectedQuizOption(null);
    setQuizChecked(false);
    setAudioError(null);
    setAudioNonce((n) => n + 1);
  };

  const handleRestart = () => {
    setStepIndex(0);
    setAudioError(null);
    setIsPlaying(true);
    setAudioNonce((n) => n + 1);
    setInteractMsg(null);
  };

  const handleReplaySection = () => {
    setAudioError(null);
    setIsPlaying(true);
    setAudioNonce((n) => n + 1);
  };

  const handleToggleFullscreen = async () => {
    if (!playerRootRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await playerRootRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen rejection
    }
  };

  const handleSceneInteract = (ev: SceneInteractionEvent) => {
    setInteractMsg(ev.message);
    if (!isMuted && volume > 0) {
      const sfxAudio = new Audio(buildNeuralTtsUrl(lang, ev.message));
      sfxAudio.volume = volume;
      sfxAudio.playbackRate = speed;
      void sfxAudio.play().catch(() => {
        // Ignore if browser blocks secondary clip
      });
    }
  };

  const codeLines = useMemo(() => script.codeBlock.split('\n'), [script.codeBlock]);

  if (!hasStarted) {
    return (
      <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/95 p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-cyan-500/15 text-cyan-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">{script.sceneTitle}</h3>
              <p className="text-xs text-slate-400">
                Natural Human Neural Voice • Interactive 3D Real-World Scene
              </p>
            </div>
          </div>
          {watched && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              Watched
            </span>
          )}
        </div>

        <p className="text-sm text-slate-300 mb-4">
          Select a language below to start the 3D animated real-world scene with natural neural human voice narration, matching subtitles, and synchronized code:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          {LANG_ORDER.map((code) => {
            const meta = LANGUAGES[code];
            const selected = lang === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  selected
                    ? 'border-cyan-400 bg-cyan-500/15 shadow-lg shadow-cyan-500/10'
                    : 'border-slate-700 bg-slate-800/70 hover:border-slate-500'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-base font-bold text-white">{meta.nativeName}</span>
                  <Globe2 className={`w-4 h-4 ${selected ? 'text-cyan-400' : 'text-slate-400'}`} />
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {meta.name} ({meta.ttsLang}) Neural Voice
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => handleStartWithLang(lang)}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold shadow-lg transition cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" />
          {ui.ui.startVideo} ({ui.nativeName})
        </button>
      </div>
    );
  }

  return (
    <div
      ref={playerRootRef}
      className={`rounded-2xl border border-slate-700/80 bg-slate-950 text-slate-100 shadow-2xl overflow-hidden ${
        isFullscreen ? 'p-4 overflow-y-auto' : ''
      }`}
    >
      {/* Top Player Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-900/90 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
              {script.sceneTitle}
            </h3>
            <p className="text-[11px] text-slate-400">{script.interactiveHint}</p>
          </div>
        </div>

        {/* Live 4-Language Switcher */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {LANG_ORDER.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => handleLanguageSwitch(code)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                lang === code
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {LANGUAGES[code].nativeName}
            </button>
          ))}
        </div>
      </div>

      {/* Audio Loading / Error Banners */}
      {audioLoading && (
        <div className="mx-4 mt-3 px-3.5 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-200 text-xs flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          Loading {ui.nativeName} ({ui.ttsLang}) neural voice narration...
        </div>
      )}

      {audioError && (
        <div className="mx-4 mt-3 px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{audioError}</span>
          </div>
          <button
            type="button"
            onClick={handleReplaySection}
            className="px-3 py-1 rounded-lg bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs cursor-pointer"
          >
            Retry Audio
          </button>
        </div>
      )}

      {/* Main 3D Stage + Synchronized Code */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4">
        {/* Left: 3D Scene + Subtitles */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="relative">
            {topic.slug.startsWith('apt-') && activeStep ? (
              <AptitudeMotionGraphicsScene
                topic={topic}
                stepIndex={stepIndex}
                activeStep={activeStep}
                isPlaying={isPlaying}
              />
            ) : (
              <RealWorld3DScene
                sceneKind={script.sceneKind}
                topicSlug={topic.slug}
                stepIndex={stepIndex}
                actionTag={activeStep?.actionTag || 'idle'}
                isPlaying={isPlaying}
                speed={speed}
                lang={lang}
                onInteract={handleSceneInteract}
              />
            )}

            {/* Step badge overlay */}
            <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-slate-900/85 border border-cyan-500/40 text-xs font-semibold text-cyan-300 shadow">
              {stepIndex + 1} / {totalSteps} • {activeStep?.label.replace(/^\d+\.\s*/, '')}
            </div>

            {/* Reference-style floating callout pill */}
            {activeStep?.pillText && (
              <div className="absolute top-12 left-1/2 -translate-x-1/2 pointer-events-none px-4 py-1.5 rounded-full bg-slate-950/90 border border-amber-400/70 text-amber-200 text-xs sm:text-sm font-bold shadow-xl backdrop-blur whitespace-nowrap">
                {activeStep.pillText}
              </div>
            )}

            {/* On-scene centered subtitle caption */}
            {showSubtitles && activeStep && (
              <div className="absolute bottom-3 left-3 right-3 pointer-events-none flex justify-center">
                <div className="px-4 py-2 rounded-xl bg-slate-950/85 backdrop-blur border border-white/15 text-center shadow-lg max-w-[95%]">
                  <p className="text-xs sm:text-sm font-semibold text-white drop-shadow">
                    {activeStep.subtitle}
                  </p>
                </div>
              </div>
            )}
          </div>

          {interactMsg && (
            <div className="px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs font-medium">
              {interactMsg}
            </div>
          )}
        </div>

        {/* Right: Synchronized Code (Programming) OR Active Scene Key Visual (Aptitude) */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          {topic.slug.startsWith('apt-') ? (
            <div className="rounded-xl border border-slate-700/80 bg-slate-900/95 p-4 flex-1 space-y-3 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 uppercase">
                  <Sparkles className="w-3.5 h-3.5" />
                  Scene Explanation
                </span>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 font-semibold">
                  {stepIndex + 1} / {totalSteps}
                </span>
              </div>
              <div className="rounded-xl border border-cyan-500/30 bg-slate-950/80 p-3.5 space-y-2">
                <div className="text-xs font-bold text-cyan-300 uppercase">
                  {activeStep?.label}
                </div>
                <p className="text-sm text-white leading-relaxed">
                  {activeStep?.subtitle}
                </p>
              </div>
              {activeStep?.outputText && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                  <div className="text-[10px] uppercase tracking-wider text-emerald-400 font-bold">
                    {ui.ui.outputLabel}
                  </div>
                  <div className="font-mono text-sm font-bold text-emerald-200 mt-0.5">
                    {activeStep.outputText}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-700/80 bg-[#121622] p-3.5 flex-1 shadow-xl">
              <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="inline-flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 ml-1">
                    <Terminal className="w-3.5 h-3.5" />
                    {ui.ui.codeSync}
                  </span>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 font-mono">
                  {activeStep?.codeHighlight}
                </span>
              </div>

              <pre className="text-xs sm:text-sm font-mono bg-slate-950 rounded-lg p-3 overflow-x-auto border border-slate-800/80 leading-relaxed">
                {codeLines.map((line, idx) => {
                  const highlight = activeStep?.codeHighlight?.trim();
                  const isActiveLine =
                    Boolean(highlight) &&
                    (line.includes(highlight) || highlight.includes(line.trim())) &&
                    line.trim().length > 0;
                  return (
                    <div
                      key={idx}
                      className={`px-2 py-0.5 rounded transition-colors ${
                        isActiveLine
                          ? 'bg-cyan-500/20 text-cyan-200 border-l-2 border-cyan-400'
                          : 'text-slate-300'
                      }`}
                    >
                      <span className="text-slate-600 select-none mr-3">{idx + 1}</span>
                      {line}
                    </div>
                  );
                })}
              </pre>

              {activeStep?.outputText && (
                <div className="mt-3 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                  <div className="text-[10px] uppercase tracking-wider text-emerald-400 font-bold">
                    {ui.ui.outputLabel}
                  </div>
                  <div className="font-mono text-xs sm:text-sm text-emerald-200 mt-0.5">
                    {activeStep.outputText}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Section Jump / Replay Pills */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-[11px] font-semibold text-slate-400 mb-2">
              {ui.ui.sectionsLabel}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {steps.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setStepIndex(idx);
                    setIsPlaying(true);
                    setAudioNonce((n) => n + 1);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                    idx === stepIndex
                      ? 'bg-cyan-500 text-slate-950 font-bold'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {idx + 1}. {s.label.replace(/^\d+\.\s*/, '')}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar + Video Controls */}
      <div className="px-4 pb-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="text-xs font-mono text-slate-400 w-10 text-right">{progressPct}%</span>
        </div>

        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs sm:text-sm transition cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
              {isPlaying ? ui.ui.pause : ui.ui.play}
            </button>

            <button
              type="button"
              onClick={handleReplaySection}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
              title="Replay narration for this step"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {ui.ui.replay}
            </button>

            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
              title="Restart explanation"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {ui.ui.restart}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Volume */}
            <div className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1.5 rounded-xl">
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                className="text-slate-300 hover:text-white cursor-pointer"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4 text-rose-400" />
                ) : (
                  <Volume2 className="w-4 h-4 text-cyan-400" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setVolume(val);
                  if (val > 0 && isMuted) setIsMuted(false);
                }}
                className="w-16 accent-cyan-400 cursor-pointer"
                aria-label="Volume"
              />
            </div>

            {/* Ambient Music Toggle */}
            <button
              type="button"
              onClick={() => setBgmEnabled((b) => !b)}
              className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                bgmEnabled
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                  : 'bg-slate-800 text-slate-400'
              }`}
              title="Toggle Soft Background Music"
            >
              <Music className="w-3.5 h-3.5" />
              BGM
            </button>

            {/* Playback Speed */}
            <div className="flex items-center gap-1 bg-slate-800/80 px-2 py-1 rounded-xl">
              {SPEEDS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpeed(sp)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    speed === sp
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>

            {/* Subtitles Toggle */}
            <button
              type="button"
              onClick={() => setShowSubtitles((s) => !s)}
              className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                showSubtitles
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-slate-800 text-slate-400'
              }`}
              title="Toggle Subtitles"
            >
              <Subtitles className="w-4 h-4" />
              CC
            </button>

            {/* Fullscreen Toggle */}
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition cursor-pointer"
              title={ui.ui.fullscreen}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Step-by-Step Story Walkthrough Cards (merged from Step-by-Step Video) */}
        <div className="pt-3 border-t border-slate-800/80">
          <div className="text-xs font-bold uppercase tracking-wider text-cyan-300 mb-2.5">
            Step-by-Step Real-World Story Breakdown
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {steps.map((s, idx) => {
              const active = idx === stepIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setStepIndex(idx);
                    setIsPlaying(true);
                    setAudioNonce((n) => n + 1);
                  }}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    active
                      ? 'border-cyan-400 bg-cyan-500/15 shadow-md'
                      : 'border-slate-800 bg-slate-900/70 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className={`text-[11px] font-bold ${active ? 'text-cyan-300' : 'text-slate-400'}`}>
                      Step {idx + 1}
                    </span>
                    <span className="text-[10px] font-mono text-amber-300 truncate max-w-[110px]">
                      {s.pillText}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-white line-clamp-1">
                    {s.label.replace(/^\d+\.\s*/, '')}
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                    {s.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Understanding Quiz + Prev / Next Video Navigation */}
        <div className="mt-4 pt-4 border-t border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-8 rounded-xl bg-slate-900/90 border border-slate-800 p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-purple-300 mb-2">
              <HelpCircle className="w-4 h-4" />
              {ui.ui.quizTitle}
            </div>
            <p className="text-sm font-medium text-white mb-2.5">{script.quiz.question}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {script.quiz.options.map((opt) => {
                const isSelected = selectedQuizOption === opt;
                const isCorrect = opt === script.quiz.correct;
                let cls = 'border-slate-700 bg-slate-800/70 text-slate-200 hover:border-slate-500';
                if (quizChecked) {
                  if (isCorrect) cls = 'border-emerald-500 bg-emerald-500/20 text-emerald-200';
                  else if (isSelected) cls = 'border-rose-500 bg-rose-500/20 text-rose-200';
                } else if (isSelected) {
                  cls = 'border-cyan-400 bg-cyan-500/15 text-white';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setSelectedQuizOption(opt);
                      setQuizChecked(true);
                    }}
                    className={`px-3 py-2 rounded-lg border text-left text-xs sm:text-sm transition cursor-pointer ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {quizChecked && (
              <p className="mt-2.5 text-xs text-slate-300 bg-slate-950/70 p-2.5 rounded-lg border border-slate-800">
                {script.quiz.explanation}
              </p>
            )}
          </div>

          <div className="lg:col-span-4 flex flex-col gap-2">
            {!watched ? (
              <button
                type="button"
                onClick={onMarkWatched}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold transition cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                {ui.ui.markComplete}
              </button>
            ) : (
              <div className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-sm font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                {ui.ui.completedLabel}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!onPrevLesson}
                onClick={onPrevLesson}
                className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 text-xs sm:text-sm font-semibold transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>
              <button
                type="button"
                disabled={!onNextLesson}
                onClick={onNextLesson}
                className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-cyan-300 text-xs sm:text-sm font-semibold transition cursor-pointer"
              >
                {ui.ui.nextLesson}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
