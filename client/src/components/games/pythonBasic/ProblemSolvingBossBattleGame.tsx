import React, { useEffect, useRef } from 'react';

interface Props {
  paused: boolean;
  totalStrikes: number;
  landedStrikes: number;
  onStrikeOrbGrabbed: () => void;
  onBossShockwaveHit: () => void;
}

export const ProblemSolvingBossBattleGame: React.FC<Props> = ({
  paused,
  totalStrikes,
  landedStrikes,
  onStrikeOrbGrabbed,
  onBossShockwaveHit,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const cbRef = useRef({ onStrikeOrbGrabbed, onBossShockwaveHit });
  cbRef.current = { onStrikeOrbGrabbed, onBossShockwaveHit };

  const keysRef = useRef<Record<string, boolean>>({});
  const touchRef = useRef({ up: false, down: false, left: false, right: false });

  useEffect(() => {
    const down = (e: KeyboardEvent) => (keysRef.current[e.code] = true);
    const up = (e: KeyboardEvent) => (keysRef.current[e.code] = false);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const bossX = W / 2;
    const bossY = 75;

    let px = W / 2;
    let py = H - 55;
    let hitCd = 0;

    const bolts: Array<{ x: number; y: number; vx: number; vy: number }> = [];
    let boltSpawn = 0.8;
    let orb = { x: 140, y: 220 };

    let animId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      animId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!pausedRef.current) {
        hitCd = Math.max(0, hitCd - dt);
        const k = keysRef.current;
        const t = touchRef.current;
        let dx = 0;
        let dy = 0;
        if (k['KeyW'] || k['ArrowUp'] || t.up) dy -= 1;
        if (k['KeyS'] || k['ArrowDown'] || t.down) dy += 1;
        if (k['KeyA'] || k['ArrowLeft'] || t.left) dx -= 1;
        if (k['KeyD'] || k['ArrowRight'] || t.right) dx += 1;
        if (dx !== 0 || dy !== 0) {
          const len = Math.hypot(dx, dy);
          px = Math.max(24, Math.min(W - 24, px + (dx / len) * 225 * dt));
          py = Math.max(130, Math.min(H - 24, py + (dy / len) * 225 * dt));
        }

        boltSpawn -= dt;
        if (boltSpawn <= 0) {
          boltSpawn = 0.85;
          const ang = Math.atan2(py - bossY, px - bossX) + (Math.random() - 0.5) * 0.45;
          bolts.push({ x: bossX, y: bossY + 25, vx: Math.cos(ang) * 185, vy: Math.sin(ang) * 185 });
        }

        for (let i = bolts.length - 1; i >= 0; i--) {
          const b = bolts[i];
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          if (b.x < -20 || b.x > W + 20 || b.y > H + 20) {
            bolts.splice(i, 1);
            continue;
          }
          if (hitCd <= 0 && Math.hypot(px - b.x, py - b.y) < 20) {
            hitCd = 1.1;
            bolts.splice(i, 1);
            cbRef.current.onBossShockwaveHit();
          }
        }

        if (Math.hypot(px - orb.x, py - orb.y) < 28) {
          orb = {
            x: 70 + Math.random() * (W - 140),
            y: 165 + Math.random() * (H - 210),
          };
          cbRef.current.onStrikeOrbGrabbed();
        }
      }

      // Boss Arena
      ctx.fillStyle = '#120714';
      ctx.fillRect(0, 0, W, H);

      // Boss HP Bar
      const bossPct = Math.max(0, (totalStrikes - landedStrikes) / Math.max(1, totalStrikes));
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(W / 2 - 140, 14, 280, 14);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(W / 2 - 140, 14, 280 * bossPct, 14);

      // Boss Entity
      ctx.fillStyle = '#be123c';
      ctx.beginPath();
      ctx.arc(bossX, bossY, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fda4af';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ALGO BOSS', bossX, bossY + 4);

      // Strike Charge Orb
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#cffafe';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Boss Bolts
      ctx.fillStyle = '#f97316';
      for (const b of bolts) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, 8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Player
      ctx.save();
      if (hitCd > 0 && Math.floor(now / 80) % 2 === 0) ctx.globalAlpha = 0.45;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [landedStrikes, totalStrikes]);

  return (
    <div className="space-y-3">
      <canvas ref={canvasRef} width={640} height={370} className="w-full max-w-[640px] mx-auto rounded-2xl border border-rose-500/40 block" />
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-400">
          Controls: <strong className="text-cyan-300">WASD / Arrows</strong> Dodge Boss fireballs • Grab Cyan Strike Orbs to damage the Boss!
        </span>
        <div className="flex gap-1.5 ml-auto">
          {[
            { label: '▲', key: 'up' as const },
            { label: '◀', key: 'left' as const },
            { label: '▼', key: 'down' as const },
            { label: '▶', key: 'right' as const },
          ].map((btn) => (
            <button
              key={btn.key}
              type="button"
              onPointerDown={() => (touchRef.current[btn.key] = true)}
              onPointerUp={() => (touchRef.current[btn.key] = false)}
              className="rounded-lg border border-rose-500/40 bg-slate-900 px-3 py-2 font-bold text-rose-200 cursor-pointer"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
