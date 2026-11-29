import type { Axis, Level, PlaystyleTag, Warning } from '../../shared/analysis.types.js';
import {
  AXES,
  AXIS_LABEL,
  LEVEL_HIGH,
  LEVEL_LOW,
  MAX_PLAYER_TAGS,
  MIN_GAMES_CONCLUSIVE,
  RANGES,
} from './config.js';
import type { MatchStat } from './types.js';

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const round3 = (value: number) => Math.round(value * 1000) / 1000;

function buildWarning(gamesAnalyzed: number, tagCount: number): Warning {
  if (gamesAnalyzed < MIN_GAMES_CONCLUSIVE) {
    return {
      inconclusive: true,
      reason: 'FEW_GAMES',
      message: `Only ${gamesAnalyzed} ranked games were found. The result may not be conclusive.`,
    };
  }

  if (tagCount === 0) {
    return {
      inconclusive: true,
      reason: 'MIXED_PLAYSTYLE',
      message: 'Your playstyle is very mixed. The result may not be conclusive.',
    };
  }

  return { inconclusive: false, reason: null, message: null };
}

export function computePlaystyle(stats: MatchStat[]) {
  if (stats.length === 0) {
    throw new Error('computePlaystyle requires at least one match.');
  }

  const scores = {} as Record<Axis, number>;
  for (const axis of AXES) {
    const { metric, low, high } = RANGES[axis];
    const average = stats.reduce((sum, match) => sum + match[metric], 0) / stats.length;
    scores[axis] = round3(clamp01((average - low) / (high - low)));
  }

  const tags: PlaystyleTag[] = AXES
    .filter((axis) => scores[axis] < LEVEL_LOW || scores[axis] > LEVEL_HIGH)
    .sort((left, right) => Math.abs(scores[right] - 0.5) - Math.abs(scores[left] - 0.5))
    .slice(0, MAX_PLAYER_TAGS)
    .map((axis) => {
      const level: Exclude<Level, 'MEDIUM'> = scores[axis] > LEVEL_HIGH ? 'HIGH' : 'LOW';
      return {
        axis,
        level,
        score: scores[axis],
        key: `${level}_${axis}`,
        label: `${level === 'HIGH' ? 'High' : 'Low'} ${AXIS_LABEL[axis]}`,
      };
    });

  return {
    scores,
    tags,
    warning: buildWarning(stats.length, tags.length),
    gamesAnalyzed: stats.length,
  };
}
