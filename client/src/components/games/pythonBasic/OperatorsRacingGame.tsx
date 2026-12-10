import React from 'react';
import { RacingGameCanvas } from '../RacingGameCanvas';

interface Props {
  paused: boolean;
  totalCheckpoints: number;
  completedCheckpoints: number;
  onCheckpointReached: () => void;
  onObstacleHit: () => void;
}

export const OperatorsRacingGame: React.FC<Props> = (props) => {
  return <RacingGameCanvas {...props} accentColor="#f97316" />;
};
