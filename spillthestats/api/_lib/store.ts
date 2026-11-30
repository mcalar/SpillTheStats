import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AnalysisResponse } from '../../shared/analysis.types.js';
import { AppError } from './errors.js';
import type { CachedMatch } from './types.js';

export interface StoredAnalysis {
  puuid: string;
  riotIdKey: string;
  result: AnalysisResponse;
  matches: CachedMatch[];
  analyzedAt: Date;
}

interface AnalysisRow {
  puuid: string;
  riot_id_key: string;
  result: AnalysisResponse;
  matches: CachedMatch[];
  analyzed_at: string;
}

let client: SupabaseClient | undefined;

function getClient(): SupabaseClient {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new AppError('INTERNAL', 'Server persistence is not configured.');
  }
  client = createClient(url, serviceRoleKey, {
    auth: { persistSession: false },
  });
  return client;
}

export async function getByRiotKey(riotIdKey: string): Promise<StoredAnalysis | null> {
  const { data, error } = await getClient()
    .from('analyses')
    .select('puuid, riot_id_key, result, matches, analyzed_at')
    .eq('riot_id_key', riotIdKey)
    .maybeSingle<AnalysisRow>();

  if (error) {
    console.error('Unable to read saved analysis from Supabase:', error);
    throw new AppError('INTERNAL');
  }
  if (!data) return null;

  return {
    puuid: data.puuid,
    riotIdKey: data.riot_id_key,
    result: data.result,
    matches: data.matches,
    analyzedAt: new Date(data.analyzed_at),
  };
}

export async function save(entry: {
  puuid: string;
  riotIdKey: string;
  gameName: string;
  tagLine: string;
  result: AnalysisResponse;
  matches: CachedMatch[];
}): Promise<void> {
  const { error } = await getClient().from('analyses').upsert(
    {
      puuid: entry.puuid,
      riot_id_key: entry.riotIdKey,
      game_name: entry.gameName,
      tag_line: entry.tagLine,
      region: 'LAN',
      result: entry.result,
      matches: entry.matches,
      analyzed_at: new Date().toISOString(),
    },
    { onConflict: 'puuid' },
  );

  if (error) {
    console.error('Unable to save analysis to Supabase:', error);
    throw new AppError('INTERNAL');
  }
}
