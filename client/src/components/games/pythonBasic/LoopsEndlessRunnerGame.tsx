import React from 'react';
import { RunnerGameCanvas } from '../RunnerGameCanvas';

interface Props {
  paused: boolean;
  totalStages: number;
  completedStages: number;
  onOrbCollected: () => void;
  onBarrierHit: () => void;
}

export const LoopsEndlessRunnerGame: React.FC<Props> = (props) => {
  return <RunnerGameCanvas {...props} accentColor="#10b981" />;
};
