import React, { useEffect, useRef } from 'react';

interface Props {
  paused: boolean;
  totalWaves: number;
  clearedWaves: number;
  onWaveCleared: () => void;
  onBaseHit: () => void;
}

export const ConditionalsGateDefenseGame: React.FC<Props> = ({
  paused,
  totalWaves,
  clearedWaves,
  onWaveCleared,
  onBaseHit,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const cbRef = useRef({ onWaveCleared, onBaseHit });
  cbRef.current = { onWaveCleared, onBaseHit };

  const fireLaneRef = useRef<number | null>(null);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (pausedRef.current) return;
      if (e.key === '1') fireLaneRef.current = 0;
      if (e.key === '2') fireLaneRef.current = 1;
      if (e.key === '3') fireLaneRef.current = 2;
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const laneYs = [95, 185, 275];
    const laneNames = ['if (Lane 1)', 'elif (Lane 2)', 'else (Lane 3)'];

    const enemies: Array<{ x: number; lane: number }> = [
      { x: W - 30, lane: 0 },
      { x: W + 110, lane: 2 },
    ];
    let killsInWave = 0;
    let spawnTimer = 1.2;
    let flashLane = -1;
    let flashTimer = 0;

    let animId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      animId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!pausedRef.current) {
        flashTimer = Math.max(0, flashTimer - dt);
        if (fireLaneRef.current !== null) {
          const lane = fireLaneRef.current;
          fireLaneRef.current = null;
          flashLane = lane;
          flashTimer = 0.2;

          // Destroy frontmost enemy on that lane
          const targetIdx = enemies.findIndex((e) => e.lane === lane);
          if (targetIdx >= 0) {
            enemies.splice(targetIdx, 1);
            killsInWave++;
            if (killsInWave >= 3) {
              killsInWave = 0;
              cbRef.current.onWaveCleared();
            }
          }
        }

        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnTimer = 1.45;
          enemies.push({ x: W - 20, lane: Math.floor(Math.random() * 3) });
        }

        for (let i = enemies.length - 1; i >= 0; i--) {
          enemies[i].x -= 115 * dt;
          if (enemies[i].x <= 85) {
            enemies.splice(i, 1);
            cbRef.current.onBaseHit();
          }
        }
      }

      ctx.fillStyle = '#060918';
      ctx.fillRect(0, 0, W, H);

      laneYs.forEach((ly, i) => {
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.28)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(85, ly);
        ctx.lineTo(W, ly);
        ctx.stroke();

        // Turret Gate
        ctx.fillStyle = flashTimer > 0 && flashLane === i ? '#22d3ee' : '#1e293b';
        ctx.fillRect(20, ly - 22, 62, 44);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.strokeRect(20, ly - 22, 62, 44);

        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 10px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(laneNames[i].split(' ')[0], 51, ly + 4);

        if (flashTimer > 0 && flashLane === i) {
          ctx.strokeStyle = '#22d3ee';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(82, ly);
          ctx.lineTo(W, ly);
          ctx.stroke();
        }
      });

      for (const en of enemies) {
        const ey = laneYs[en.lane];
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(en.x, ey, 14, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = 'rgba(5, 8, 20, 0.85)';
      ctx.fillRect(10, 10, 235, 30);
      ctx.fillStyle = '#c084fc';
      ctx.font = 'bold 12px Orbitron, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`WAVES CLEARED: ${clearedWaves}/${totalWaves}`, 20, 29);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [clearedWaves, totalWaves]);

  return (
    <div className="space-y-3">
      <canvas ref={canvasRef} width={640} height={350} className="w-full max-w-[640px] mx-auto rounded-2xl border border-purple-500/35 block" />
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-400">
          Press <strong className="text-cyan-300">1 / 2 / 3</strong> or click a Gate Turret to blast incoming enemies!
        </span>
        <div className="flex gap-2 ml-auto">
          {[0, 1, 2].map((lane) => (
            <button
              key={lane}
              type="button"
              onClick={() => (fireLaneRef.current = lane)}
              className="rounded-xl border border-cyan-400/50 bg-cyan-500/20 px-4 py-2 font-display text-xs font-bold text-cyan-200 cursor-pointer"
            >
              Fire {lane === 0 ? 'if (1)' : lane === 1 ? 'elif (2)' : 'else (3)'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
