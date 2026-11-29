export interface RiotAccount {
  puuid: string;
  gameName: string;
  tagLine: string;
}

export interface RiotSummoner {
  profileIconId?: number;
  summonerLevel?: number;
}

export interface RiotMatch {
  metadata: {
    matchId: string;
  };
  info: {
    queueId: number;
    gameDuration: number;
    gameCreation: number;
    participants: RiotParticipant[];
  };
}

export interface RiotParticipant {
  puuid: string;
  teamId: number;
  championId: number;
  win: boolean;
  kills: number;
  assists: number;
  totalDamageDealtToChampions: number;
  timeCCingOthers: number;
  visionScore: number;
  totalMinionsKilled: number;
  neutralMinionsKilled: number;
  gameEndedInEarlySurrender: boolean;
  item0: number;
  item1: number;
  item2: number;
  item3: number;
  item4: number;
  item5: number;
  perks?: {
    styles?: Array<{
      selections?: Array<{
        perk?: number;
      }>;
    }>;
  };
}
