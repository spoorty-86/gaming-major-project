import React, { useEffect, useRef } from 'react';

interface PuzzleGameCanvasProps {
  paused: boolean;
  totalNodes: number;
  repairedCount: number;
  accentColor: string;
  onNodeReached: () => void;
}

export const PuzzleGameCanvas: React.FC<PuzzleGameCanvasProps> = ({
  paused,
  totalNodes,
  repairedCount,
  accentColor,
  onNodeReached,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const cbRef = useRef(onNodeReached);
  cbRef.current = onNodeReached;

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
    const nodes = [
      { x: 140, y: 100 },
      { x: 320, y: 80 },
      { x: 500, y: 115 },
      { x: 480, y: 280 },
      { x: 280, y: 300 },
      { x: 130, y: 260 },
    ]
      .slice(0, totalNodes)
      .map((n, i) => ({ ...n, repaired: i < repairedCount, id: i + 1 }));

    let dx = 60;
    let dy = 190;
    let animId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      animId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!pausedRef.current) {
        const k = keysRef.current;
        const t = touchRef.current;
        let vx = 0;
        let vy = 0;
        if (k['KeyW'] || k['ArrowUp'] || t.up) vy -= 1;
        if (k['KeyS'] || k['ArrowDown'] || t.down) vy += 1;
        if (k['KeyA'] || k['ArrowLeft'] || t.left) vx -= 1;
        if (k['KeyD'] || k['ArrowRight'] || t.right) vx += 1;

        if (vx !== 0 || vy !== 0) {
          const len = Math.hypot(vx, vy);
          dx = Math.max(24, Math.min(W - 24, dx + (vx / len) * 210 * dt));
          dy = Math.max(24, Math.min(H - 24, dy + (vy / len) * 210 * dt));
        }

        for (const nd of nodes) {
          if (!nd.repaired && Math.hypot(dx - nd.x, dy - nd.y) < 28) {
            nd.repaired = true;
            cbRef.current();
            break;
          }
        }
      }

      // Draw Cyber Circuit Board
      ctx.fillStyle = '#070b1a';
      ctx.fillRect(0, 0, W, H);

      // Circuit traces connecting nodes
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.35)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      nodes.forEach((n, i) => {
        if (i === 0) ctx.moveTo(n.x, n.y);
        else ctx.lineTo(n.x, n.y);
      });
      ctx.stroke();

      for (const n of nodes) {
        ctx.fillStyle = n.repaired ? '#10b981' : '#f97316';
        ctx.beginPath();
        ctx.arc(n.x, n.y, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = n.repaired ? '#6ee7b7' : '#fed7aa';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = '#050814';
        ctx.font = 'bold 12px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(n.repaired ? '✓' : String(n.id), n.x, n.y + 4);
      }

      // Player Scanner Drone
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(dx, dy, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = 'rgba(5, 8, 20, 0.85)';
      ctx.fillRect(10, 10, 235, 32);
      ctx.fillStyle = '#c084fc';
      ctx.font = 'bold 12px Orbitron, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`CIRCUIT NODES: ${repairedCount}/${totalNodes}`, 20, 30);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [accentColor, repairedCount, totalNodes]);

  return (
    <div className="space-y-3">
      <div className="relative flex justify-center rounded-2xl border border-purple-500/35 bg-[#070b1a] overflow-hidden">
        <canvas ref={canvasRef} width={640} height={370} className="w-full max-w-[640px] h-auto block" />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-400">
          Controls: <strong className="text-purple-300">WASD / Arrows</strong> to pilot the Repair Drone to each orange circuit node!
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
              className="rounded-lg border border-purple-500/40 bg-slate-900 px-3 py-2 font-bold text-purple-200 cursor-pointer"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
