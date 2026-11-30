import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CLASS_AXES,
  CLASS_DEFAULT_LANE,
  DATA_DRAGON_LOCALE,
  DEFAULT_CHAMPION_LANE,
} from '../api/_lib/config.js';
import type { Axis } from '../shared/analysis.types.js';
import type { StaticChampion, StaticItem, StaticMeta, StaticRune } from '../api/_lib/types.js';

interface DDragonChampion {
  key: string;
  name: string;
  title: string;
  blurb: string;
  tags: string[];
}

interface DDragonRune {
  id: number;
  name: string;
  icon: string;
}

interface DDragonRuneStyle {
  slots: Array<{ runes: DDragonRune[] }>;
}

interface ChampionOverride {
  lane?: StaticChampion['lane'];
  axes?: Partial<Record<Axis, number>>;
  runes?: string[];
}

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dataDirectory = resolve(projectRoot, 'api', '_data');
const generatedFiles = ['champions.json', 'runes.json', 'items.json', 'meta.json'];
const assetBase = 'https://ddragon.leagueoflegends.com';

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Data Dragon request failed (${response.status}).`);
  }
  return (await response.json()) as T;
}

async function readJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, 'utf8')) as T;
}

function flattenRunes(styles: DDragonRuneStyle[]): DDragonRune[] {
  return styles.flatMap((style) =>
    style.slots.flatMap((slot) => slot.runes),
  );
}

async function main(): Promise<void> {
  const overridesPath = resolve(dataDirectory, 'overrides', 'champion-overrides.json');
  const templatesPath = resolve(dataDirectory, 'overrides', 'rune-templates.json');
  const overrides = await readJson<Record<string, ChampionOverride>>(overridesPath);
  const runeTemplates = await readJson<Record<string, string[]>>(templatesPath);

  let version: string;
  let championData: { data: Record<string, DDragonChampion> };
  let runeEnglish: DDragonRuneStyle[];
  let runeLocalized: DDragonRuneStyle[];
  let itemData: {
    data: Record<string, { name: string; image: { full: string } }>;
  };

  try {
    const versions = await fetchJson<string[]>(
      `${assetBase}/api/versions.json`,
    );
    version = versions[0];
    if (!version) throw new Error('Data Dragon did not return a current version.');

    [championData, runeEnglish, runeLocalized, itemData] = await Promise.all([
      fetchJson<{ data: Record<string, DDragonChampion> }>(
        `${assetBase}/cdn/${version}/data/${DATA_DRAGON_LOCALE}/champion.json`,
      ),
      fetchJson<DDragonRuneStyle[]>(
        `${assetBase}/cdn/${version}/data/en_US/runesReforged.json`,
      ),
      DATA_DRAGON_LOCALE === 'en_US'
        ? fetchJson<DDragonRuneStyle[]>(
            `${assetBase}/cdn/${version}/data/en_US/runesReforged.json`,
          )
        : fetchJson<DDragonRuneStyle[]>(
            `${assetBase}/cdn/${version}/data/${DATA_DRAGON_LOCALE}/runesReforged.json`,
          ),
      fetchJson<{ data: Record<string, { name: string; image: { full: string } }> }>(
        `${assetBase}/cdn/${version}/data/${DATA_DRAGON_LOCALE}/item.json`,
      ),
    ]);
  } catch (error) {
    const allGeneratedFilesExist = await Promise.all(
      generatedFiles.map(async (file) => {
        try {
          await readFile(resolve(dataDirectory, file));
          return true;
        } catch {
          return false;
        }
      }),
    );
    if (allGeneratedFilesExist.every(Boolean)) {
      console.warn('Data Dragon is unavailable; using the committed static data.');
      return;
    }
    throw error;
  }

  const runeIdsByEnglishName = new Map(
    flattenRunes(runeEnglish).map((rune) => [rune.name.toLowerCase(), rune.id]),
  );
  const localizedRunes = new Map(
    flattenRunes(runeLocalized).map((rune) => [rune.id, rune]),
  );
  const generatedRunes: Record<string, StaticRune> = {};

  for (const [id, englishRune] of new Map(
    flattenRunes(runeEnglish).map((rune) => [rune.id, rune]),
  )) {
    const localized = localizedRunes.get(id) ?? englishRune;
    generatedRunes[String(id)] = {
      id,
      name: localized.name,
      imageUrl: `${assetBase}/cdn/img/${localized.icon}`,
    };
  }

  const resolveRuneNames = (names: string[], championId: string): number[] =>
    names.flatMap((name) => {
      const id = runeIdsByEnglishName.get(name.toLowerCase());
      if (id === undefined) {
        console.warn(`Unresolved rune "${name}" for ${championId}; skipping it.`);
        return [];
      }
      return [id];
    });

  const generatedChampions: StaticChampion[] = Object.entries(championData.data)
    .map(([id, dto]) => {
      const override = overrides[id] ?? {};
      const classes = dto.tags;
      const knownClasses = classes.filter((className) => CLASS_AXES[className]);
      const classesForAxes = knownClasses.length > 0 ? knownClasses : ['Mage'];
      const axes = {} as Record<Axis, number>;

      for (const axis of Object.keys(CLASS_AXES.Mage) as Axis[]) {
        axes[axis] =
          classesForAxes.reduce((sum, className) => sum + CLASS_AXES[className][axis], 0) /
          classesForAxes.length;
      }
      Object.assign(axes, override.axes);

      const primaryClass = knownClasses[0] ?? classes[0];
      const lane =
        override.lane ??
        CLASS_DEFAULT_LANE[primaryClass] ??
        DEFAULT_CHAMPION_LANE;
      const runeNames = override.runes ?? runeTemplates[primaryClass] ?? [];

      return {
        id,
        key: Number(dto.key),
        name: dto.name,
        title: dto.title,
        blurb: dto.blurb,
        classes,
        lane,
        axes,
        imageUrl: `${assetBase}/cdn/${version}/img/champion/${id}.png`,
        splashUrl: `${assetBase}/cdn/img/champion/splash/${id}_0.jpg`,
        runeIds: resolveRuneNames(runeNames, id),
      };
    })
    .sort((left, right) => left.name.localeCompare(right.name));

  const generatedItems: Record<string, StaticItem> = {};
  for (const [id, item] of Object.entries(itemData.data)) {
    const numericId = Number(id);
    generatedItems[id] = {
      id: numericId,
      name: item.name,
      imageUrl: `${assetBase}/cdn/${version}/img/item/${item.image.full}`,
    };
  }

  const meta: StaticMeta = {
    patch: version,
    locale: DATA_DRAGON_LOCALE,
    generatedAt: new Date().toISOString(),
  };
  await mkdir(dataDirectory, { recursive: true });
  const outputs: Record<string, unknown> = {
    'champions.json': generatedChampions,
    'runes.json': generatedRunes,
    'items.json': generatedItems,
    'meta.json': meta,
  };
  await Promise.all(
    Object.entries(outputs).map(async ([file, content]) => {
      const path = resolve(dataDirectory, file);
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, `${JSON.stringify(content, null, 2)}\n`, 'utf8');
    }),
  );

  console.log(
    `Generated ${generatedChampions.length} champions, ${Object.keys(generatedRunes).length} runes, and ${Object.keys(generatedItems).length} items for patch ${version} (${DATA_DRAGON_LOCALE}).`,
  );
}

main().catch((error: unknown) => {
  console.error('Unable to build static Data Dragon data:', error);
  process.exitCode = 1;
});
