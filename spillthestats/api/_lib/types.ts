import type { Axis } from '../../shared/analysis.types.js';

export interface MatchStat {
  matchId: string;
  championId: number;
  win: boolean;
  playedAt: number;
  durationSec: number;
  damageShare: number;
  ccPerMin: number;
  visionPerMin: number;
  csPerMin: number;
  killParticipation: number;
  runes: number[];
  items: number[];
}

export type CachedMatch =
  | { matchId: string; eligible: false }
  | ({ eligible: true } & MatchStat);

export interface StaticChampion {
  id: string;
  key: number;
  name: string;
  title: string;
  blurb: string;
  classes: string[];
  lane: 'Top' | 'Jungle' | 'Mid' | 'Bot' | 'Support';
  axes: Record<Axis, number>;
  imageUrl: string;
  splashUrl: string;
  runeIds: number[];
}

export interface StaticRune {
  id: number;
  name: string;
  imageUrl: string;
}

export interface StaticItem {
  id: number;
  name: string;
  imageUrl: string;
}

export interface StaticMeta {
  patch: string;
  locale: string;
  generatedAt: string;
}
