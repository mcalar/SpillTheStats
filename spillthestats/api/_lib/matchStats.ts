import { MIN_GAME_SECONDS, RANKED_SOLO_QUEUE } from './config.js';
import type { RiotMatch } from './riotTypes.js';
import type { MatchStat } from './types.js';

export function extractMatchStat(match: RiotMatch, puuid: string): MatchStat | null {
  const { info } = match;
  if (info.queueId !== RANKED_SOLO_QUEUE) return null;

  const participant = info.participants.find((entry) => entry.puuid === puuid);
  if (!participant || info.gameDuration < MIN_GAME_SECONDS || participant.gameEndedInEarlySurrender) {
    return null;
  }

  const minutes = info.gameDuration / 60;
  const team = info.participants.filter((entry) => entry.teamId === participant.teamId);
  const teamDamage =
    team.reduce((sum, entry) => sum + entry.totalDamageDealtToChampions, 0) || 1;
  const teamKills = team.reduce((sum, entry) => sum + entry.kills, 0) || 1;
  const perk = (styleIndex: number, selectionIndex: number) =>
    participant.perks?.styles?.[styleIndex]?.selections?.[selectionIndex]?.perk;
  const runes = [
    perk(0, 0),
    perk(0, 1),
    perk(0, 2),
    perk(0, 3),
    perk(1, 0),
    perk(1, 1),
  ].filter((runeId): runeId is number => typeof runeId === 'number');
  const items = [
    participant.item0,
    participant.item1,
    participant.item2,
    participant.item3,
    participant.item4,
    participant.item5,
  ].filter((itemId) => itemId > 0);

  return {
    matchId: match.metadata.matchId,
    championId: participant.championId,
    win: participant.win,
    playedAt: info.gameCreation,
    durationSec: info.gameDuration,
    damageShare: participant.totalDamageDealtToChampions / teamDamage,
    ccPerMin: participant.timeCCingOthers / minutes,
    visionPerMin: participant.visionScore / minutes,
    csPerMin: (participant.totalMinionsKilled + participant.neutralMinionsKilled) / minutes,
    killParticipation: (participant.kills + participant.assists) / teamKills,
    runes,
    items,
  };
}
