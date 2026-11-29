import { AppError } from './errors.js';
import {
  DEFAULT_RETRY_AFTER_SECONDS,
  MATCH_COUNT,
  RIOT_MAX_RETRIES,
  RANKED_SOLO_QUEUE,
  RETRY_AFTER_LIMIT_SECONDS,
} from './config.js';
import type { RiotAccount, RiotMatch, RiotSummoner } from './riotTypes.js';

const AMERICAS_BASE_URL = 'https://americas.api.riotgames.com';
const LAN_BASE_URL = 'https://la1.api.riotgames.com';
function getApiKey(): string {
  const key = process.env.RIOT_API_KEY;
  if (!key) throw new AppError('INTERNAL');
  return key;
}

async function requestJson<T>(
  url: string,
  notFound: 'riotId' | 'skip' | 'unavailable' = 'unavailable',
): Promise<T | null> {
  let attempt = 0;
  while (attempt <= RIOT_MAX_RETRIES) {
    let response: Response;
    const apiKey = getApiKey();
    try {
      response = await fetch(url, {
        headers: { 'X-Riot-Token': apiKey },
      });
    } catch (error) {
      console.error('Riot API request failed:', error);
      throw new AppError('RIOT_UNAVAILABLE');
    }

    if (response.ok) {
      try {
        return (await response.json()) as T;
      } catch (error) {
        console.error('Riot API returned invalid JSON:', error);
        throw new AppError('RIOT_UNAVAILABLE');
      }
    }
    if (response.status === 404 && notFound === 'skip') return null;
    if (response.status === 404 && notFound === 'riotId') {
      throw new AppError('RIOT_ID_NOT_FOUND');
    }
    if (response.status === 404) throw new AppError('RIOT_UNAVAILABLE');
    if (response.status === 401 || response.status === 403) {
      console.error(`Riot API rejected the server key (${response.status}).`);
      throw new AppError('RIOT_KEY_INVALID');
    }
    if (response.status === 429) {
      const retryAfterSeconds = Number(response.headers.get('Retry-After')) || DEFAULT_RETRY_AFTER_SECONDS;
      if (attempt < RIOT_MAX_RETRIES && retryAfterSeconds <= RETRY_AFTER_LIMIT_SECONDS) {
        await new Promise((resolve) => setTimeout(resolve, retryAfterSeconds * 1000));
        attempt += 1;
        continue;
      }
      throw new AppError(
        'RIOT_RATE_LIMIT',
        undefined,
        undefined,
        retryAfterSeconds,
      );
    }
    throw new AppError('RIOT_UNAVAILABLE');
  }
  throw new AppError('RIOT_UNAVAILABLE');
}

export async function getAccount(gameName: string, tagLine: string): Promise<RiotAccount> {
  const url =
    `${AMERICAS_BASE_URL}/riot/account/v1/accounts/by-riot-id/` +
    `${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`;
  const account = await requestJson<RiotAccount>(url, 'riotId');
  if (!account) throw new AppError('RIOT_UNAVAILABLE');
  return account;
}

export async function getSummoner(puuid: string): Promise<RiotSummoner> {
  const url = `${LAN_BASE_URL}/lol/summoner/v4/summoners/by-puuid/${encodeURIComponent(puuid)}`;
  const summoner = await requestJson<RiotSummoner>(url);
  if (!summoner) throw new AppError('RIOT_UNAVAILABLE');
  return summoner;
}

export async function getMatchIds(puuid: string): Promise<string[]> {
  const url =
    `${AMERICAS_BASE_URL}/lol/match/v5/matches/by-puuid/${encodeURIComponent(puuid)}/ids` +
    `?queue=${RANKED_SOLO_QUEUE}&start=0&count=${MATCH_COUNT}`;
  const ids = await requestJson<string[]>(url);
  if (!Array.isArray(ids)) throw new AppError('RIOT_UNAVAILABLE');
  return ids;
}

export async function getMatch(matchId: string): Promise<RiotMatch | null> {
  const url = `${AMERICAS_BASE_URL}/lol/match/v5/matches/${encodeURIComponent(matchId)}`;
  return requestJson<RiotMatch>(url, 'skip');
}

export async function mapPool<T, R>(
  values: T[],
  concurrency: number,
  mapper: (value: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(values.length);
  let nextIndex = 0;
  const workerCount = Math.min(concurrency, values.length);

  await Promise.all(
    Array.from({ length: workerCount }, async () => {
      while (true) {
        const index = nextIndex;
        nextIndex += 1;
        if (index >= values.length) return;
        results[index] = await mapper(values[index]);
      }
    }),
  );
  return results;
}
