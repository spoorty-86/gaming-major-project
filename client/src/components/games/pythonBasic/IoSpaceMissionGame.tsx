import React, { useEffect, useRef } from 'react';

interface Props {
  paused: boolean;
  totalDishes: number;
  linkedDishes: number;
  onDishLinked: () => void;
  onMeteorHit: () => void;
}

export const IoSpaceMissionGame: React.FC<Props> = ({
  paused,
  totalDishes,
  linkedDishes,
  onDishLinked,
  onMeteorHit,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const cbRef = useRef({ onDishLinked, onMeteorHit });
  cbRef.current = { onDishLinked, onMeteorHit };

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
    const dishes = [
      { x: 150, y: 70, tag: 'input()' },
      { x: 490, y: 80, tag: 'print()' },
      { x: 520, y: 290, tag: 'f"{x}"' },
      { x: 170, y: 300, tag: 'int()' },
      { x: 330, y: 185, tag: 'sep=' },
      { x: 340, y: 65, tag: 'end=' },
    ]
      .slice(0, totalDishes)
      .map((d, i) => ({ ...d, linked: i < linkedDishes }));

    const meteors = [
      { x: 260, y: 110, vx: 130, vy: 95 },
      { x: 420, y: 240, vx: -115, vy: 110 },
    ];

    let rx = 60;
    let ry = 185;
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
        let dx = 0;
        let dy = 0;
        if (k['KeyW'] || k['ArrowUp'] || t.up) dy -= 1;
        if (k['KeyS'] || k['ArrowDown'] || t.down) dy += 1;
        if (k['KeyA'] || k['ArrowLeft'] || t.left) dx -= 1;
        if (k['KeyD'] || k['ArrowRight'] || t.right) dx += 1;
        if (dx !== 0 || dy !== 0) {
          const len = Math.hypot(dx, dy);
          rx = Math.max(20, Math.min(W - 20, rx + (dx / len) * 205 * dt));
          ry = Math.max(20, Math.min(H - 20, ry + (dy / len) * 205 * dt));
        }

        for (const m of meteors) {
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          if (m.x < 18 || m.x > W - 18) m.vx *= -1;
          if (m.y < 18 || m.y > H - 18) m.vy *= -1;
          if (hitCd <= 0 && Math.hypot(rx - m.x, ry - m.y) < 24) {
            hitCd = 1.1;
            cbRef.current.onMeteorHit();
          }
        }

        for (const d of dishes) {
          if (!d.linked && Math.hypot(rx - d.x, ry - d.y) < 28) {
            d.linked = true;
            cbRef.current.onDishLinked();
            break;
          }
        }
      }

      // Mars Space Surface
      ctx.fillStyle = '#180c08';
      ctx.fillRect(0, 0, W, H);

      // Craters
      ctx.fillStyle = 'rgba(249, 115, 22, 0.12)';
      [
        [120, 140, 32],
        [380, 120, 40],
        [460, 260, 28],
      ].forEach(([cx, cy, cr]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();
      });

      // Satellite Dishes
      for (const d of dishes) {
        if (d.linked) continue;
        ctx.fillStyle = '#0ea5e9';
        ctx.beginPath();
        ctx.arc(d.x, d.y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(d.tag, d.x, d.y + 28);
      }

      // Meteors
      for (const m of meteors) {
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(m.x, m.y, 12, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rover
      ctx.save();
      if (hitCd > 0 && Math.floor(now / 80) % 2 === 0) ctx.globalAlpha = 0.45;
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(rx - 14, ry - 11, 28, 22);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(rx - 6, ry - 6, 12, 8);
      ctx.restore();

      ctx.fillStyle = 'rgba(5, 8, 20, 0.8)';
      ctx.fillRect(10, 10, 235, 30);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 12px Orbitron, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`SIGNAL DISHES: ${linkedDishes}/${totalDishes}`, 20, 29);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [linkedDishes, totalDishes]);

  return (
    <div className="space-y-3">
      <canvas ref={canvasRef} width={640} height={370} className="w-full max-w-[640px] mx-auto rounded-2xl border border-orange-500/35 block" />
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-400">
          Controls: <strong className="text-orange-300">WASD / Arrows</strong> Drive Mars Rover • Link cyan I/O Signal Dishes!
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
              className="rounded-lg border border-orange-500/40 bg-slate-900 px-3 py-2 font-bold text-orange-200 cursor-pointer"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
