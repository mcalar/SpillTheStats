import type {
  AssetRef,
  Axis,
  RecommendedChampion,
  TagRef,
} from '../../shared/analysis.types.js';
import {
  AXES,
  AXIS_LABEL,
  CHAMPION_TAG_AXIS_THRESHOLD,
  COMFORT_GAMES_CAP,
  COMFORT_WEIGHT,
  FIT_WEIGHT,
  MAX_COMFORT,
  MAX_PER_CLASS,
  MIN_COMFORT_FIT,
  MIN_COMFORT_GAMES,
  RECOMMENDATION_COUNT,
} from './config.js';
import { getRune } from './staticData.js';
import type { MatchStat, StaticChampion } from './types.js';

const round3 = (value: number) => Math.round(value * 1000) / 1000;

export function fitScore(player: Record<Axis, number>, champion: Record<Axis, number>): number {
  const distance =
    AXES.reduce((sum, axis) => sum + Math.abs(player[axis] - champion[axis]), 0) / AXES.length;
  return round3(1 - distance);
}

export function championTags(champion: StaticChampion): TagRef[] {
  const tags: TagRef[] = [
    { key: `LANE_${champion.lane.toUpperCase()}`, label: champion.lane },
  ];
  const topAxes = AXES
    .filter((axis) => champion.axes[axis] >= CHAMPION_TAG_AXIS_THRESHOLD)
    .sort((left, right) => champion.axes[right] - champion.axes[left])
    .slice(0, 2);

  for (const axis of (topAxes.length > 0 ? topAxes : [AXES
    .slice()
    .sort((left, right) => champion.axes[right] - champion.axes[left])[0]])) {
    tags.push({ key: axis, label: AXIS_LABEL[axis] });
  }

  return tags;
}

export function pickRunes(champion: StaticChampion, stats: MatchStat[]): AssetRef[] {
  const championMatches = stats.filter(
    (match) => match.championId === champion.key && match.runes.length >= 6,
  );
  let runeIds = champion.runeIds;

  if (championMatches.length > 0) {
    const counts = new Map<number, number>();
    for (const match of championMatches) {
      counts.set(match.runes[0], (counts.get(match.runes[0]) ?? 0) + 1);
    }

    const mostCommonKeystone = [...counts.entries()]
      .sort((left, right) => right[1] - left[1] || left[0] - right[0])[0][0];
    const mostRecentMatch = championMatches
      .filter((match) => match.runes[0] === mostCommonKeystone)
      .sort((left, right) => right.playedAt - left.playedAt)[0];
    runeIds = mostRecentMatch.runes.slice(0, 6);
  }

  return runeIds
    .map((runeId) => getRune(runeId))
    .filter((rune): rune is NonNullable<typeof rune> => rune !== undefined)
    .map(({ id, name, imageUrl }) => ({ id, name, imageUrl }));
}

interface PickedChampion {
  champion: StaticChampion;
  fit: number;
  rankScore: number;
  games: number;
  wins: number;
  source: RecommendedChampion['source'];
}

export function recommend(
  playerScores: Record<Axis, number>,
  stats: MatchStat[],
  champions: StaticChampion[],
): RecommendedChampion[] {
  const played = new Map<number, { games: number; wins: number }>();
  for (const match of stats) {
    const counts = played.get(match.championId) ?? { games: 0, wins: 0 };
    counts.games += 1;
    if (match.win) counts.wins += 1;
    played.set(match.championId, counts);
  }

  const ranked = champions.map((champion) => {
    const record = played.get(champion.key) ?? { games: 0, wins: 0 };
    const fit = fitScore(playerScores, champion.axes);
    const comfort = record.games > 0
      ? 0.5 * Math.min(record.games / COMFORT_GAMES_CAP, 1) +
        0.5 * ((record.wins + 1) / (record.games + 2))
      : 0;
    const comfortFinal = FIT_WEIGHT * fit + COMFORT_WEIGHT * comfort;
    return { champion, fit, comfortFinal, ...record };
  });
  const picked: PickedChampion[] = [];

  const respectsVariety = (champion: StaticChampion) =>
    picked.filter((entry) => entry.champion.classes[0] === champion.classes[0]).length <
    MAX_PER_CLASS;
  const addPick = (
    entry: (typeof ranked)[number],
    source: RecommendedChampion['source'],
    rankScore: number,
  ) => {
    picked.push({
      champion: entry.champion,
      fit: entry.fit,
      rankScore,
      games: entry.games,
      wins: entry.wins,
      source,
    });
  };

  const comfortPool = ranked
    .filter((entry) => entry.games >= MIN_COMFORT_GAMES && entry.fit >= MIN_COMFORT_FIT)
    .sort((left, right) =>
      right.comfortFinal - left.comfortFinal || left.champion.name.localeCompare(right.champion.name),
    );
  for (const entry of comfortPool) {
    if (picked.filter((item) => item.source === 'COMFORT').length >= MAX_COMFORT) break;
    if (respectsVariety(entry.champion)) addPick(entry, 'COMFORT', entry.comfortFinal);
  }

  const newPool = ranked
    .filter(
      (entry) =>
        entry.games < MIN_COMFORT_GAMES &&
        !picked.some((item) => item.champion.key === entry.champion.key),
    )
    .sort((left, right) => right.fit - left.fit || left.champion.name.localeCompare(right.champion.name));
  for (const entry of newPool) {
    if (picked.length >= RECOMMENDATION_COUNT) break;
    if (respectsVariety(entry.champion)) addPick(entry, 'NEW', entry.fit);
  }

  if (picked.length < RECOMMENDATION_COUNT) {
    const remaining = ranked
      .filter((entry) => !picked.some((item) => item.champion.key === entry.champion.key))
      .sort((left, right) => right.fit - left.fit || left.champion.name.localeCompare(right.champion.name));
    for (const entry of remaining) {
      if (picked.length >= RECOMMENDATION_COUNT) break;
      addPick(entry, entry.games >= MIN_COMFORT_GAMES ? 'COMFORT' : 'NEW', entry.fit);
    }
  }

  return picked
    .sort((left, right) => right.rankScore - left.rankScore || left.champion.name.localeCompare(right.champion.name))
    .map(({ champion, fit, games, wins, source }) => ({
      id: champion.id,
      key: champion.key,
      name: champion.name,
      title: champion.title,
      description: champion.blurb,
      imageUrl: champion.imageUrl,
      splashUrl: champion.splashUrl,
      tags: championTags(champion),
      fitScore: fit,
      source,
      games,
      wins,
      runes: pickRunes(champion, stats),
      items: [],
    }));
}
