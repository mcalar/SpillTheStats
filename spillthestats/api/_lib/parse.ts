import { AppError } from './errors.js';
import { parseRiotId as parseSharedRiotId, type ParsedRiotId } from '../../shared/riotId.js';

export type { ParsedRiotId } from '../../shared/riotId.js';

export function parseRiotId(value: unknown): ParsedRiotId {
  const parsed = parseSharedRiotId(value);
  if (!parsed) {
    throw new AppError('INVALID_RIOT_ID');
  }

  return parsed;
}
