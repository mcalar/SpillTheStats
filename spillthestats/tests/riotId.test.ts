import assert from "node:assert/strict";
import test from "node:test";
import { normalizeRiotId } from "../src/utils/riotId";
import { parseRiotId } from "../shared/riotId.js";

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

test("parseRiotId accepts a name and tag and trims surrounding whitespace", () => {
  assert.deepEqual(parseRiotId(" Alpha#LAN "), {
    gameName: "Alpha",
    tagLine: "LAN",
    key: "alpha#lan",
  });
});

test("parseRiotId splits on the last separator", () => {
  assert.deepEqual(parseRiotId("Alpha#Beta#TAG"), {
    gameName: "Alpha#Beta",
    tagLine: "TAG",
    key: "alpha#beta#tag",
  });
});

test("parseRiotId rejects missing, empty, and oversized parts", () => {
  for (const value of [null, "Alpha", "#TAG", "Alpha#", `${"A".repeat(17)}#TAG`, "Alpha#123456"]) {
    assert.equal(parseRiotId(value), null, `expected ${value} to be rejected`);
  }
});
