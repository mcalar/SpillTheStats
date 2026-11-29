import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { AnalysisResponse } from '../shared/analysis.types.js';
import {
  COOLDOWN_SECONDS,
  RIOT_CONCURRENCY,
} from './_lib/config.js';
import { AppError, sendError } from './_lib/errors.js';
import { extractMatchStat } from './_lib/matchStats.js';
import { parseRiotId } from './_lib/parse.js';
import { computePlaystyle } from './_lib/playstyle.js';
import { recommend } from './_lib/recommend.js';
import { getChampions, getPatch, getProfileIconUrl } from './_lib/staticData.js';
import { getByRiotKey, save } from './_lib/store.js';
import {
  getAccount,
  getMatch,
  getMatchIds,
  getSummoner,
  mapPool,
} from './_lib/riot.js';
import type { RiotSummoner } from './_lib/riotTypes.js';
import type { CachedMatch } from './_lib/types.js';

function getNextAllowedAt(analyzedAt: Date): string {
  return new Date(analyzedAt.getTime() + COOLDOWN_SECONDS * 1000).toISOString();
}

function asCachedResult(result: AnalysisResponse, analyzedAt: Date): AnalysisResponse {
  return {
    ...result,
    meta: {
      ...result.meta,
      nextAllowedAt: getNextAllowedAt(analyzedAt),
      cached: true,
    },
  };
}

async function handleGet(req: VercelRequest, res: VercelResponse): Promise<void> {
  const parsed = parseRiotId(req.query.riotId);
  const stored = await getByRiotKey(parsed.key);
  if (!stored) throw new AppError('NOT_ANALYZED');
  res.status(200).json(asCachedResult(stored.result, stored.analyzedAt));
}

async function handlePost(req: VercelRequest, res: VercelResponse): Promise<void> {
  const body =
    typeof req.body === 'object' && req.body !== null
      ? (req.body as Record<string, unknown>)
      : {};
  const parsed = parseRiotId(body.riotId);
  const remake = body.remake === true;
  const stored = await getByRiotKey(parsed.key);

  if (stored && !remake) {
    res.status(200).json(asCachedResult(stored.result, stored.analyzedAt));
    return;
  }

  if (stored && remake) {
    const remainingMs =
      stored.analyzedAt.getTime() + COOLDOWN_SECONDS * 1000 - Date.now();
    if (remainingMs > 0) {
      throw new AppError('COOLDOWN', undefined, undefined, Math.ceil(remainingMs / 1000));
    }
  }

  const account = stored
    ? null
    : await getAccount(parsed.gameName, parsed.tagLine);
  const puuid = stored?.puuid ?? account?.puuid;
  if (!puuid) throw new AppError('RIOT_UNAVAILABLE');

  let summoner: RiotSummoner | null = null;
  try {
    summoner = await getSummoner(puuid);
  } catch (error) {
    console.warn('Unable to fetch optional summoner profile data:', error);
  }

  const matchIds = await getMatchIds(puuid);
  const cachedById = new Map<string, CachedMatch>(
    (stored?.matches ?? []).map((match) => [match.matchId, match]),
  );
  const missingIds = matchIds.filter((matchId) => !cachedById.has(matchId));
  const fetchedMatches = await mapPool(missingIds, RIOT_CONCURRENCY, async (matchId) => {
    const match = await getMatch(matchId);
    if (!match) return null;
    const stat = extractMatchStat(match, puuid);
    return stat
      ? ({ eligible: true, ...stat } satisfies CachedMatch)
      : ({ matchId, eligible: false } satisfies CachedMatch);
  });
  const fetchedById = new Map(
    missingIds.map((matchId, index) => [matchId, fetchedMatches[index]]),
  );
  const matches = matchIds.flatMap((matchId) => {
    const cached = cachedById.get(matchId);
    const fetched = fetchedById.get(matchId);
    const result = cached ?? fetched;
    return result ? [result] : [];
  });
  const stats = matches.filter(
    (match): match is Extract<CachedMatch, { eligible: true }> => match.eligible,
  );
  if (stats.length === 0) throw new AppError('NO_RANKED_GAMES');

  const playstyle = computePlaystyle(stats);
  const analyzedAt = new Date();
  const gameName = account?.gameName ?? parsed.gameName;
  const tagLine = account?.tagLine ?? parsed.tagLine;
  const result: AnalysisResponse = {
    profile: {
      riotId: `${gameName}#${tagLine}`,
      gameName,
      tagLine,
      region: 'LAN',
      profileIconUrl:
        summoner?.profileIconId === undefined
          ? null
          : getProfileIconUrl(summoner.profileIconId),
      summonerLevel: summoner?.summonerLevel ?? null,
    },
    playstyle: {
      tags: playstyle.tags,
      scores: playstyle.scores,
      gamesAnalyzed: playstyle.gamesAnalyzed,
    },
    warning: playstyle.warning,
    recommendations: recommend(playstyle.scores, stats, getChampions()),
    meta: {
      patch: getPatch(),
      analyzedAt: analyzedAt.toISOString(),
      nextAllowedAt: getNextAllowedAt(analyzedAt),
      cached: false,
    },
  };

  await save({
    puuid,
    riotIdKey: parsed.key,
    gameName,
    tagLine,
    result,
    matches,
  });
  res.status(200).json(result);
}

export default async function analysisHandler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  try {
    if (req.method === 'GET') {
      await handleGet(req, res);
      return;
    }
    if (req.method === 'POST') {
      await handlePost(req, res);
      return;
    }

    res.setHeader('Allow', 'GET, POST');
    throw new AppError('METHOD_NOT_ALLOWED');
  } catch (error) {
    sendError(res, error);
  }
}
