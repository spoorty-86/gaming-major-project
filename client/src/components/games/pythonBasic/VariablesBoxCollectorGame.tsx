import React, { useEffect, useRef } from 'react';

interface Props {
  paused: boolean;
  totalBoxes: number;
  collectedBoxes: number;
  onBoxCollected: () => void;
  onSpikeHit: () => void;
}

export const VariablesBoxCollectorGame: React.FC<Props> = ({
  paused,
  totalBoxes,
  collectedBoxes,
  onBoxCollected,
  onSpikeHit,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const cbRef = useRef({ onBoxCollected, onSpikeHit });
  cbRef.current = { onBoxCollected, onSpikeHit };

  const keysRef = useRef<Record<string, boolean>>({});
  const touchRef = useRef({ left: false, right: false, jump: false });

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
    const groundY = H - 35;

    const platforms = [
      { x: 90, y: 270, w: 120, h: 14 },
      { x: 260, y: 215, w: 130, h: 14 },
      { x: 440, y: 260, w: 130, h: 14 },
      { x: 170, y: 145, w: 110, h: 14 },
      { x: 390, y: 135, w: 120, h: 14 },
    ];

    const boxes = [
      { x: 145, y: 242, label: 'x=10' },
      { x: 320, y: 187, label: 'hp=99' },
      { x: 500, y: 232, label: 'pi=3.1' },
      { x: 220, y: 117, label: 'ok=1' },
      { x: 450, y: 107, label: 'lvl=5' },
      { x: 560, y: groundY - 26, label: 'xp=50' },
    ]
      .slice(0, totalBoxes)
      .map((b, i) => ({ ...b, collected: i < collectedBoxes }));

    const spikes = [
      { x: 215, y: groundY - 14 },
      { x: 385, y: groundY - 14 },
    ];

    let px = 40;
    let py = groundY - 28;
    let vy = 0;
    let grounded = true;
    let hitCd = 0;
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

        if (k['ArrowLeft'] || k['KeyA'] || t.left) px -= 220 * dt;
        if (k['ArrowRight'] || k['KeyD'] || t.right) px += 220 * dt;
        px = Math.max(16, Math.min(W - 36, px));

        if ((k['Space'] || k['KeyW'] || k['ArrowUp'] || t.jump) && grounded) {
          vy = -440;
          grounded = false;
        }

        vy += 980 * dt;
        const prevBottom = py + 28;
        py += vy * dt;
        grounded = false;

        // Platform landing
        for (const pf of platforms) {
          if (vy >= 0 && px + 20 > pf.x && px < pf.x + pf.w && prevBottom <= pf.y + 4 && py + 28 >= pf.y) {
            py = pf.y - 28;
            vy = 0;
            grounded = true;
          }
        }

        if (py + 28 >= groundY) {
          py = groundY - 28;
          vy = 0;
          grounded = true;
        }

        for (const sp of spikes) {
          if (hitCd <= 0 && Math.hypot(px + 12 - sp.x, py + 14 - sp.y) < 22) {
            hitCd = 1.1;
            cbRef.current.onSpikeHit();
          }
        }

        for (const bx of boxes) {
          if (!bx.collected && Math.hypot(px + 12 - bx.x, py + 14 - bx.y) < 28) {
            bx.collected = true;
            cbRef.current.onBoxCollected();
            break;
          }
        }
      }

      // Draw Platformer World
      ctx.fillStyle = '#050b16';
      ctx.fillRect(0, 0, W, H);

      // Ground
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(0, groundY, W, H - groundY);

      // Platforms
      for (const pf of platforms) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(pf.x, pf.y, pf.w, pf.h);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.strokeRect(pf.x, pf.y, pf.w, pf.h);
      }

      // Spikes
      ctx.fillStyle = '#f43f5e';
      for (const sp of spikes) {
        ctx.beginPath();
        ctx.moveTo(sp.x - 12, groundY);
        ctx.lineTo(sp.x, groundY - 20);
        ctx.lineTo(sp.x + 12, groundY);
        ctx.closePath();
        ctx.fill();
      }

      // Variable Boxes
      for (const bx of boxes) {
        if (bx.collected) continue;
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(bx.x - 20, bx.y - 12, 40, 24);
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx.x - 20, bx.y - 12, 40, 24);
        ctx.fillStyle = '#050814';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(bx.label, bx.x, bx.y + 4);
      }

      // Player Character
      ctx.save();
      if (hitCd > 0 && Math.floor(now / 80) % 2 === 0) ctx.globalAlpha = 0.45;
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(px, py, 24, 28);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px + 5, py + 6, 14, 6);
      ctx.restore();

      ctx.fillStyle = 'rgba(5, 8, 20, 0.8)';
      ctx.fillRect(10, 10, 225, 30);
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 12px Orbitron, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`VARIABLE BOXES: ${collectedBoxes}/${totalBoxes}`, 20, 29);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [collectedBoxes, totalBoxes]);

  return (
    <div className="space-y-3">
      <canvas ref={canvasRef} width={640} height={370} className="w-full max-w-[640px] mx-auto rounded-2xl border border-amber-500/35 block" />
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-400">
          Controls: <strong className="text-cyan-300">A / D</strong> Run • <strong className="text-amber-300">W / Space</strong> Jump Platforms • Grab Variable Boxes!
        </span>
        <div className="flex gap-2 ml-auto">
          <button
            type="button"
            onPointerDown={() => (touchRef.current.left = true)}
            onPointerUp={() => (touchRef.current.left = false)}
            className="rounded-lg border border-cyan-500/40 bg-slate-900 px-3 py-2 font-bold text-cyan-200 cursor-pointer"
          >
            ◀ Left
          </button>
          <button
            type="button"
            onPointerDown={() => (touchRef.current.jump = true)}
            onPointerUp={() => (touchRef.current.jump = false)}
            className="rounded-lg border border-amber-500/40 bg-amber-500/20 px-4 py-2 font-bold text-amber-200 cursor-pointer"
          >
            ⇪ Jump
          </button>
          <button
            type="button"
            onPointerDown={() => (touchRef.current.right = true)}
            onPointerUp={() => (touchRef.current.right = false)}
            className="rounded-lg border border-cyan-500/40 bg-slate-900 px-3 py-2 font-bold text-cyan-200 cursor-pointer"
          >
            Right ▶
          </button>
        </div>
      </div>
    </div>
  );
};
