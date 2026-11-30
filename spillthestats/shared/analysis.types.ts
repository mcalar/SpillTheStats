export type Axis = 'DAMAGE' | 'CONTROL' | 'VISION' | 'FARMING' | 'TEAMPLAY';
export type Level = 'LOW' | 'MEDIUM' | 'HIGH';

export interface TagRef {
  key: string;
  label: string;
}

export interface PlaystyleTag extends TagRef {
  axis: Axis;
  level: Exclude<Level, 'MEDIUM'>;
  score: number;
}

export interface AssetRef {
  id: number;
  name: string;
  imageUrl: string;
}

export interface RecommendedChampion {
  id: string;
  key: number;
  name: string;
  title: string;
  description: string;
  imageUrl: string;
  splashUrl: string;
  tags: TagRef[];
  fitScore: number;
  source: 'COMFORT' | 'NEW';
  games: number;
  wins: number;
  runes: AssetRef[];
  items: AssetRef[];
}

export interface Warning {
  inconclusive: boolean;
  reason: 'FEW_GAMES' | 'MIXED_PLAYSTYLE' | null;
  message: string | null;
}

export interface AnalysisResponse {
  profile: {
    riotId: string;
    gameName: string;
    tagLine: string;
    region: 'LAN';
    profileIconUrl: string | null;
    summonerLevel: number | null;
  };
  playstyle: {
    tags: PlaystyleTag[];
    scores: Record<Axis, number>;
    gamesAnalyzed: number;
  };
  warning: Warning;
  recommendations: RecommendedChampion[];
  meta: {
    patch: string;
    analyzedAt: string;
    nextAllowedAt: string;
    cached: boolean;
  };
}

export type ErrorCode =
  | 'INVALID_RIOT_ID'
  | 'RIOT_ID_NOT_FOUND'
  | 'NO_RANKED_GAMES'
  | 'NOT_ANALYZED'
  | 'COOLDOWN'
  | 'RIOT_RATE_LIMIT'
  | 'RIOT_KEY_INVALID'
  | 'RIOT_UNAVAILABLE'
  | 'METHOD_NOT_ALLOWED'
  | 'INTERNAL';

export interface ApiError {
  error: {
    code: ErrorCode;
    message: string;
    retryAfterSeconds?: number;
  };
}
