import React, { useEffect, useRef } from 'react';

interface Props {
  paused: boolean;
  totalTerminals: number;
  hackedTerminals: number;
  onTerminalHacked: () => void;
  onLaserHit: () => void;
}

export const BreakContinueLabyrinthGame: React.FC<Props> = ({
  paused,
  totalTerminals,
  hackedTerminals,
  onTerminalHacked,
  onLaserHit,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const cbRef = useRef({ onTerminalHacked, onLaserHit });
  cbRef.current = { onTerminalHacked, onLaserHit };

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
    const terminals = [
      { x: 160, y: 75 },
      { x: 350, y: 80 },
      { x: 540, y: 85 },
      { x: 530, y: 295 },
      { x: 320, y: 290 },
      { x: 150, y: 280 },
    ]
      .slice(0, totalTerminals)
      .map((t, i) => ({ ...t, hacked: i < hackedTerminals }));

    let px = 45;
    let py = 185;
    let hitCd = 0;
    let animId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      animId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // Sweeping laser gates (on/off cycle + moving horizontal beam)
      const laser1On = Math.sin(now * 0.003) > 0;
      const laser2Y = 185 + Math.sin(now * 0.0025) * 120;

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
          px = Math.max(20, Math.min(W - 20, px + (dx / len) * 205 * dt));
          py = Math.max(20, Math.min(H - 20, py + (dy / len) * 205 * dt));
        }

        // Laser collisions
        if (hitCd <= 0) {
          const hitVertical = laser1On && Math.abs(px - 260) < 10 && py > 40 && py < 330;
          const hitHorizontal = Math.abs(py - laser2Y) < 10 && px > 120 && px < 520;
          if (hitVertical || hitHorizontal) {
            hitCd = 1.2;
            cbRef.current.onLaserHit();
          }
        }

        for (const tm of terminals) {
          if (!tm.hacked && Math.hypot(px - tm.x, py - tm.y) < 26) {
            tm.hacked = true;
            cbRef.current.onTerminalHacked();
            break;
          }
        }
      }

      ctx.fillStyle = '#070614';
      ctx.fillRect(0, 0, W, H);

      // Sweeping Lasers
      if (laser1On) {
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(260, 40);
        ctx.lineTo(260, 330);
        ctx.stroke();
      }
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(120, laser2Y);
      ctx.lineTo(520, laser2Y);
      ctx.stroke();

      // Security Terminals
      for (const tm of terminals) {
        if (tm.hacked) continue;
        ctx.fillStyle = '#10b981';
        ctx.fillRect(tm.x - 13, tm.y - 13, 26, 26);
        ctx.strokeStyle = '#a7f3d0';
        ctx.lineWidth = 2;
        ctx.strokeRect(tm.x - 13, tm.y - 13, 26, 26);
      }

      // Stealth Agent
      ctx.save();
      if (hitCd > 0 && Math.floor(now / 80) % 2 === 0) ctx.globalAlpha = 0.45;
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(px, py, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = 'rgba(5, 8, 20, 0.85)';
      ctx.fillRect(10, 10, 235, 30);
      ctx.fillStyle = '#6ee7b7';
      ctx.font = 'bold 12px Orbitron, sans-serif';
      ctx.fillText(`TERMINALS: ${hackedTerminals}/${totalTerminals}`, 20, 29);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [hackedTerminals, totalTerminals]);

  return (
    <div className="space-y-3">
      <canvas ref={canvasRef} width={640} height={370} className="w-full max-w-[640px] mx-auto rounded-2xl border border-rose-500/35 block" />
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-400">
          Controls: <strong className="text-cyan-300">WASD / Arrows</strong> Dodge sweeping lasers • Hack green Terminals!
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
