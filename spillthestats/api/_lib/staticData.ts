import championsJson from '../_data/champions.json' with { type: 'json' };
import itemsJson from '../_data/items.json' with { type: 'json' };
import metaJson from '../_data/meta.json' with { type: 'json' };
import runesJson from '../_data/runes.json' with { type: 'json' };
import type { StaticChampion, StaticItem, StaticMeta, StaticRune } from './types.js';

const champions = championsJson as StaticChampion[];
const runes = runesJson as Record<string, StaticRune>;
const items = itemsJson as Record<string, StaticItem>;
const meta = metaJson as StaticMeta;
const championsByKey = new Map(champions.map((champion) => [champion.key, champion]));

export function getChampions(): StaticChampion[] {
  return champions;
}

export function getChampionByKey(key: number): StaticChampion | undefined {
  return championsByKey.get(key);
}

export function getRune(id: number): StaticRune | undefined {
  return runes[String(id)];
}

export function getItem(id: number): StaticItem | undefined {
  return items[String(id)];
}

export function getPatch(): string {
  return meta.patch;
}

export function getProfileIconUrl(id: number): string {
  return `https://ddragon.leagueoflegends.com/cdn/${meta.patch}/img/profileicon/${id}.png`;
}
