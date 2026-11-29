import assert from 'node:assert/strict';
import test from 'node:test';
import type { Axis } from '../../shared/analysis.types.js';
import { recommend } from './recommend.js';
import type { MatchStat, StaticChampion } from './types.js';

function createMatch(championId: number, win = true): MatchStat {
  return {
    matchId: `LAN_${championId}`,
    championId,
    win,
    playedAt: 1,
    durationSec: 1800,
    damageShare: 0.29,
    ccPerMin: 0.3,
    visionPerMin: 0.6,
    csPerMin: 7,
    killParticipation: 0.55,
    runes: [],
    items: [],
  };
}

function createChampion(key: number, name: string): StaticChampion {
  return {
    id: name,
    key,
    name,
    title: 'The Champion',
    blurb: '',
    classes: ['Mage'],
    lane: 'Mid',
    axes: {
      DAMAGE: 0.5,
      CONTROL: 0.5,
      VISION: 0.5,
      FARMING: 0.5,
      TEAMPLAY: 0.5,
    },
    imageUrl: '',
    splashUrl: '',
    runeIds: [],
  };
}

test('recommendation selects five champions and limits comfort picks to two', () => {
  const champions = Array.from({ length: 7 }, (_, index) =>
    createChampion(index + 1, `Champion${index + 1}`),
  );
  const stats = [
    createMatch(1),
    createMatch(1, false),
    createMatch(2),
    createMatch(2),
  ];
  const playerScores: Record<Axis, number> = {
    DAMAGE: 0.5,
    CONTROL: 0.5,
    VISION: 0.5,
    FARMING: 0.5,
    TEAMPLAY: 0.5,
  };

  const recommendations = recommend(playerScores, stats, champions);
  assert.equal(recommendations.length, 5);
  assert.equal(recommendations.filter((champion) => champion.source === 'COMFORT').length, 2);
  assert.equal(recommendations.filter((champion) => champion.source === 'NEW').length, 3);
});
