import React, { useEffect, useRef } from 'react';

interface AdventureMazeCanvasProps {
  paused: boolean;
  totalTargets: number;
  collectedCount: number;
  accentColor: string;
  modeLabel: string;
  onTargetCollected: () => void;
  onHazardHit: () => void;
}

export const AdventureMazeCanvas: React.FC<AdventureMazeCanvasProps> = ({
  paused,
  totalTargets,
  collectedCount,
  accentColor,
  modeLabel,
  onTargetCollected,
  onHazardHit,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const callbacksRef = useRef({ onTargetCollected, onHazardHit });
  callbacksRef.current = { onTargetCollected, onHazardHit };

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

    // Maze / Dungeon Walls
    const walls = [
      { x: 110, y: 70, w: 22, h: 165 },
      { x: 240, y: 150, w: 150, h: 22 },
      { x: 240, y: 40, w: 22, h: 120 },
      { x: 460, y: 65, w: 22, h: 185 },
      { x: 120, y: 295, w: 175, h: 22 },
      { x: 380, y: 265, w: 150, h: 22 },
    ];

    // Spawn treasures/chests around the map
    const chestCoords = [
      { x: 175, y: 95 },
      { x: 350, y: 85 },
      { x: 560, y: 95 },
      { x: 175, y: 345 },
      { x: 550, y: 335 },
      { x: 335, y: 215 },
    ].slice(0, totalTargets);

    const chests = chestCoords.map((c, idx) => ({ ...c, collected: idx < collectedCount }));

    // Patrolling Sentinel Hazards
    const sentinels = [
      { x: 200, y: 210, vx: 110, vy: 0 },
      { x: 410, y: 120, vx: 0, vy: 105 },
    ];

    let px = 48;
    let py = 200;
    let hitCooldown = 0;
    let animId = 0;
    let last = performance.now();

    const hitsWall = (nx: number, ny: number, r = 14) => {
      if (nx < r + 8 || nx > W - r - 8 || ny < r + 8 || ny > H - r - 8) return true;
      return walls.some(
        (w) => nx + r > w.x && nx - r < w.x + w.w && ny + r > w.y && ny - r < w.y + w.h
      );
    };

    const loop = (now: number) => {
      animId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!pausedRef.current) {
        hitCooldown = Math.max(0, hitCooldown - dt);
        const k = keysRef.current;
        const t = touchRef.current;
        const spd = 195;

        let dx = 0;
        let dy = 0;
        if (k['KeyW'] || k['ArrowUp'] || t.up) dy -= 1;
        if (k['KeyS'] || k['ArrowDown'] || t.down) dy += 1;
        if (k['KeyA'] || k['ArrowLeft'] || t.left) dx -= 1;
        if (k['KeyD'] || k['ArrowRight'] || t.right) dx += 1;

        if (dx !== 0 || dy !== 0) {
          const len = Math.hypot(dx, dy);
          const nx = px + (dx / len) * spd * dt;
          const ny = py + (dy / len) * spd * dt;
          if (!hitsWall(nx, py)) px = nx;
          if (!hitsWall(px, ny)) py = ny;
        }

        // Move sentinels
        for (const s of sentinels) {
          const nx = s.x + s.vx * dt;
          const ny = s.y + s.vy * dt;
          if (hitsWall(nx, s.y, 12)) s.vx *= -1;
          else s.x = nx;
          if (hitsWall(s.x, ny, 12)) s.vy *= -1;
          else s.y = ny;

          if (hitCooldown <= 0 && Math.hypot(px - s.x, py - s.y) < 24) {
            hitCooldown = 1.2;
            callbacksRef.current.onHazardHit();
          }
        }

        // Check chest/terminal collection
        for (const ch of chests) {
          if (!ch.collected && Math.hypot(px - ch.x, py - ch.y) < 26) {
            ch.collected = true;
            callbacksRef.current.onTargetCollected();
            break;
          }
        }
      }

      // Render Cyber Maze / Adventure Map
      ctx.fillStyle = '#060b19';
      ctx.fillRect(0, 0, W, H);

      // Subtle floor tiles
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      // Walls
      for (const w of walls) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(w.x, w.y, w.w, w.h);
      }

      // Treasure Chests / Terminals
      for (const ch of chests) {
        if (ch.collected) continue;
        const pulse = 1 + Math.sin(now * 0.006) * 0.12;
        ctx.save();
        ctx.translate(ch.x, ch.y);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.roundRect(-13, -11, 26, 22, 5);
        ctx.fill();
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#451a03';
        ctx.fillRect(-4, -3, 8, 6);
        ctx.restore();
      }

      // Sentinels
      for (const s of sentinels) {
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(s.x, s.y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fda4af';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Player Explorer
      ctx.save();
      ctx.translate(px, py);
      if (hitCooldown > 0 && Math.floor(now / 80) % 2 === 0) ctx.globalAlpha = 0.45;
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-6, -4, 12, 5);
      ctx.restore();

      // HUD
      ctx.fillStyle = 'rgba(5, 8, 20, 0.82)';
      ctx.fillRect(10, 10, 230, 32);
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 12px Orbitron, sans-serif';
      ctx.fillText(`${modeLabel}: ${collectedCount}/${totalTargets} FOUND`, 20, 30);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [accentColor, collectedCount, totalTargets, modeLabel]);

  return (
    <div className="space-y-3">
      <div className="relative flex justify-center rounded-2xl border border-cyan-500/30 bg-[#060b19] overflow-hidden">
        <canvas ref={canvasRef} width={640} height={390} className="w-full max-w-[640px] h-auto block" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-400">
          Controls: <strong className="text-cyan-300">WASD / Arrows</strong> to explore • Collect glowing chests • Avoid red sentinels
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
              onPointerLeave={() => (touchRef.current[btn.key] = false)}
              className="rounded-lg border border-cyan-500/40 bg-slate-900 px-3 py-2 font-bold text-cyan-200 cursor-pointer"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
