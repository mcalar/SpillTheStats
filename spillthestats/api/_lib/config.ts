import type { Axis } from '../../shared/analysis.types.js';

export const AXES: Axis[] = ['DAMAGE', 'CONTROL', 'VISION', 'FARMING', 'TEAMPLAY'];

export const AXIS_LABEL: Record<Axis, string> = {
  DAMAGE: 'Damage',
  CONTROL: 'Control',
  VISION: 'Vision',
  FARMING: 'Farming',
  TEAMPLAY: 'Teamplay',
};

export const RANGES: Record<
  Axis,
  {
    metric: 'damageShare' | 'ccPerMin' | 'visionPerMin' | 'csPerMin' | 'killParticipation';
    low: number;
    high: number;
  }
> = {
  DAMAGE: { metric: 'damageShare', low: 0.12, high: 0.3 },
  CONTROL: { metric: 'ccPerMin', low: 0.2, high: 1.5 },
  VISION: { metric: 'visionPerMin', low: 0.4, high: 1.8 },
  FARMING: { metric: 'csPerMin', low: 3, high: 8 },
  TEAMPLAY: { metric: 'killParticipation', low: 0.35, high: 0.7 },
};

export const LEVEL_LOW = 0.35;
export const LEVEL_HIGH = 0.65;
export const MAX_PLAYER_TAGS = 3;
export const CHAMPION_TAG_AXIS_THRESHOLD = 0.6;
export const RANKED_SOLO_QUEUE = 420;
export const MIN_GAME_SECONDS = 300;
export const MIN_GAMES_CONCLUSIVE = 10;
export const RECOMMENDATION_COUNT = 5;
export const MAX_COMFORT = 2;
export const MIN_COMFORT_GAMES = 2;
export const MIN_COMFORT_FIT = 0.6;
export const MAX_PER_CLASS = 3;
export const FIT_WEIGHT = 0.7;
export const COMFORT_WEIGHT = 0.3;
export const COMFORT_GAMES_CAP = 5;
export const MAX_MATCHES = 20;
export const COOLDOWN_SECONDS = Number(process.env.COOLDOWN_SECONDS ?? 30);
export const MATCH_COUNT = Math.min(Number(process.env.MATCH_COUNT ?? 20), MAX_MATCHES);
export const RIOT_CONCURRENCY = 5;
export const RIOT_MAX_RETRIES = 1;
export const RETRY_AFTER_LIMIT_SECONDS = 3;
export const DEFAULT_RETRY_AFTER_SECONDS = 1;
export const DATA_DRAGON_LOCALE = process.env.DDRAGON_LOCALE ?? 'en_US';
export const DEFAULT_CHAMPION_LANE: 'Top' | 'Jungle' | 'Mid' | 'Bot' | 'Support' = 'Mid';

export const CLASS_AXES: Record<string, Record<Axis, number>> = {
  Assassin: { DAMAGE: 0.9, CONTROL: 0.3, VISION: 0.4, FARMING: 0.5, TEAMPLAY: 0.3 },
  Fighter: { DAMAGE: 0.7, CONTROL: 0.5, VISION: 0.3, FARMING: 0.6, TEAMPLAY: 0.5 },
  Mage: { DAMAGE: 0.8, CONTROL: 0.6, VISION: 0.4, FARMING: 0.7, TEAMPLAY: 0.5 },
  Marksman: { DAMAGE: 0.9, CONTROL: 0.2, VISION: 0.2, FARMING: 0.9, TEAMPLAY: 0.5 },
  Support: { DAMAGE: 0.2, CONTROL: 0.7, VISION: 0.9, FARMING: 0.1, TEAMPLAY: 0.9 },
  Tank: { DAMAGE: 0.3, CONTROL: 0.9, VISION: 0.5, FARMING: 0.4, TEAMPLAY: 0.8 },
};

export const CLASS_DEFAULT_LANE: Record<string, 'Top' | 'Jungle' | 'Mid' | 'Bot' | 'Support'> = {
  Marksman: 'Bot',
  Support: 'Support',
  Mage: 'Mid',
  Assassin: 'Mid',
  Fighter: 'Top',
  Tank: 'Top',
};
