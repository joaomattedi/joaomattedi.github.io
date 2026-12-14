import {
  DueStatus, EventShare, FeeChange, GroupSettings, RosterEntry,
} from './types';

// JSON produced by scripts/volleyball-xlsx-to-json.py (or by hand).
// Players are referenced by `key`; on import they are matched to existing
// players by name, or created.
export interface ImportFile {
  version: 1;
  settings?: Partial<GroupSettings>;
  currentSeason?: string;
  players: { key: string; name: string; note?: string }[];
  seasons: ImportSeason[];
}

export interface ImportSeason {
  id: string;
  startMonth: string;
  endMonth: string;
  openingBalance: number;
  fees: FeeChange[];
  roster: Record<string, RosterEntry>;
  dues: {
    player: string; month: string; status: DueStatus; amount?: number; paidAt?: string; note?: string;
  }[];
  events: { id: string; name: string; date: string; shares: Record<string, EventShare> }[];
  expenses: ImportEntry[];
  incomes: ImportEntry[];
}

export interface ImportEntry {
  id: string;
  description: string;
  month: string;
  amount: number;
  paidAt?: string;
  note?: string;
}

export function parseImportFile(text: string): ImportFile {
  const data = JSON.parse(text);
  if (data?.version !== 1 || !Array.isArray(data.players) || !Array.isArray(data.seasons)) {
    throw new Error('Arquivo não está no formato de importação do vôlei (version 1).');
  }
  const keys = new Set((data.players as ImportFile['players']).map((p) => p.key));
  (data.seasons as ImportSeason[]).forEach((s) => {
    const refs = [
      ...Object.keys(s.roster ?? {}),
      ...(s.dues ?? []).map((d) => d.player),
      ...(s.events ?? []).flatMap((e) => Object.keys(e.shares ?? {})),
    ];
    const missing = refs.find((k) => !keys.has(k));
    if (missing) throw new Error(`Temporada ${s.id}: jogador "${missing}" não está na lista de jogadores.`);
  });
  return data as ImportFile;
}

export function normalizeName(name: string) {
  return name.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase().replace(/\s+/g, ' ');
}
