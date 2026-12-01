/// <reference types="node" />

import assert from "node:assert/strict";
import test from "node:test";
import type { AnalysisResponse } from "../shared/analysis.types.js";
import {
  analyze,
  AnalysisApiError,
  getSaved,
} from "../src/api/analysisClient";

const responseBody: AnalysisResponse = {
  profile: {
    riotId: "Player#LAN",
    gameName: "Player",
    tagLine: "LAN",
    region: "LAN",
    profileIconUrl: null,
    summonerLevel: null,
  },
  playstyle: {
    tags: [],
    scores: {
      DAMAGE: 0.5,
      CONTROL: 0.5,
      VISION: 0.5,
      FARMING: 0.5,
      TEAMPLAY: 0.5,
    },
    gamesAnalyzed: 0,
  },
  warning: {
    inconclusive: false,
    reason: null,
    message: null,
  },
  recommendations: [],
  meta: {
    patch: "test",
    analyzedAt: "2026-01-01T00:00:00.000Z",
    nextAllowedAt: "2026-01-01T00:00:30.000Z",
    cached: false,
  },
};

test("analyze posts Riot ID and remake flag and returns the analysis", async () => {
  const originalFetch = globalThis.fetch;
  let requestUrl = "";
  let requestInit: RequestInit | undefined;
  globalThis.fetch = async (input, init) => {
    requestUrl = String(input);
    requestInit = init;
    return new Response(JSON.stringify(responseBody), { status: 200 });
  };

  try {
    assert.deepEqual(await analyze("Player#LAN", true), responseBody);
    assert.equal(requestUrl, "/api/analysis");
    assert.equal(requestInit?.method, "POST");
    assert.deepEqual(JSON.parse(String(requestInit?.body)), {
      riotId: "Player#LAN",
      remake: true,
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("getSaved returns null when there is no saved analysis", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        error: {
          code: "NOT_ANALYZED",
          message: "No saved analysis was found.",
        },
      }),
      { status: 404 },
    );

  try {
    assert.equal(await getSaved("Player#LAN"), null);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("analysis errors preserve cooldown details for the UI", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        error: {
          code: "COOLDOWN",
          message: "Wait before retrying.",
          retryAfterSeconds: 12,
        },
      }),
      { status: 429 },
    );

  try {
    await assert.rejects(analyze("Player#LAN", true), (error: unknown) => {
      assert.ok(error instanceof AnalysisApiError);
      assert.equal(error.code, "COOLDOWN");
      assert.equal(error.retryAfterSeconds, 12);
      return true;
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("non-JSON responses expose the HTTP status and content type", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response("<!doctype html>", {
      status: 404,
      headers: { "content-type": "text/html" },
    });

  try {
    await assert.rejects(
      getSaved("Player#LAN"),
      /HTTP 404 \(text\/html\); expected JSON/,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
