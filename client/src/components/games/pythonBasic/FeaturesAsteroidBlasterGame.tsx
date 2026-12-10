import React, { useEffect, useRef } from 'react';

interface Props {
  paused: boolean;
  totalStars: number;
  collectedStars: number;
  onStarCollected: () => void;
  onAsteroidHit: () => void;
}

export const FeaturesAsteroidBlasterGame: React.FC<Props> = ({
  paused,
  totalStars,
  collectedStars,
  onStarCollected,
  onAsteroidHit,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const cbRef = useRef({ onStarCollected, onAsteroidHit });
  cbRef.current = { onStarCollected, onAsteroidHit };

  const keysRef = useRef<Record<string, boolean>>({});
  const touchRef = useRef({ left: false, right: false, fire: false });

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
    let shipX = W / 2;
    const shipY = H - 45;
    let fireCd = 0;
    let hitCd = 0;

    const lasers: Array<{ x: number; y: number }> = [];
    const asteroids: Array<{ x: number; y: number; r: number; vy: number }> = [
      { x: 120, y: -30, r: 20, vy: 110 },
      { x: 320, y: -120, r: 24, vy: 95 },
      { x: 500, y: -60, r: 18, vy: 125 },
    ];
    const stars: Array<{ x: number; y: number; vy: number }> = [{ x: 240, y: -80, vy: 90 }];
    let starSpawn = 2.0;

    let animId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      animId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!pausedRef.current) {
        fireCd = Math.max(0, fireCd - dt);
        hitCd = Math.max(0, hitCd - dt);
        const k = keysRef.current;
        const t = touchRef.current;

        if (k['ArrowLeft'] || k['KeyA'] || t.left) shipX -= 310 * dt;
        if (k['ArrowRight'] || k['KeyD'] || t.right) shipX += 310 * dt;
        shipX = Math.max(28, Math.min(W - 28, shipX));

        if ((k['Space'] || k['KeyF'] || t.fire) && fireCd <= 0) {
          fireCd = 0.22;
          lasers.push({ x: shipX, y: shipY - 22 });
        }

        for (let i = lasers.length - 1; i >= 0; i--) {
          lasers[i].y -= 420 * dt;
          if (lasers[i].y < -15) lasers.splice(i, 1);
        }

        for (const ast of asteroids) {
          ast.y += ast.vy * dt;
          if (ast.y > H + 30) {
            ast.y = -30;
            ast.x = 40 + Math.random() * (W - 80);
          }

          for (let li = lasers.length - 1; li >= 0; li--) {
            if (Math.hypot(lasers[li].x - ast.x, lasers[li].y - ast.y) < ast.r + 6) {
              lasers.splice(li, 1);
              ast.y = -40 - Math.random() * 80;
              ast.x = 40 + Math.random() * (W - 80);
              break;
            }
          }

          if (hitCd <= 0 && Math.hypot(shipX - ast.x, shipY - ast.y) < ast.r + 16) {
            hitCd = 1.1;
            ast.y = -40;
            cbRef.current.onAsteroidHit();
          }
        }

        starSpawn -= dt;
        if (starSpawn <= 0 && stars.length < 2) {
          starSpawn = 2.6;
          stars.push({ x: 50 + Math.random() * (W - 100), y: -25, vy: 95 });
        }

        for (let si = stars.length - 1; si >= 0; si--) {
          const st = stars[si];
          st.y += st.vy * dt;
          if (st.y > H + 25) {
            stars.splice(si, 1);
            continue;
          }
          if (Math.hypot(shipX - st.x, shipY - st.y) < 28) {
            stars.splice(si, 1);
            cbRef.current.onStarCollected();
          }
        }
      }

      // Space backdrop
      ctx.fillStyle = '#040713';
      ctx.fillRect(0, 0, W, H);

      // Lasers
      ctx.fillStyle = '#22d3ee';
      for (const l of lasers) {
        ctx.fillRect(l.x - 2, l.y - 10, 4, 16);
      }

      // Asteroids
      for (const a of asteroids) {
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Feature Stars
      for (const st of stars) {
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(st.x, st.y, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#050814';
        ctx.font = 'bold 12px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('★', st.x, st.y + 4);
      }

      // Starfighter
      ctx.save();
      ctx.translate(shipX, shipY);
      if (hitCd > 0 && Math.floor(now / 80) % 2 === 0) ctx.globalAlpha = 0.45;
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(18, 16);
      ctx.lineTo(0, 9);
      ctx.lineTo(-18, 16);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = 'rgba(5, 8, 20, 0.8)';
      ctx.fillRect(10, 10, 230, 32);
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 12px Orbitron, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`FEATURE STARS: ${collectedStars}/${totalStars}`, 20, 30);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [collectedStars, totalStars]);

  return (
    <div className="space-y-3">
      <canvas ref={canvasRef} width={640} height={370} className="w-full max-w-[640px] mx-auto rounded-2xl border border-emerald-500/35 block" />
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-400">
          Controls: <strong className="text-emerald-300">A/D or ←/→</strong> Move Ship • <strong className="text-cyan-300">Space</strong> Blast Asteroids • Catch Gold ★!
        </span>
        <div className="flex gap-2 ml-auto">
          <button
            type="button"
            onPointerDown={() => (touchRef.current.left = true)}
            onPointerUp={() => (touchRef.current.left = false)}
            className="rounded-lg border border-emerald-500/40 bg-slate-900 px-3 py-2 font-bold text-emerald-200 cursor-pointer"
          >
            ◀ Left
          </button>
          <button
            type="button"
            onPointerDown={() => (touchRef.current.fire = true)}
            onPointerUp={() => (touchRef.current.fire = false)}
            className="rounded-lg border border-cyan-500/40 bg-cyan-500/20 px-4 py-2 font-bold text-cyan-200 cursor-pointer"
          >
            Laser
          </button>
          <button
            type="button"
            onPointerDown={() => (touchRef.current.right = true)}
            onPointerUp={() => (touchRef.current.right = false)}
            className="rounded-lg border border-emerald-500/40 bg-slate-900 px-3 py-2 font-bold text-emerald-200 cursor-pointer"
          >
            Right ▶
          </button>
        </div>
      </div>
    </div>
  );
};
