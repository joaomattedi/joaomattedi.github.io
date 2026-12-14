import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  addDoc,
  deleteDoc,
  deleteField,
  updateDoc,
  setDoc,
  doc,
  getDocs,
  onSnapshot,
  writeBatch,
  WriteBatch,
} from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import {
  Due, DueStatus, Expense, GroupEvent, GroupSettings, Income, Player, RosterEntry, Season,
} from '../types';
import { dueId } from '../utils';
import { ImportFile, normalizeName } from '../importFormat';

// Single shared group: every manager and the owner read and write the same tree.
export const GROUP_ID = 'main';
const groupPath = ['volleyball', GROUP_ID] as const;
const SEASON_SUBCOLLECTIONS = ['dues', 'events', 'expenses', 'incomes'] as const;

// Firestore rejects undefined values.
function clean<T extends object>(data: T) {
  return Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined));
}

function sortEntries(list: Expense[]) {
  return list.sort((a, b) => a.month.localeCompare(b.month)
    || (a.paidAt ?? '').localeCompare(b.paidAt ?? '')
    || (a.createdAt ?? 0) - (b.createdAt ?? 0));
}

// Firestore batches cap at 500 writes.
async function commitInChunks(writes: ((batch: WriteBatch) => void)[]) {
  for (let i = 0; i < writes.length; i += 450) {
    const batch = writeBatch(db);
    writes.slice(i, i + 450).forEach((w) => w(batch));
    // eslint-disable-next-line no-await-in-loop
    await batch.commit();
  }
}

export type DueInput = { status: DueStatus; amount?: number; paidAt?: string; note?: string };
type EntryInput = Omit<Expense, 'id'> & { id?: string };

export function useVolleyball() {
  const [settings, setSettings] = useState<GroupSettings | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [selectedSeasonId, setSelectedSeasonId] = useState<string | null>(null);
  const [dues, setDues] = useState<Due[]>([]);
  const [events, setEvents] = useState<GroupEvent[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [loaded, setLoaded] = useState({ settings: false, players: false, seasons: false });
  const [error, setError] = useState<string | null>(null);

  const onError = useCallback((err: Error) => {
    console.error(err);
    setError('Sem permissão ou erro ao carregar os dados do vôlei.');
  }, []);

  useEffect(() => {
    const unsubs = [
      onSnapshot(doc(db, ...groupPath), (snap) => {
        setSettings(snap.exists() ? (snap.data() as GroupSettings) : null);
        setLoaded((l) => ({ ...l, settings: true }));
      }, onError),
      onSnapshot(collection(db, ...groupPath, 'players'), (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Player));
        list.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
        setPlayers(list);
        setLoaded((l) => ({ ...l, players: true }));
      }, onError),
      onSnapshot(collection(db, ...groupPath, 'seasons'), (snap) => {
        const list = snap.docs.map((d) => ({ roster: {}, id: d.id, ...d.data() } as Season));
        list.sort((a, b) => a.id.localeCompare(b.id));
        setSeasons(list);
        setLoaded((l) => ({ ...l, seasons: true }));
      }, onError),
    ];
    return () => unsubs.forEach((u) => u());
  }, [onError]);

  const seasonId = selectedSeasonId
    ?? settings?.currentSeason
    ?? seasons[seasons.length - 1]?.id
    ?? null;
  const season = seasons.find((s) => s.id === seasonId) ?? null;

  useEffect(() => {
    setDues([]);
    setEvents([]);
    setExpenses([]);
    setIncomes([]);
    if (!seasonId) return undefined;
    const base = [...groupPath, 'seasons', seasonId] as const;
    const unsubs = [
      onSnapshot(collection(db, ...base, 'dues'), (snap) => {
        setDues(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Due)));
      }, onError),
      onSnapshot(collection(db, ...base, 'events'), (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as GroupEvent));
        list.sort((a, b) => a.date.localeCompare(b.date));
        setEvents(list);
      }, onError),
      onSnapshot(collection(db, ...base, 'expenses'), (snap) => {
        setExpenses(sortEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Expense))));
      }, onError),
      onSnapshot(collection(db, ...base, 'incomes'), (snap) => {
        setIncomes(sortEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Income))));
      }, onError),
    ];
    return () => unsubs.forEach((u) => u());
  }, [seasonId, onError]);

  const seasonCol = useCallback((name: string) => {
    if (!seasonId) throw new Error('Nenhuma temporada selecionada');
    return collection(db, ...groupPath, 'seasons', seasonId, name);
  }, [seasonId]);

  /* ─── Settings & seasons ─────────────────────────────────────── */

  const saveSettings = useCallback(async (data: Partial<GroupSettings>) => {
    await setDoc(doc(db, ...groupPath), clean(data), { merge: true });
  }, []);

  const createSeason = useCallback(async (data: Season) => {
    const { id, ...rest } = data;
    await setDoc(doc(db, ...groupPath, 'seasons', id), rest);
    await setDoc(doc(db, ...groupPath), { currentSeason: id }, { merge: true });
    setSelectedSeasonId(id);
  }, []);

  const updateSeason = useCallback(async (id: string, data: Partial<Omit<Season, 'id'>>) => {
    await updateDoc(doc(db, ...groupPath, 'seasons', id), clean(data));
  }, []);

  /* ─── Players & roster ───────────────────────────────────────── */

  // null entry removes the player from the selected season.
  const setRosterEntry = useCallback(async (playerId: string, entry: RosterEntry | null) => {
    if (!seasonId) return;
    await updateDoc(doc(db, ...groupPath, 'seasons', seasonId), {
      [`roster.${playerId}`]: entry
        ? { joinedMonth: entry.joinedMonth ?? null, leftMonth: entry.leftMonth ?? null }
        : deleteField(),
    });
  }, [seasonId]);

  // Creates the player and puts them in the selected season.
  const addPlayer = useCallback(async (data: Omit<Player, 'id'>, entry: RosterEntry) => {
    const ref = await addDoc(collection(db, ...groupPath, 'players'), clean({ ...data, createdAt: Date.now() }));
    await setRosterEntry(ref.id, entry);
  }, [setRosterEntry]);

  const updatePlayer = useCallback(async (id: string, data: Partial<Omit<Player, 'id'>>) => {
    await updateDoc(doc(db, ...groupPath, 'players', id), clean(data));
  }, []);

  const deletePlayer = useCallback(async (id: string) => {
    await deleteDoc(doc(db, ...groupPath, 'players', id));
  }, []);

  /* ─── Dues ───────────────────────────────────────────────────── */

  // null input = back to pending (document removed).
  const setDue = useCallback(async (playerId: string, month: string, input: DueInput | null) => {
    const ref = doc(seasonCol('dues'), dueId(playerId, month));
    if (!input) {
      await deleteDoc(ref);
      return;
    }
    await setDoc(ref, clean({ playerId, month, ...input }));
  }, [seasonCol]);

  /* ─── Events ─────────────────────────────────────────────────── */

  const saveEvent = useCallback(async (event: Omit<GroupEvent, 'id'> & { id?: string }) => {
    const { id, ...rest } = event;
    if (id) await setDoc(doc(seasonCol('events'), id), clean(rest));
    else await addDoc(seasonCol('events'), clean({ ...rest, createdAt: Date.now() }));
  }, [seasonCol]);

  const deleteEvent = useCallback(async (id: string) => {
    await deleteDoc(doc(seasonCol('events'), id));
  }, [seasonCol]);

  /* ─── Expenses & other incomes ───────────────────────────────── */

  const saveEntry = useCallback(async (kind: 'expenses' | 'incomes', entry: EntryInput) => {
    const { id, ...rest } = entry;
    if (id) await setDoc(doc(seasonCol(kind), id), clean(rest));
    else await addDoc(seasonCol(kind), clean({ ...rest, createdAt: Date.now() }));
  }, [seasonCol]);

  const deleteEntry = useCallback(async (kind: 'expenses' | 'incomes', id: string) => {
    await deleteDoc(doc(seasonCol(kind), id));
  }, [seasonCol]);

  /* ─── Import ─────────────────────────────────────────────────── */

  // Replaces every season present in the file (its dues, events, expenses
  // and incomes are wiped first). Players are matched by name.
  const importData = useCallback(async (file: ImportFile) => {
    const byName = new Map(players.map((p) => [normalizeName(p.name), p.id]));
    const ids: Record<string, string> = {};
    const writes: ((batch: WriteBatch) => void)[] = [];
    const now = Date.now();

    file.players.forEach((p, i) => {
      const existing = byName.get(normalizeName(p.name));
      if (existing) {
        ids[p.key] = existing;
        return;
      }
      const ref = doc(collection(db, ...groupPath, 'players'));
      ids[p.key] = ref.id;
      byName.set(normalizeName(p.name), ref.id);
      writes.push((b) => b.set(ref, clean({ name: p.name, note: p.note, createdAt: now + i })));
    });

    const wipes = await Promise.all(file.seasons.flatMap((s) => SEASON_SUBCOLLECTIONS.map(
      (sub) => getDocs(collection(db, ...groupPath, 'seasons', s.id, sub)),
    )));
    wipes.forEach((snap) => snap.docs.forEach((d) => writes.push((b) => b.delete(d.ref))));

    file.seasons.forEach((s) => {
      const base = [...groupPath, 'seasons', s.id] as const;
      const roster: Season['roster'] = {};
      Object.entries(s.roster).forEach(([key, r]) => {
        roster[ids[key]] = { joinedMonth: r.joinedMonth ?? null, leftMonth: r.leftMonth ?? null };
      });
      writes.push((b) => b.set(doc(db, ...base), {
        startMonth: s.startMonth,
        endMonth: s.endMonth,
        openingBalance: s.openingBalance,
        fees: s.fees,
        roster,
      }));
      s.dues.forEach((d) => {
        const playerId = ids[d.player];
        writes.push((b) => b.set(
          doc(db, ...base, 'dues', dueId(playerId, d.month)),
          clean({
            playerId, month: d.month, status: d.status, amount: d.amount, paidAt: d.paidAt, note: d.note,
          }),
        ));
      });
      s.events.forEach((e, i) => {
        const shares: GroupEvent['shares'] = {};
        Object.entries(e.shares).forEach(([key, share]) => { shares[ids[key]] = clean(share) as typeof share; });
        writes.push((b) => b.set(doc(db, ...base, 'events', e.id), {
          name: e.name, date: e.date, shares, createdAt: now + i,
        }));
      });
      (['expenses', 'incomes'] as const).forEach((kind) => {
        s[kind].forEach((entry, i) => {
          const { id, ...rest } = entry;
          writes.push((b) => b.set(doc(db, ...base, kind, id), clean({ ...rest, createdAt: now + i })));
        });
      });
    });

    const groupData = clean({ ...file.settings, currentSeason: file.currentSeason });
    if (Object.keys(groupData).length) {
      writes.push((b) => b.set(doc(db, ...groupPath), groupData, { merge: true }));
    }

    await commitInChunks(writes);
    if (file.currentSeason) setSelectedSeasonId(file.currentSeason);
  }, [players]);

  return {
    loading: !error && !(loaded.settings && loaded.players && loaded.seasons),
    error,
    settings,
    players,
    seasons,
    season,
    selectSeason: setSelectedSeasonId,
    dues,
    events,
    expenses,
    incomes,
    saveSettings,
    createSeason,
    updateSeason,
    setRosterEntry,
    addPlayer,
    updatePlayer,
    deletePlayer,
    setDue,
    saveEvent,
    deleteEvent,
    saveEntry,
    deleteEntry,
    importData,
  };
}

export type VolleyballApi = ReturnType<typeof useVolleyball>;
