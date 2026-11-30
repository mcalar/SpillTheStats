import assert from "node:assert/strict";
import test from "node:test";
import { normalizeRiotId } from "../src/utils/riotId";

test("normalizeRiotId trims valid IDs while preserving their casing", () => {
  assert.equal(normalizeRiotId("  Player Name#LAN  "), "Player Name#LAN");
});

test("normalizeRiotId follows the backend's Riot ID length and separator rules", () => {
  assert.equal(normalizeRiotId("1234567890123456#12345"), "1234567890123456#12345");
  assert.equal(normalizeRiotId("PlayerNameTooLong#LAN"), null);
  assert.equal(normalizeRiotId("Player#123456"), null);
  assert.equal(normalizeRiotId("Player"), null);
  assert.equal(normalizeRiotId("Player#"), null);
});
