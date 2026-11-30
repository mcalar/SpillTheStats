import assert from 'node:assert/strict';
import test from 'node:test';
import { parseRiotId } from './parse.js';

test('parseRiotId splits on the last separator and normalizes its cache key', () => {
  assert.deepEqual(parseRiotId(' Alpha#Beta#TAG '), {
    gameName: 'Alpha#Beta',
    tagLine: 'TAG',
    key: 'alpha#beta#tag',
  });
});

test('parseRiotId rejects missing, empty, and oversized parts', () => {
  for (const value of ['Alpha', '#TAG', 'Alpha#', `${'A'.repeat(17)}#TAG`, 'Alpha#123456']) {
    assert.throws(() => parseRiotId(value), { code: 'INVALID_RIOT_ID' });
  }
});
