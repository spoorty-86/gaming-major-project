import React from 'react';
import { Arena3D } from '../../Arena3D';

interface Props {
  paused: boolean;
  totalTargets: number;
  playerHp: number;
  skinColors: { primary_color: string; secondary_color: string; visor_color: string };
  onMissionTrigger: () => void;
  onPenalty: () => void;
  onHeal: (amt: number) => void;
}

export const PythonBattleArenaGame: React.FC<Props> = ({
  paused,
  totalTargets,
  playerHp,
  skinColors,
  onMissionTrigger,
  onPenalty,
  onHeal,
}) => {
  return (
    <div className="h-[450px] w-full">
      <Arena3D
        worldSlug="python"
        initialEnemyCount={totalTargets}
        enemySpeed={3.0}
        enemyHp={40}
        paused={paused}
        playerHp={playerHp}
        skinColors={skinColors}
        onEnemyDefeated={onMissionTrigger}
        onPlayerDamaged={onPenalty}
        onPlayerHealed={onHeal}
      />
    </div>
  );
};
