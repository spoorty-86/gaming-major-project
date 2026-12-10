import React, { useState, useEffect } from 'react';
import { Package } from 'lucide-react';

interface Props {
  paused: boolean;
  totalWaves: number;
  completedWaves: number;
  onWaveCleared: () => void;
  onMiss: () => void;
}

const ITEMS = [
  { val: '42', type: 'int' },
  { val: '3.14', type: 'float' },
  { val: '"Nova"', type: 'str' },
  { val: 'True', type: 'bool' },
  { val: '-99', type: 'int' },
  { val: '98.5', type: 'float' },
  { val: "'Py'", type: 'str' },
  { val: 'False', type: 'bool' },
];

export const DataTypesConveyorGame: React.FC<Props> = ({
  paused,
  totalWaves,
  completedWaves,
  onWaveCleared,
  onMiss,
}) => {
  const [itemIdx, setItemIdx] = useState(0);
  const [posX, setPosX] = useState(10);
  const [sortedInWave, setSortedInWave] = useState(0);

  const currentItem = ITEMS[itemIdx % ITEMS.length];

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => {
      setPosX((x) => {
        if (x >= 90) {
          onMiss();
          setItemIdx((i) => i + 1);
          return 5;
        }
        return x + 2.2;
      });
    }, 80);
    return () => clearInterval(t);
  }, [paused, onMiss]);

  const sortInto = (chosenType: string) => {
    if (paused) return;
    if (chosenType === currentItem.type) {
      const nextCount = sortedInWave + 1;
      setItemIdx((i) => i + 1);
      setPosX(5);
      if (nextCount >= 2) {
        setSortedInWave(0);
        onWaveCleared();
      } else {
        setSortedInWave(nextCount);
      }
    } else {
      onMiss();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="text-cyan-300">Sort 2 crates into the right Data Type bin to unlock each challenge!</span>
        <span className="font-display text-purple-300">
          Waves: {completedWaves}/{totalWaves} (Crate {sortedInWave + 1}/2)
        </span>
      </div>

      {/* Moving Conveyor Belt */}
      <div className="relative h-36 rounded-2xl border border-slate-700 bg-[#050914] overflow-hidden flex items-center px-6">
        <div className="absolute bottom-0 left-0 right-0 h-5 bg-repeating-linear-gradient border-t border-cyan-500/40 bg-slate-800/80" />
        <div
          className="absolute top-1/2 -translate-y-1/2 transition-all duration-75"
          style={{ left: `${posX}%` }}
        >
          <div className="rounded-xl border-2 border-amber-400 bg-amber-500/20 px-5 py-3 text-center shadow-[0_0_20px_rgba(245,158,11,0.35)]">
            <Package className="mx-auto h-5 w-5 text-amber-300 mb-1" />
            <span className="font-mono text-lg font-black text-white">{currentItem.val}</span>
          </div>
        </div>
      </div>

      {/* 4 Type Bins */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { type: 'int', desc: 'Whole numbers', color: 'border-cyan-400 bg-cyan-500/15 text-cyan-200' },
          { type: 'float', desc: 'Decimals', color: 'border-purple-400 bg-purple-500/15 text-purple-200' },
          { type: 'str', desc: 'Text in quotes', color: 'border-emerald-400 bg-emerald-500/15 text-emerald-200' },
          { type: 'bool', desc: 'True / False', color: 'border-orange-400 bg-orange-500/15 text-orange-200' },
        ].map((bin) => (
          <button
            key={bin.type}
            type="button"
            onClick={() => sortInto(bin.type)}
            className={`rounded-2xl border-2 p-4 text-center hover:brightness-125 transition cursor-pointer ${bin.color}`}
          >
            <p className="font-mono text-xl font-black">{bin.type}</p>
            <p className="text-[11px] opacity-80 mt-0.5">{bin.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );
};
