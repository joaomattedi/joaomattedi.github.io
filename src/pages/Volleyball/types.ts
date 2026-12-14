// Months are 'YYYY-MM' strings, dates are 'YYYY-MM-DD'.

export interface GroupSettings {
  name: string;
  schedule: string;
  pixKey: string;
  currentSeason?: string;
}

export interface Player {
  id: string;
  name: string;
  note?: string;
  createdAt?: number;
}

// Membership of a player in one season. Missing bounds = whole season.
export interface RosterEntry {
  joinedMonth?: string | null; // first month the player owes
  leftMonth?: string | null; // first month the player no longer owes
}

export interface FeeChange {
  from: string; // month the fee starts applying
  amount: number;
}

export interface Season {
  id: string; // the year, e.g. '2026'
  startMonth: string;
  endMonth: string;
  openingBalance: number;
  fees: FeeChange[];
  roster: Record<string, RosterEntry>; // keyed by playerId
}

// No due document for a player/month means it is pending.
export type DueStatus = 'paid' | 'away' | 'medical' | 'exempt';

export interface Due {
  id: string; // `${playerId}__${month}`
  playerId: string;
  month: string;
  status: DueStatus;
  amount?: number;
  paidAt?: string;
  note?: string;
}

export type ShareStatus = 'paid' | 'pending' | 'absent' | 'exempt';

export interface EventShare {
  status: ShareStatus;
  amount?: number;
}

export interface GroupEvent {
  id: string;
  name: string;
  date: string;
  shares: Record<string, EventShare>; // keyed by playerId
  createdAt?: number;
}

// Used for both expenses and other incomes (sponsors, extra shirts...).
export interface Expense {
  id: string;
  description: string;
  month: string;
  amount: number;
  paidAt?: string;
  note?: string;
  createdAt?: number;
}

export const DUE_STATUS_LABEL: Record<DueStatus, string> = {
  paid: 'Pago',
  away: 'Afastado',
  medical: 'DM',
  exempt: 'Isento',
};

export const SHARE_STATUS_LABEL: Record<ShareStatus, string> = {
  paid: 'Pago',
  pending: 'Pendente',
  absent: 'Não foi',
  exempt: 'Isento',
};

export type Income = Expense;
