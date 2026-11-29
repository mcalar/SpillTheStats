import { AppError } from './errors.js';

export interface ParsedRiotId {
  gameName: string;
  tagLine: string;
  key: string;
}

export function parseRiotId(value: unknown): ParsedRiotId {
  if (typeof value !== 'string') {
    throw new AppError('INVALID_RIOT_ID');
  }

  const riotId = value.trim();
  const separator = riotId.lastIndexOf('#');
  if (separator <= 0 || separator === riotId.length - 1) {
    throw new AppError('INVALID_RIOT_ID');
  }

  const gameName = riotId.slice(0, separator).trim();
  const tagLine = riotId.slice(separator + 1).trim();
  if (gameName.length < 1 || gameName.length > 16 || tagLine.length < 1 || tagLine.length > 5) {
    throw new AppError('INVALID_RIOT_ID');
  }

  return {
    gameName,
    tagLine,
    key: `${gameName}#${tagLine}`.toLowerCase(),
  };
}
