import React, { useEffect, useRef } from 'react';

interface RunnerGameCanvasProps {
  paused: boolean;
  totalStages: number;
  completedStages: number;
  accentColor: string;
  onOrbCollected: () => void;
  onBarrierHit: () => void;
}

export const RunnerGameCanvas: React.FC<RunnerGameCanvasProps> = ({
  paused,
  totalStages,
  completedStages,
  accentColor,
  onOrbCollected,
  onBarrierHit,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const callbacksRef = useRef({ onOrbCollected, onBarrierHit });
  callbacksRef.current = { onOrbCollected, onBarrierHit };

  const laneRef = useRef(1); // 0, 1, 2
  const jumpRef = useRef(0);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (pausedRef.current) return;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') laneRef.current = Math.max(0, laneRef.current - 1);
      if (e.code === 'ArrowDown' || e.code === 'KeyS') laneRef.current = Math.min(2, laneRef.current + 1);
      if (e.code === 'Space' && jumpRef.current <= 0) jumpRef.current = 1;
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
    const laneYs = [110, 200, 290];
    const playerX = 110;

    let playerY = laneYs[1];
    let jumpPhase = 0;
    let orbSpawnTimer = 1.6;
    let barrierSpawnTimer = 0.9;
    let hitCooldown = 0;

    const barriers: Array<{ x: number; lane: number }> = [{ x: 480, lane: 0 }, { x: 640, lane: 2 }];
    const orbs: Array<{ x: number; lane: number }> = [{ x: 560, lane: 1 }];

    let animId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      animId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!pausedRef.current) {
        hitCooldown = Math.max(0, hitCooldown - dt);
        const targetY = laneYs[laneRef.current];
        playerY += (targetY - playerY) * Math.min(1, dt * 14);

        if (jumpRef.current > 0) {
          jumpPhase += dt * 4.5;
          if (jumpPhase >= Math.PI) {
            jumpPhase = 0;
            jumpRef.current = 0;
          }
        }

        const runSpeed = 240;

        barrierSpawnTimer -= dt;
        if (barrierSpawnTimer <= 0) {
          barrierSpawnTimer = 1.35 + Math.random() * 0.6;
          barriers.push({ x: W + 30, lane: Math.floor(Math.random() * 3) });
        }

        orbSpawnTimer -= dt;
        if (orbSpawnTimer <= 0 && orbs.length < 2) {
          orbSpawnTimer = 2.4;
          orbs.push({ x: W + 40, lane: Math.floor(Math.random() * 3) });
        }

        const isAirborne = jumpPhase > 0.2 && jumpPhase < Math.PI - 0.2;

        for (let i = barriers.length - 1; i >= 0; i--) {
          const b = barriers[i];
          b.x -= runSpeed * dt;
          if (b.x < -40) {
            barriers.splice(i, 1);
            continue;
          }
          if (!isAirborne && hitCooldown <= 0 && Math.abs(b.x - playerX) < 26 && Math.abs(laneYs[b.lane] - playerY) < 24) {
            hitCooldown = 1.0;
            barriers.splice(i, 1);
            callbacksRef.current.onBarrierHit();
          }
        }

        for (let i = orbs.length - 1; i >= 0; i--) {
          const o = orbs[i];
          o.x -= runSpeed * dt;
          if (o.x < -30) {
            orbs.splice(i, 1);
            continue;
          }
          if (Math.abs(o.x - playerX) < 28 && Math.abs(laneYs[o.lane] - playerY) < 28) {
            orbs.splice(i, 1);
            callbacksRef.current.onOrbCollected();
          }
        }
      }

      // Draw Endless Runner Track
      ctx.fillStyle = '#060a18';
      ctx.fillRect(0, 0, W, H);

      // 3 Lanes
      laneYs.forEach((ly) => {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, ly + 26);
        ctx.lineTo(W, ly + 26);
        ctx.stroke();
      });

      // Draw Barriers
      for (const b of barriers) {
        const by = laneYs[b.lane];
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(b.x - 14, by - 18, 28, 36);
        ctx.strokeStyle = '#fda4af';
        ctx.lineWidth = 2;
        ctx.strokeRect(b.x - 14, by - 18, 28, 36);
      }

      // Draw Energy Orbs
      for (const o of orbs) {
        const oy = laneYs[o.lane];
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(o.x, oy, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#a7f3d0';
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      // Draw Runner Character
      const jumpLift = Math.sin(jumpPhase) * 38;
      ctx.save();
      ctx.translate(playerX, playerY - jumpLift);
      if (hitCooldown > 0 && Math.floor(now / 80) % 2 === 0) ctx.globalAlpha = 0.45;
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.roundRect(-16, -20, 32, 40, 10);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(2, -12, 10, 7);
      ctx.restore();

      // HUD
      ctx.fillStyle = 'rgba(5, 8, 20, 0.8)';
      ctx.fillRect(10, 10, 225, 32);
      ctx.fillStyle = '#6ee7b7';
      ctx.font = 'bold 12px Orbitron, sans-serif';
      ctx.fillText(`STAGE ORBS: ${completedStages}/${totalStages}`, 20, 30);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [accentColor, completedStages, totalStages]);

  return (
    <div className="space-y-3">
      <div className="relative flex justify-center rounded-2xl border border-cyan-500/30 bg-[#060a18] overflow-hidden">
        <canvas ref={canvasRef} width={640} height={370} className="w-full max-w-[640px] h-auto block" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-400">
          Controls: <strong className="text-cyan-300">W/S or ↑/↓</strong> Switch Lanes •{' '}
          <strong className="text-orange-300">Space</strong> Jump Barriers • Grab Green Orbs!
        </span>
        <div className="flex gap-2 ml-auto">
          <button
            type="button"
            onClick={() => (laneRef.current = Math.max(0, laneRef.current - 1))}
            className="rounded-lg border border-cyan-500/40 bg-slate-900 px-3 py-2 font-bold text-cyan-200 cursor-pointer"
          >
            ▲ Up
          </button>
          <button
            type="button"
            onClick={() => {
              if (jumpRef.current <= 0) jumpRef.current = 1;
            }}
            className="rounded-lg border border-orange-500/40 bg-orange-500/20 px-4 py-2 font-bold text-orange-200 cursor-pointer"
          >
            ⇪ Jump
          </button>
          <button
            type="button"
            onClick={() => (laneRef.current = Math.min(2, laneRef.current + 1))}
            className="rounded-lg border border-cyan-500/40 bg-slate-900 px-3 py-2 font-bold text-cyan-200 cursor-pointer"
          >
            ▼ Down
          </button>
        </div>
      </div>
    </div>
  );
};
