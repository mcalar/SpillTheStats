import assert from 'node:assert/strict';
import test from 'node:test';
import { computePlaystyle } from './playstyle.js';
import type { MatchStat } from './types.js';

function createMatch(): MatchStat {
  return {
    matchId: 'LAN_1',
    championId: 1,
    win: true,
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

test('computePlaystyle reproduces the specified metric example and warning', () => {
  const result = computePlaystyle([createMatch()]);
  assert.deepEqual(result.scores, {
    DAMAGE: 0.944,
    CONTROL: 0.077,
    VISION: 0.143,
    FARMING: 0.8,
    TEAMPLAY: 0.571,
  });
  assert.deepEqual(result.tags.map((tag) => tag.key), [
    'HIGH_DAMAGE',
    'LOW_CONTROL',
    'LOW_VISION',
  ]);
  assert.equal(result.warning.reason, 'FEW_GAMES');
});
