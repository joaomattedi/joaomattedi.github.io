import { TransactionType } from '../types';

export interface ParsedTransaction {
  importId: string;
  date: string; // YYYY-MM-DD
  description: string;
  rawDescription: string;
  amount: number; // always positive
  type: TransactionType;
  account: string;
  skipReason?: string; // pre-unchecked with a reason (e.g. card bill payment)
  counterpart?: string; // name on the other side of a transfer, when known
  paidOn?: string; // card purchase already settled by an early bill payment on this date
}

export interface ParsedStatement {
  source: 'nubank-checking' | 'nubank-card' | 'nomad-card';
  label: string;
  isCard: boolean;
  referenceMonth?: { year: number; month: number }; // statement month for cards
  statedTotal?: number; // bill total printed on the statement, when available
  transactions: ParsedTransaction[];
}
