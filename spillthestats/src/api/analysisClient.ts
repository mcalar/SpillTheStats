import type {
  AnalysisResponse,
  ApiError,
  ErrorCode,
} from "../../shared/analysis.types";

const errorCodes: ErrorCode[] = [
  "INVALID_RIOT_ID",
  "RIOT_ID_NOT_FOUND",
  "NO_RANKED_GAMES",
  "NOT_ANALYZED",
  "COOLDOWN",
  "RIOT_RATE_LIMIT",
  "RIOT_KEY_INVALID",
  "RIOT_UNAVAILABLE",
  "METHOD_NOT_ALLOWED",
  "INTERNAL",
];

function isApiError(payload: unknown): payload is ApiError {
  if (typeof payload !== "object" || payload === null || !("error" in payload)) {
    return false;
  }
  const { error } = payload;
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string" &&
    errorCodes.some((code) => code === error.code) &&
    "message" in error &&
    typeof error.message === "string" &&
    (!("retryAfterSeconds" in error) ||
      typeof error.retryAfterSeconds === "number")
  );
}

export class AnalysisApiError extends Error {
  readonly code: ErrorCode;
  readonly retryAfterSeconds?: number;

  constructor(message: string, code: ErrorCode, retryAfterSeconds?: number) {
    super(message);
    this.name = "AnalysisApiError";
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

async function requestAnalysis(
  url: string,
  init?: RequestInit,
): Promise<AnalysisResponse> {
  const response = await fetch(url, init);
  let payload: unknown;
  const responseText = await response.text();

  try {
    payload = JSON.parse(responseText) as unknown;
  } catch {
    const contentType = response.headers.get("content-type") ?? "unknown content type";
    throw new Error(
      `The analysis endpoint returned HTTP ${response.status} (${contentType}); expected JSON.`,
    );
  }

  if (!response.ok) {
    if (!isApiError(payload)) {
      throw new Error("The analysis service request failed.");
    }

    throw new AnalysisApiError(
      payload.error.message,
      payload.error.code,
      payload.error.retryAfterSeconds,
    );
  }

  return payload as AnalysisResponse;
}

export function analyze(
  riotId: string,
  remake = false,
): Promise<AnalysisResponse> {
  return requestAnalysis("/api/analysis", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ riotId, remake }),
  });
}

export async function getSaved(
  riotId: string,
): Promise<AnalysisResponse | null> {
  const query = new URLSearchParams({ riotId });
  try {
    return await requestAnalysis(`/api/analysis?${query.toString()}`);
  } catch (error) {
    if (error instanceof AnalysisApiError && error.code === "NOT_ANALYZED") {
      return null;
    }
    throw error;
  }
}
