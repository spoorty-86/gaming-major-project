import React, { useState } from 'react';
import { RotateCw, CheckCircle2, Terminal } from 'lucide-react';

interface Props {
  totalStages: number;
  completedStages: number;
  onStageConnected: () => void;
}

interface PipeTile {
  id: number;
  label: string;
  rotation: number; // 0, 90, 180, 270; 0 = aligned!
}

export const InstallPipeBuilderGame: React.FC<Props> = ({
  totalStages,
  completedStages,
  onStageConnected,
}) => {
  const [tiles, setTiles] = useState<PipeTile[]>([
    { id: 1, label: 'Download Python 3', rotation: 90 },
    { id: 2, label: 'Add to PATH', rotation: 180 },
    { id: 3, label: 'Verify python --version', rotation: 270 },
    { id: 4, label: 'Create venv Box', rotation: 90 },
    { id: 5, label: 'Activate Environment', rotation: 180 },
    { id: 6, label: 'pip install & Run', rotation: 270 },
  ].slice(0, totalStages));

  const [alignedIds, setAlignedIds] = useState<number[]>([]);

  const rotateTile = (id: number) => {
    if (alignedIds.includes(id)) return;
    setTiles((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextRot = (t.rotation + 90) % 360;
        if (nextRot === 0) {
          setAlignedIds((a) => [...a, id]);
          setTimeout(() => onStageConnected(), 220);
        }
        return { ...t, rotation: nextRot };
      })
    );
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-cyan-500/30 bg-slate-900/80 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
          <Terminal className="h-4 w-4" />
          Click each setup module to rotate it until its circuit arrow points STRAIGHT UP (0°) to unlock its challenge!
        </div>
        <span className="font-display text-xs font-black text-emerald-300">
          {completedStages}/{totalStages} Connected
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {tiles.map((t) => {
          const ok = alignedIds.includes(t.id) || t.rotation === 0;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => rotateTile(t.id)}
              className={`rounded-2xl border p-5 flex flex-col items-center justify-center gap-3 transition cursor-pointer ${
                ok
                  ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                  : 'border-slate-700 bg-slate-950 text-slate-200 hover:border-cyan-400'
              }`}
            >
              <div
                className="flex h-14 w-14 items-center justify-center rounded-xl border border-cyan-400/40 bg-slate-900 transition-transform duration-200"
                style={{ transform: `rotate(${t.rotation}deg)` }}
              >
                {ok ? <CheckCircle2 className="h-7 w-7 text-emerald-400" /> : <span className="text-2xl font-black text-cyan-300">▲</span>}
              </div>
              <div className="text-center">
                <p className="font-display text-xs font-bold">{t.label}</p>
                <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1 mt-1">
                  <RotateCw className="h-3 w-3" /> {ok ? 'Aligned (0°)' : `Angle: ${t.rotation}° (Click)`}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
