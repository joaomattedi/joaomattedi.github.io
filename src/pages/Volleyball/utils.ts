import {
  Due, Expense, GroupEvent, Income, Player, Season,
} from './types';

const MONTH_ABBR = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export function formatMoney(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function currentMonth(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function today(date = new Date()) {
  return `${currentMonth(date)}-${String(date.getDate()).padStart(2, '0')}`;
}

export function monthLabel(month: string) {
  const [y, m] = month.split('-');
  return `${MONTH_ABBR[Number(m) - 1]}/${y.slice(2)}`;
}

export function formatDate(date?: string) {
  if (!date) return '';
  const [y, m, d] = date.split('-');
  return `${d}/${m}/${y}`;
}

export function monthRange(start: string, end: string) {
  const months: string[] = [];
  let [y, m] = start.split('-').map(Number);
  const [endY, endM] = end.split('-').map(Number);
  while (y < endY || (y === endY && m <= endM)) {
    months.push(`${y}-${String(m).padStart(2, '0')}`);
    m += 1;
    if (m > 12) { m = 1; y += 1; }
  }
  return months;
}

export function dueId(playerId: string, month: string) {
  return `${playerId}__${month}`;
}

export function feeFor(season: Season, month: string) {
  const sorted = [...season.fees].sort((a, b) => a.from.localeCompare(b.from));
  let fee = sorted[0]?.amount ?? 0;
  sorted.forEach((change) => {
    if (change.from <= month) fee = change.amount;
  });
  return fee;
}

export function isActive(season: Season, playerId: string, month: string) {
  const entry = season.roster?.[playerId];
  if (!entry) return false;
  if (month < season.startMonth || month > season.endMonth) return false;
  if (entry.joinedMonth && month < entry.joinedMonth) return false;
  if (entry.leftMonth && month >= entry.leftMonth) return false;
  return true;
}

export function seasonPlayers(season: Season, players: Player[]) {
  return players.filter((p) => season.roster?.[p.id]);
}

// Months an expense/income can be booked in: the whole calendar year plus the season range.
export function ledgerMonths(season: Season) {
  const all = new Set([
    ...monthRange(`${season.id}-01`, `${season.id}-12`),
    ...monthRange(season.startMonth, season.endMonth),
  ]);
  return [...all].sort();
}

export function parseAmount(value: string) {
  const n = Number(value.replace(',', '.'));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

export interface PendingItem {
  player: Player;
  months: string[];
  events: string[];
  amount: number;
}

export interface SeasonSummary {
  duesIncome: number;
  eventsIncome: number;
  otherIncome: number;
  income: number;
  expensesTotal: number;
  cash: number;
  leftPlayersIncome: number;
  pendingTotal: number;
  pending: PendingItem[];
  playerTotals: Record<string, number>;
  monthTotals: Record<string, number>;
}

export function computeSummary(
  season: Season,
  players: Player[],
  dues: Due[],
  events: GroupEvent[],
  expenses: Expense[],
  incomes: Income[],
  now = currentMonth(),
): SeasonSummary {
  const months = monthRange(season.startMonth, season.endMonth);
  const dueMap = new Map(dues.map((d) => [d.id, d]));
  const leftIds = new Set(Object.entries(season.roster ?? {})
    .filter(([, r]) => r.leftMonth)
    .map(([id]) => id));

  const playerTotals: Record<string, number> = {};
  const monthTotals: Record<string, number> = {};
  let duesIncome = 0;
  let leftPlayersIncome = 0;

  dues.forEach((d) => {
    if (d.status !== 'paid' || !d.amount) return;
    duesIncome += d.amount;
    playerTotals[d.playerId] = (playerTotals[d.playerId] ?? 0) + d.amount;
    monthTotals[d.month] = (monthTotals[d.month] ?? 0) + d.amount;
    if (leftIds.has(d.playerId)) leftPlayersIncome += d.amount;
  });

  let eventsIncome = 0;
  events.forEach((e) => {
    Object.entries(e.shares).forEach(([playerId, share]) => {
      if (share.status !== 'paid' || !share.amount) return;
      eventsIncome += share.amount;
      playerTotals[playerId] = (playerTotals[playerId] ?? 0) + share.amount;
    });
  });

  const expensesTotal = expenses.reduce((acc, e) => acc + e.amount, 0);
  const otherIncome = incomes.reduce((acc, i) => acc + i.amount, 0);
  const income = duesIncome + eventsIncome + otherIncome;

  const pending: PendingItem[] = [];
  seasonPlayers(season, players).forEach((player) => {
    const owedMonths = months.filter((m) => m <= now
      && isActive(season, player.id, m)
      && !dueMap.has(dueId(player.id, m)));
    const owedEvents = events.filter((e) => e.shares[player.id]?.status === 'pending');
    const amount = owedMonths.reduce((acc, m) => acc + feeFor(season, m), 0)
      + owedEvents.reduce((acc, e) => acc + (e.shares[player.id].amount ?? 0), 0);
    if (owedMonths.length || owedEvents.length) {
      pending.push({
        player, months: owedMonths, events: owedEvents.map((e) => e.name), amount,
      });
    }
  });

  return {
    duesIncome,
    eventsIncome,
    otherIncome,
    income,
    expensesTotal,
    cash: season.openingBalance + income - expensesTotal,
    leftPlayersIncome,
    pendingTotal: pending.reduce((acc, p) => acc + p.amount, 0),
    pending,
    playerTotals,
    monthTotals,
  };
}
