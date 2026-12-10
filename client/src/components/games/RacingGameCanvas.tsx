import React, { useEffect, useRef } from 'react';

interface RacingGameCanvasProps {
  paused: boolean;
  totalCheckpoints: number;
  completedCheckpoints: number;
  accentColor: string;
  onCheckpointReached: () => void;
  onObstacleHit: () => void;
}

export const RacingGameCanvas: React.FC<RacingGameCanvasProps> = ({
  paused,
  totalCheckpoints,
  completedCheckpoints,
  accentColor,
  onCheckpointReached,
  onObstacleHit,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const callbacksRef = useRef({ onCheckpointReached, onObstacleHit });
  callbacksRef.current = { onCheckpointReached, onObstacleHit };

  const keysRef = useRef<Record<string, boolean>>({});
  const touchRef = useRef({ left: false, right: false, boost: false });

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
    const roadLeft = 90;
    const roadRight = W - 90;
    const roadW = roadRight - roadLeft;

    let carX = W / 2;
    const carY = H - 75;
    let speed = 230;
    let distance = 0;
    let nextCheckpointDist = 650;
    let roadOffset = 0;
    let hitCooldown = 0;
    let animId = 0;

    const obstacles: Array<{ x: number; y: number; w: number; h: number }> = [
      { x: roadLeft + 45, y: -60, w: 42, h: 42 },
      { x: roadLeft + roadW / 2 - 20, y: -260, w: 42, h: 42 },
      { x: roadRight - 85, y: -440, w: 42, h: 42 },
    ];

    let last = performance.now();

    const loop = (now: number) => {
      animId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!pausedRef.current) {
        hitCooldown = Math.max(0, hitCooldown - dt);
        const k = keysRef.current;
        const t = touchRef.current;

        const steerLeft = k['ArrowLeft'] || k['KeyA'] || t.left;
        const steerRight = k['ArrowRight'] || k['KeyD'] || t.right;
        const boost = k['ArrowUp'] || k['KeyW'] || k['ShiftLeft'] || t.boost;

        if (steerLeft) carX -= 280 * dt;
        if (steerRight) carX += 280 * dt;
        carX = Math.max(roadLeft + 24, Math.min(roadRight - 24, carX));

        speed = boost ? 390 : 240;
        distance += speed * dt;
        roadOffset = (roadOffset + speed * dt) % 60;

        // Move obstacles
        for (const ob of obstacles) {
          ob.y += speed * dt;
          if (ob.y > H + 40) {
            ob.y = -60 - Math.random() * 140;
            ob.x = roadLeft + 20 + Math.random() * (roadW - 65);
          }

          // Collision with car
          if (
            hitCooldown <= 0 &&
            Math.abs(carX - (ob.x + ob.w / 2)) < 28 &&
            Math.abs(carY - (ob.y + ob.h / 2)) < 30
          ) {
            hitCooldown = 1.1;
            ob.y = -120;
            callbacksRef.current.onObstacleHit();
          }
        }

        // Checkpoint trigger
        if (distance >= nextCheckpointDist) {
          nextCheckpointDist += 720;
          callbacksRef.current.onCheckpointReached();
        }
      }

      // Draw Neon Highway Background
      ctx.fillStyle = '#050814';
      ctx.fillRect(0, 0, W, H);

      // Side neon grass/grid
      ctx.fillStyle = '#091126';
      ctx.fillRect(roadLeft, 0, roadW, H);

      // Road edges
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(roadLeft, 0);
      ctx.lineTo(roadLeft, H);
      ctx.moveTo(roadRight, 0);
      ctx.lineTo(roadRight, H);
      ctx.stroke();

      // Dashed lanes
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.lineWidth = 3;
      ctx.setLineDash([28, 32]);
      ctx.lineDashOffset = -roadOffset;
      for (let lane = 1; lane <= 2; lane++) {
        const lx = roadLeft + (roadW / 3) * lane;
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, H);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Draw Checkpoint Finish Gate approaching
      const distToCp = nextCheckpointDist - distance;
      if (distToCp < H) {
        const cpY = carY - distToCp;
        ctx.fillStyle = 'rgba(16, 185, 129, 0.35)';
        ctx.fillRect(roadLeft, cpY - 10, roadW, 20);
        ctx.fillStyle = '#6ee7b7';
        ctx.font = 'bold 13px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`CHECKPOINT ${completedCheckpoints + 1}/${totalCheckpoints}`, W / 2, cpY + 4);
      }

      // Draw Obstacles (Cyber Barrels / Cones)
      for (const ob of obstacles) {
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
        ctx.strokeStyle = '#fda4af';
        ctx.lineWidth = 2;
        ctx.strokeRect(ob.x + 3, ob.y + 3, ob.w - 6, ob.h - 6);
      }

      // Draw Player Cyber Racer Car
      ctx.save();
      ctx.translate(carX, carY);
      if (hitCooldown > 0 && Math.floor(now / 80) % 2 === 0) {
        ctx.globalAlpha = 0.45;
      }
      // Thruster flame
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(-8, 22);
      ctx.lineTo(8, 22);
      ctx.lineTo(0, 34 + Math.random() * 8);
      ctx.closePath();
      ctx.fill();

      // Car body
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.roundRect(-18, -26, 36, 48, 8);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-12, -16, 24, 14);
      ctx.restore();

      // HUD overlay
      ctx.fillStyle = 'rgba(5, 8, 20, 0.8)';
      ctx.fillRect(10, 10, 195, 44);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 12px Orbitron, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`SPEED: ${Math.round(speed)} KM/H`, 20, 29);
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(`CHECKPOINTS: ${completedCheckpoints}/${totalCheckpoints}`, 20, 46);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [accentColor, completedCheckpoints, totalCheckpoints]);

  return (
    <div className="space-y-3">
      <div className="relative flex justify-center rounded-2xl border border-cyan-500/30 bg-[#050814] overflow-hidden">
        <canvas ref={canvasRef} width={640} height={390} className="w-full max-w-[640px] h-auto block" />
      </div>

      {/* Desktop + Mobile Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-400 hidden sm:inline">
          Controls: <strong className="text-cyan-300">A / D</strong> or <strong className="text-cyan-300">← / →</strong> Steer •{' '}
          <strong className="text-orange-300">W / ↑</strong> Nitro Boost
        </span>
        <div className="flex gap-2 ml-auto">
          <button
            type="button"
            onPointerDown={() => (touchRef.current.left = true)}
            onPointerUp={() => (touchRef.current.left = false)}
            onPointerLeave={() => (touchRef.current.left = false)}
            className="rounded-xl border border-cyan-500/40 bg-slate-900 px-4 py-2 font-bold text-cyan-200 cursor-pointer"
          >
            ◀ Left
          </button>
          <button
            type="button"
            onPointerDown={() => (touchRef.current.boost = true)}
            onPointerUp={() => (touchRef.current.boost = false)}
            onPointerLeave={() => (touchRef.current.boost = false)}
            className="rounded-xl border border-orange-500/40 bg-orange-500/20 px-4 py-2 font-bold text-orange-200 cursor-pointer"
          >
            ⚡ Boost
          </button>
          <button
            type="button"
            onPointerDown={() => (touchRef.current.right = true)}
            onPointerUp={() => (touchRef.current.right = false)}
            onPointerLeave={() => (touchRef.current.right = false)}
            className="rounded-xl border border-cyan-500/40 bg-slate-900 px-4 py-2 font-bold text-cyan-200 cursor-pointer"
          >
            Right ▶
          </button>
        </div>
      </div>
    </div>
  );
};
