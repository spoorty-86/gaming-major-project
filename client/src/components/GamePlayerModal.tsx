import React, { useEffect, useState, useCallback } from 'react';
import {
  X,
  Trophy,
  Timer,
  Heart,
  Zap,
  Coins,
  CheckCircle2,
  XCircle,
  Volume2,
  VolumeX,
  Swords,
  Rocket,
  Shield,
  Skull,
  KeyRound,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { Arena3D } from './Arena3D';
import { RacingGameCanvas } from './games/RacingGameCanvas';
import { AdventureMazeCanvas } from './games/AdventureMazeCanvas';
import { RunnerGameCanvas } from './games/RunnerGameCanvas';
import { PuzzleGameCanvas } from './games/PuzzleGameCanvas';
import { PythonBattleArenaGame } from './games/pythonBasic/PythonBattleArenaGame';
import { FeaturesAsteroidBlasterGame } from './games/pythonBasic/FeaturesAsteroidBlasterGame';
import { InstallPipeBuilderGame } from './games/pythonBasic/InstallPipeBuilderGame';
import { VariablesBoxCollectorGame } from './games/pythonBasic/VariablesBoxCollectorGame';
import { DataTypesConveyorGame } from './games/pythonBasic/DataTypesConveyorGame';
import { OperatorsRacingGame } from './games/pythonBasic/OperatorsRacingGame';
import { IoSpaceMissionGame } from './games/pythonBasic/IoSpaceMissionGame';
import { ConditionalsGateDefenseGame } from './games/pythonBasic/ConditionalsGateDefenseGame';
import { LoopsEndlessRunnerGame } from './games/pythonBasic/LoopsEndlessRunnerGame';
import { BreakContinueLabyrinthGame } from './games/pythonBasic/BreakContinueLabyrinthGame';
import { ProblemSolvingBossBattleGame } from './games/pythonBasic/ProblemSolvingBossBattleGame';

interface GameQuestion {
  id: number;
  topicName: string;
  prompt: string;
  codeSnippet: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

interface MemoryPair {
  id: number;
  concept: string;
  match: string;
}

interface GameDetail {
  id: number;
  game_number: number;
  game_type: string;
  title: string;
  instructions: string;
  difficulty_setting: string;
  time_limit_sec: number;
  xp_reward: number;
  coin_reward: number;
  world_slug: 'python' | 'java' | 'sql';
  world_name: string;
  accent_color: string;
  level_title: string;
  payload: {
    mode: 'quiz' | 'memory';
    questions?: GameQuestion[];
    pairs?: MemoryPair[];
  };
}

interface GamePlayerModalProps {
  gameId: number | null;
  onClose: () => void;
  onCompleted: () => void;
}

export const GamePlayerModal: React.FC<GamePlayerModalProps> = ({ gameId, onClose, onCompleted }) => {
  const [game, setGame] = useState<GameDetail | null>(null);
  const [skin, setSkin] = useState({ primary_color: '#0ea5e9', secondary_color: '#1e293b', visor_color: '#38bdf8' });
  const [loading, setLoading] = useState(false);

  const [difficultyMode, setDifficultyMode] = useState<'Normal' | 'Hard'>('Normal');
  const [started, setStarted] = useState(false);
  const [manualPaused, setManualPaused] = useState(false);
  const [runNonce, setRunNonce] = useState(0);

  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [playerHp, setPlayerHp] = useState(100);
  const [timeLeft, setTimeLeft] = useState(90);
  const [muted, setMuted] = useState(false);

  // In-game question popup triggered by gameplay events
  const [questionPopupOpen, setQuestionPopupOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [finished, setFinished] = useState<{ passed: boolean; xp: number; coins: number } | null>(null);

  // Memory Match state
  const [selectedConcept, setSelectedConcept] = useState<number | null>(null);
  const [matchedIds, setMatchedIds] = useState<number[]>([]);
  const [shuffledMatches, setShuffledMatches] = useState<MemoryPair[]>([]);

  const playSfx = useCallback(
    (freq: number, endFreq: number, dur = 0.14) => {
      if (muted) return;
      try {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new Ctx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), ctx.currentTime + dur);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + dur);
      } catch {}
    },
    [muted]
  );

  const resetRunState = useCallback((g: GameDetail) => {
    setStarted(false);
    setManualPaused(false);
    setFinished(null);
    setFeedback(null);
    setQuestionPopupOpen(false);
    setQIdx(0);
    setScore(0);
    setLives(3);
    setPlayerHp(100);
    setTimeLeft(g.time_limit_sec);
    setMatchedIds([]);
    setSelectedConcept(null);
    setRunNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!gameId) {
      setGame(null);
      return;
    }
    setLoading(true);
    apiFetch<{ game: GameDetail; playerSkin?: typeof skin }>(`/api/games/${gameId}`)
      .then((res) => {
        setGame(res.game);
        if (res.playerSkin) setSkin(res.playerSkin);
        if (res.game.payload.mode === 'memory' && res.game.payload.pairs) {
          setShuffledMatches([...res.game.payload.pairs].sort((a, b) => a.match.localeCompare(b.match)));
        }
        resetRunState(res.game);
      })
      .finally(() => setLoading(false));
  }, [gameId, resetRunState]);

  const finishGame = useCallback(
    async (finalScore: number, maxScore: number) => {
      if (!game || finished) return;
      const elapsed = Math.max(1, game.time_limit_sec - timeLeft);
      const res = await apiFetch<{ passed: boolean; xpEarned: number; coinsEarned: number }>(
        `/api/games/${game.id}/submit`,
        {
          method: 'POST',
          body: JSON.stringify({ score: finalScore, maxScore, timeTakenSec: elapsed }),
        }
      );
      playSfx(res.passed ? 520 : 180, res.passed ? 980 : 80, 0.3);
      setFinished({ passed: res.passed, xp: res.xpEarned, coins: res.coinsEarned });
      onCompleted();
    },
    [game, finished, timeLeft, onCompleted, playSfx]
  );

  // Countdown timer (pauses when manualPaused or questionPopupOpen)
  useEffect(() => {
    if (!started || finished || manualPaused || questionPopupOpen || !game) return;
    if (timeLeft <= 0) {
      const maxS = game.payload.mode === 'memory' ? game.payload.pairs?.length || 5 : game.payload.questions?.length || 6;
      finishGame(score, maxS);
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [started, finished, manualPaused, questionPopupOpen, timeLeft, game, score, finishGame]);

  if (!gameId) return null;

  const questions = game?.payload.questions || [];
  const currentQ = questions[qIdx];
  const isPaused = manualPaused || questionPopupOpen || Boolean(finished);

  const handleGameplayTrigger = () => {
    if (questionPopupOpen || finished) return;
    playSfx(440, 880, 0.12);
    setFeedback(null);
    setQuestionPopupOpen(true);
  };

  const handlePenaltyHit = () => {
    if (questionPopupOpen || finished || manualPaused) return;
    playSfx(160, 60, 0.18);
    setPlayerHp((hp) => {
      const next = hp - 20;
      if (next <= 0) {
        setLives((l) => {
          const nl = l - 1;
          if (nl <= 0) {
            finishGame(score, questions.length);
            return 0;
          }
          return nl;
        });
        return 100;
      }
      return next;
    });
  };

  const handleAnswerQuestion = (opt: string) => {
    if (!currentQ || feedback) return;
    const ok = opt === currentQ.correctAnswer;
    const nextScore = ok ? score + 1 : score;
    const nextLives = ok ? lives : lives - 1;
    setScore(nextScore);
    setLives(nextLives);
    if (ok) {
      setPlayerHp((hp) => Math.min(100, hp + 15));
      playSfx(540, 920, 0.14);
    } else {
      playSfx(180, 70, 0.2);
    }

    setFeedback({
      ok,
      text: ok
        ? `Correct! +15 HP & Point Earned! ${currentQ.explanation}`
        : `Penalty (-1 Life)! Correct: ${currentQ.correctAnswer}. ${currentQ.explanation}`,
    });

    setTimeout(() => {
      setFeedback(null);
      setQuestionPopupOpen(false);
      if (nextLives <= 0 || qIdx + 1 >= questions.length) {
        finishGame(nextScore, questions.length);
      } else {
        setQIdx((i) => i + 1);
      }
    }, 1500);
  };

  const handleMemoryMatch = (matchId: number) => {
    if (selectedConcept === null || manualPaused) return;
    if (selectedConcept === matchId) {
      playSfx(520, 880, 0.12);
      const next = [...matchedIds, matchId];
      setMatchedIds(next);
      setScore(next.length);
      setSelectedConcept(null);
      const total = game?.payload.pairs?.length || 5;
      if (next.length >= total) {
        finishGame(total, total);
      }
    } else {
      playSfx(170, 80, 0.16);
      setLives((l) => {
        const nl = l - 1;
        if (nl <= 0) finishGame(matchedIds.length, game?.payload.pairs?.length || 5);
        return nl;
      });
      setSelectedConcept(null);
    }
  };

  const getGenreIcon = (type: string) => {
    if (type === 'coding_race' || type === 'time_attack') return Rocket;
    if (type === 'zombie_survival') return Skull;
    if (type === 'escape_room' || type === 'treasure_hunt' || type === 'coding_maze') return KeyRound;
    if (type === 'code_defender') return Shield;
    return Swords;
  };

  const GenreIcon = game ? getGenreIcon(game.game_type) : Swords;

  const renderPlayableGame = () => {
    if (!game) return null;

    if (game.payload.mode === 'memory' && game.payload.pairs) {
      return (
        <div className="space-y-4">
          <p className="text-sm text-slate-300">
            Click a <strong className="text-cyan-300">Concept Card</strong> on the left, then match it with its{' '}
            <strong className="text-purple-300">Definition / Output</strong> on the right ({matchedIds.length}/
            {game.payload.pairs.length} matched).
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2.5">
              {game.payload.pairs.map((p) => {
                const done = matchedIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    disabled={done}
                    onClick={() => setSelectedConcept(p.id)}
                    className={`w-full rounded-xl border p-3.5 text-left text-sm font-bold transition cursor-pointer ${
                      done
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : selectedConcept === p.id
                          ? 'border-cyan-400 bg-cyan-500/25 text-white scale-[1.01]'
                          : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-500/50'
                    }`}
                  >
                    {p.concept}
                  </button>
                );
              })}
            </div>
            <div className="space-y-2.5">
              {shuffledMatches.map((p) => {
                const done = matchedIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    disabled={done || selectedConcept === null}
                    onClick={() => handleMemoryMatch(p.id)}
                    className={`w-full rounded-xl border p-3.5 text-left text-xs transition cursor-pointer ${
                      done
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-purple-400'
                    }`}
                  >
                    {p.match}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    const gt = game.game_type;

    // 11 Dedicated Python Basic Games (1-to-1 Separate Components)
    if (gt === 'py_battle_arena') {
      return (
        <PythonBattleArenaGame
          key={runNonce}
          paused={isPaused}
          totalTargets={questions.length}
          playerHp={playerHp}
          skinColors={skin}
          onMissionTrigger={handleGameplayTrigger}
          onPenalty={handlePenaltyHit}
          onHeal={(a) => setPlayerHp((h) => Math.min(100, h + a))}
        />
      );
    }
    if (gt === 'py_asteroid_blaster') {
      return (
        <FeaturesAsteroidBlasterGame
          key={runNonce}
          paused={isPaused}
          totalStars={questions.length}
          collectedStars={qIdx}
          onStarCollected={handleGameplayTrigger}
          onAsteroidHit={handlePenaltyHit}
        />
      );
    }
    if (gt === 'py_pipe_builder') {
      return (
        <InstallPipeBuilderGame
          key={runNonce}
          totalStages={questions.length}
          completedStages={qIdx}
          onStageConnected={handleGameplayTrigger}
        />
      );
    }
    if (gt === 'py_box_collector') {
      return (
        <VariablesBoxCollectorGame
          key={runNonce}
          paused={isPaused}
          totalBoxes={questions.length}
          collectedBoxes={qIdx}
          onBoxCollected={handleGameplayTrigger}
          onSpikeHit={handlePenaltyHit}
        />
      );
    }
    if (gt === 'py_conveyor_sorter') {
      return (
        <DataTypesConveyorGame
          key={runNonce}
          paused={isPaused}
          totalWaves={questions.length}
          completedWaves={qIdx}
          onWaveCleared={handleGameplayTrigger}
          onMiss={handlePenaltyHit}
        />
      );
    }
    if (gt === 'py_operator_racing') {
      return (
        <OperatorsRacingGame
          key={runNonce}
          paused={isPaused}
          totalCheckpoints={questions.length}
          completedCheckpoints={qIdx}
          onCheckpointReached={handleGameplayTrigger}
          onObstacleHit={handlePenaltyHit}
        />
      );
    }
    if (gt === 'py_space_mission') {
      return (
        <IoSpaceMissionGame
          key={runNonce}
          paused={isPaused}
          totalDishes={questions.length}
          linkedDishes={qIdx}
          onDishLinked={handleGameplayTrigger}
          onMeteorHit={handlePenaltyHit}
        />
      );
    }
    if (gt === 'py_gate_defense') {
      return (
        <ConditionalsGateDefenseGame
          key={runNonce}
          paused={isPaused}
          totalWaves={questions.length}
          clearedWaves={qIdx}
          onWaveCleared={handleGameplayTrigger}
          onBaseHit={handlePenaltyHit}
        />
      );
    }
    if (gt === 'py_endless_runner') {
      return (
        <LoopsEndlessRunnerGame
          key={runNonce}
          paused={isPaused}
          totalStages={questions.length}
          completedStages={qIdx}
          onOrbCollected={handleGameplayTrigger}
          onBarrierHit={handlePenaltyHit}
        />
      );
    }
    if (gt === 'py_laser_labyrinth') {
      return (
        <BreakContinueLabyrinthGame
          key={runNonce}
          paused={isPaused}
          totalTerminals={questions.length}
          hackedTerminals={qIdx}
          onTerminalHacked={handleGameplayTrigger}
          onLaserHit={handlePenaltyHit}
        />
      );
    }
    if (gt === 'py_boss_battle') {
      return (
        <ProblemSolvingBossBattleGame
          key={runNonce}
          paused={isPaused}
          totalStrikes={questions.length}
          landedStrikes={qIdx}
          onStrikeOrbGrabbed={handleGameplayTrigger}
          onBossShockwaveHit={handlePenaltyHit}
        />
      );
    }

    if (gt === 'battle_royale' || gt === 'boss_battle' || gt === 'zombie_survival' || gt === 'code_defender') {
      return (
        <div className="h-[450px] w-full">
          <Arena3D
            key={runNonce}
            worldSlug={game.world_slug}
            initialEnemyCount={questions.length}
            enemySpeed={difficultyMode === 'Hard' ? 4.2 : 3.0}
            enemyHp={difficultyMode === 'Hard' ? 60 : 40}
            paused={isPaused}
            playerHp={playerHp}
            skinColors={skin}
            onEnemyDefeated={handleGameplayTrigger}
            onPlayerDamaged={handlePenaltyHit}
            onPlayerHealed={(a) => setPlayerHp((h) => Math.min(100, h + a))}
          />
        </div>
      );
    }

    if (gt === 'coding_race' || gt === 'time_attack') {
      return (
        <RacingGameCanvas
          key={runNonce}
          paused={isPaused}
          totalCheckpoints={questions.length}
          completedCheckpoints={qIdx}
          accentColor={game.accent_color || '#0ea5e9'}
          onCheckpointReached={handleGameplayTrigger}
          onObstacleHit={handlePenaltyHit}
        />
      );
    }

    if (gt === 'coding_maze' || gt === 'treasure_hunt' || gt === 'escape_room') {
      return (
        <AdventureMazeCanvas
          key={runNonce}
          paused={isPaused}
          totalTargets={questions.length}
          collectedCount={qIdx}
          accentColor={game.accent_color || '#10b981'}
          modeLabel={gt === 'escape_room' ? 'TERMINALS' : 'TREASURES'}
          onTargetCollected={handleGameplayTrigger}
          onHazardHit={handlePenaltyHit}
        />
      );
    }

    if (gt === 'tower_climbing' || gt === 'output_predictor' || gt === 'sorting_challenge') {
      return (
        <RunnerGameCanvas
          key={runNonce}
          paused={isPaused}
          totalStages={questions.length}
          completedStages={qIdx}
          accentColor={game.accent_color || '#38bdf8'}
          onOrbCollected={handleGameplayTrigger}
          onBarrierHit={handlePenaltyHit}
        />
      );
    }

    // function_builder, code_detective, etc.
    return (
      <PuzzleGameCanvas
        key={runNonce}
        paused={isPaused}
        totalNodes={questions.length}
        repairedCount={qIdx}
        accentColor={game.accent_color || '#a855f7'}
        onNodeReached={handleGameplayTrigger}
      />
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-5">
      <div className="relative w-full max-w-5xl rounded-2xl border border-cyan-400/40 bg-[#070b18] overflow-hidden shadow-[0_0_60px_rgba(6,182,212,0.3)] max-h-[95vh] flex flex-col">
        {/* Top Game HUD Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/90 px-5 py-3">
          <div className="flex items-center gap-2.5">
            <GenreIcon className="h-5 w-5 text-orange-400" />
            <div>
              <p className="font-display text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                {game ? `${game.world_name} • Lesson #${game.game_number}` : 'Loading Game'}
              </p>
              <h2 className="font-display text-base font-black text-white">{game?.title}</h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            {started && !finished && (
              <>
                <span className="flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-amber-200">
                  <Timer className="h-3.5 w-3.5" /> {timeLeft}s
                </span>
                <span className="flex items-center gap-1 rounded-lg border border-rose-400/40 bg-rose-500/15 px-2.5 py-1 text-rose-200">
                  <Heart className="h-3.5 w-3.5 fill-rose-400" /> {lives} ({playerHp} HP)
                </span>
                <span className="rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-1 text-cyan-200">
                  Score: {score}
                </span>
                <button
                  onClick={() => setManualPaused(!manualPaused)}
                  className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-slate-200 cursor-pointer"
                >
                  {manualPaused ? <Play className="h-3.5 w-3.5 text-emerald-400" /> : <Pause className="h-3.5 w-3.5 text-amber-400" />}
                  {manualPaused ? 'Resume' : 'Pause'}
                </button>
                <button
                  onClick={() => game && resetRunState(game)}
                  className="rounded-lg border border-slate-700 bg-slate-950 p-1.5 text-slate-300 cursor-pointer"
                  title="Restart Game"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </>
            )}
            <button
              onClick={() => setMuted(!muted)}
              className="rounded-lg border border-slate-700 bg-slate-950 p-2 text-slate-300 cursor-pointer"
              title="Toggle SFX"
            >
              {muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-cyan-400" />}
            </button>
            <button
              onClick={onClose}
              className="rounded-lg border border-slate-700 bg-slate-950 p-2 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 relative">
          {loading || !game ? (
            <div className="py-20 text-center font-display text-cyan-300">Initializing Game Engine...</div>
          ) : !started ? (
            <div className="max-w-xl mx-auto text-center space-y-5 py-6">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-orange-400/50 bg-orange-500/15 text-orange-300">
                <GenreIcon className="h-8 w-8" />
              </div>
              <h3 className="font-display text-2xl font-black text-white">{game.title}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{game.instructions}</p>

              <div className="flex justify-center gap-4 text-xs font-bold">
                <span className="rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-3 py-1.5 text-cyan-300">
                  +{game.xp_reward} XP
                </span>
                <span className="rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-1.5 text-amber-300">
                  +{game.coin_reward} Coins
                </span>
                <span className="rounded-lg border border-purple-400/30 bg-purple-500/10 px-3 py-1.5 text-purple-300">
                  {game.difficulty_setting}
                </span>
              </div>

              <div className="flex justify-center gap-2 pt-1">
                {(['Normal', 'Hard'] as const).map((dm) => (
                  <button
                    key={dm}
                    onClick={() => {
                      setDifficultyMode(dm);
                      setTimeLeft(dm === 'Hard' ? Math.round(game.time_limit_sec * 0.75) : game.time_limit_sec);
                    }}
                    className={`rounded-lg border px-4 py-2 text-xs font-bold uppercase cursor-pointer ${
                      difficultyMode === dm
                        ? 'border-orange-400 bg-orange-500/20 text-orange-200'
                        : 'border-slate-700 bg-slate-900 text-slate-400'
                    }`}
                  >
                    {dm} Mode
                  </button>
                ))}
              </div>

              <button
                onClick={() => setStarted(true)}
                className="animate-neon-pulse w-full rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 py-3.5 font-display text-sm font-black uppercase tracking-wider text-white cursor-pointer"
              >
                Launch Playable Game
              </button>
            </div>
          ) : finished ? (
            <div className="max-w-md mx-auto text-center space-y-5 py-8">
              <div
                className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full border ${
                  finished.passed
                    ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300'
                    : 'border-rose-400/60 bg-rose-500/20 text-rose-300'
                }`}
              >
                <Trophy className="h-8 w-8" />
              </div>
              <h3 className="font-display text-2xl font-black text-white">
                {finished.passed ? 'MISSION VICTORY!' : 'GAME OVER — TRY AGAIN!'}
              </h3>
              <p className="text-sm text-slate-300">
                Final Score: <strong className="text-white">{score}</strong>
              </p>
              <div className="flex justify-center gap-4 font-display text-sm font-bold">
                <span className="flex items-center gap-1 text-cyan-300">
                  <Zap className="h-4 w-4" /> +{finished.xp} XP
                </span>
                <span className="flex items-center gap-1 text-amber-300">
                  <Coins className="h-4 w-4" /> +{finished.coins} Coins
                </span>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    resetRunState(game);
                    setStarted(true);
                  }}
                  className="flex-1 rounded-xl border border-cyan-400/50 bg-cyan-500/15 py-3 font-display text-xs font-bold uppercase text-cyan-200 cursor-pointer"
                >
                  Play Again
                </button>
                <button
                  onClick={onClose}
                  className="flex-1 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 py-3 font-display text-xs font-black uppercase text-slate-950 cursor-pointer"
                >
                  Continue Lesson
                </button>
              </div>
            </div>
          ) : (
            renderPlayableGame()
          )}

          {/* In-Game Question Popup triggered by gameplay events */}
          {questionPopupOpen && currentQ && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
              <div className="w-full max-w-xl rounded-2xl border border-cyan-400/50 bg-[#090f22] p-6 space-y-4 shadow-[0_0_50px_rgba(34,211,238,0.3)]">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="font-display uppercase text-orange-300">
                    Challenge Unlocked ({qIdx + 1}/{questions.length})
                  </span>
                  <span className="text-cyan-300">{currentQ.topicName}</span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-white">{currentQ.prompt}</h3>
                {currentQ.codeSnippet && (
                  <pre className="rounded-xl border border-slate-800 bg-[#040711] p-3.5 font-mono text-xs text-emerald-300 overflow-x-auto">
                    <code>{currentQ.codeSnippet}</code>
                  </pre>
                )}

                <div className="grid gap-2 sm:grid-cols-2">
                  {currentQ.options.map((opt, idx) => (
                    <button
                      key={opt}
                      disabled={Boolean(feedback)}
                      onClick={() => handleAnswerQuestion(opt)}
                      className="rounded-xl border border-slate-700 bg-slate-900 p-3 text-left text-xs sm:text-sm text-slate-200 hover:border-cyan-400 hover:bg-cyan-500/15 cursor-pointer"
                    >
                      <span className="mr-2 font-display font-black text-cyan-400">{['A', 'B', 'C', 'D'][idx]}.</span>
                      {opt}
                    </button>
                  ))}
                </div>

                {feedback && (
                  <div
                    className={`flex items-center gap-2 rounded-xl border p-3.5 text-xs font-semibold ${
                      feedback.ok
                        ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                        : 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                    }`}
                  >
                    {feedback.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <XCircle className="h-4 w-4 shrink-0" />}
                    <span>{feedback.text}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Pause Overlay */}
          {manualPaused && started && !finished && !questionPopupOpen && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/75 backdrop-blur-sm space-y-4">
              <h3 className="font-display text-2xl font-black text-white">GAME PAUSED</h3>
              <button
                onClick={() => setManualPaused(false)}
                className="rounded-xl bg-cyan-500 px-6 py-3 font-display text-xs font-black uppercase text-slate-950 cursor-pointer"
              >
                Resume Gameplay
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
