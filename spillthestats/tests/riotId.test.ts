import assert from 'node:assert/strict';
import test from 'node:test';
import { parseRiotId } from '../shared/riotId.js';

test('parseRiotId accepts a name and tag and trims surrounding whitespace', () => {
  assert.deepEqual(parseRiotId(' Alpha#LAN '), {
    gameName: 'Alpha',
    tagLine: 'LAN',
    key: 'alpha#lan',
  });
});

test('parseRiotId splits on the last separator', () => {
  assert.deepEqual(parseRiotId('Alpha#Beta#TAG'), {
    gameName: 'Alpha#Beta',
    tagLine: 'TAG',
    key: 'alpha#beta#tag',
  });
});

test('parseRiotId rejects missing, empty, and oversized parts', () => {
  for (const value of [null, 'Alpha', '#TAG', 'Alpha#', `${'A'.repeat(17)}#TAG`, 'Alpha#123456']) {
    assert.equal(parseRiotId(value), null, `expected ${value} to be rejected`);
  }
});
