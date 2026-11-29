import type { VercelResponse } from '@vercel/node';
import type { ApiError, ErrorCode } from '../../shared/analysis.types.js';

const ERROR_DETAILS: Record<ErrorCode, { status: number; message: string }> = {
  INVALID_RIOT_ID: { status: 400, message: 'Enter a valid Riot ID in the format GameName#TAG.' },
  RIOT_ID_NOT_FOUND: { status: 404, message: 'Riot ID not found. Check the name and tag.' },
  NO_RANKED_GAMES: { status: 422, message: 'No eligible Ranked Solo/Duo games were found.' },
  NOT_ANALYZED: { status: 404, message: 'No saved analysis was found for this Riot ID.' },
  COOLDOWN: { status: 429, message: 'Please wait before remaking this analysis.' },
  RIOT_RATE_LIMIT: { status: 429, message: 'Riot is receiving too many requests. Try again shortly.' },
  RIOT_KEY_INVALID: { status: 502, message: 'The Riot API is temporarily unavailable.' },
  RIOT_UNAVAILABLE: { status: 502, message: 'The Riot API is temporarily unavailable.' },
  METHOD_NOT_ALLOWED: { status: 405, message: 'This request method is not supported.' },
  INTERNAL: { status: 500, message: 'An unexpected server error occurred.' },
};

export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message = ERROR_DETAILS[code].message,
    public readonly status = ERROR_DETAILS[code].status,
    public readonly retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function sendError(res: VercelResponse, error: unknown): void {
  if (error instanceof AppError) {
    if (error.status === 429 && error.retryAfterSeconds !== undefined) {
      res.setHeader('Retry-After', String(error.retryAfterSeconds));
    }
    const body: ApiError = {
      error: {
        code: error.code,
        message: error.message,
        ...(error.retryAfterSeconds === undefined
          ? {}
          : { retryAfterSeconds: error.retryAfterSeconds }),
      },
    };
    res.status(error.status).json(body);
    return;
  }

  console.error('Unhandled API error:', error);
  const body: ApiError = {
    error: { code: 'INTERNAL', message: ERROR_DETAILS.INTERNAL.message },
  };
  res.status(500).json(body);
}
