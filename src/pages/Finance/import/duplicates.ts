import { TransactionType } from '../types';

export interface DuplicateItem {
  key: string;
  source: 'incoming' | 'existing';
  type: TransactionType;
  amount: number;
  description: string;
  date: string; // date shown to the user
  dates: string[]; // every date this item may be compared by (e.g. purchase date and statement date)
  account?: string;
}

export interface DuplicateGroup {
  id: string;
  items: DuplicateItem[];
}

const WINDOW_DAYS = 3;

function dayNumber(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

/** "Parcela 2/10" or "(02/10)" -> "2/10" */
function installment(description: string) {
  const m = description.match(/parcela (\d+)\/(\d+)/i) ?? description.match(/\((\d+)\/(\d+)\)/);
  return m ? `${Number(m[1])}/${Number(m[2])}` : undefined;
}

function close(a: DuplicateItem, b: DuplicateItem) {
  // Different installments of the same purchase share the amount but are distinct charges
  const ia = installment(a.description);
  const ib = installment(b.description);
  if (ia && ib && ia !== ib) return false;

  return a.dates.some((da) => b.dates.some((db) => Math.abs(dayNumber(da) - dayNumber(db)) <= WINDOW_DAYS));
}

/**
 * Groups items with the same type and amount within a few days of each other.
 * Only groups touching at least one incoming item are returned; pairs of
 * transactions that are both already in the app are not this import's business.
 */
export function findDuplicateGroups(incoming: DuplicateItem[], existing: DuplicateItem[]): DuplicateGroup[] {
  const buckets = new Map<string, DuplicateItem[]>();
  [...incoming, ...existing].forEach((item) => {
    const bucket = `${item.type}:${Math.round(item.amount * 100)}`;
    buckets.set(bucket, [...(buckets.get(bucket) ?? []), item]);
  });

  const groups: DuplicateGroup[] = [];
  buckets.forEach((items) => {
    if (items.length < 2 || !items.some((i) => i.source === 'incoming')) return;

    // Union-find over items linked by an incoming-involving date match
    const parent = items.map((_, i) => i);
    const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
    items.forEach((a, i) => {
      items.forEach((b, j) => {
        if (j <= i) return;
        if (a.source === 'existing' && b.source === 'existing') return;
        if (close(a, b)) parent[find(i)] = find(j);
      });
    });

    const clusters = new Map<number, DuplicateItem[]>();
    items.forEach((item, i) => clusters.set(find(i), [...(clusters.get(find(i)) ?? []), item]));
    clusters.forEach((cluster) => {
      if (cluster.length < 2 || !cluster.some((i) => i.source === 'incoming')) return;
      cluster.sort((a, b) => (a.source === b.source ? a.date.localeCompare(b.date) : a.source === 'existing' ? -1 : 1));
      groups.push({ id: cluster.map((i) => i.key).join('|'), items: cluster });
    });
  });

  return groups.sort((a, b) => a.items[0].date.localeCompare(b.items[0].date));
}
