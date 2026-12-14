import { ParsedStatement, ParsedTransaction } from './types';
import { normalize, tidy, truncate } from './text';

export interface PdfTextItem {
  page: number;
  x: number;
  y: number;
  str: string;
}

const MONTHS = [
  'janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

const ROW = /^(\d{2})\/(\d{2})\/(\d{4})\s+(.+?)\s+(-?)\s*R\$\s*(-?)\s*([\d.]+,\d{2})$/;

/** Rebuilds visual lines from positioned PDF text fragments. */
export function toLines(items: PdfTextItem[]) {
  const rows = new Map<string, PdfTextItem[]>();
  items.forEach((item) => {
    if (!item.str.trim()) return;
    const key = `${item.page}:${Math.round(item.y / 2)}`;
    rows.set(key, [...(rows.get(key) ?? []), item]);
  });
  return Array.from(rows.entries())
    .sort(([a], [b]) => {
      const [pa, ya] = a.split(':').map(Number);
      const [pb, yb] = b.split(':').map(Number);
      return pa - pb || yb - ya;
    })
    .map(([, row]) => row.sort((a, b) => a.x - b.x).map((i) => i.str.trim()).join(' ').replace(/\s+/g, ' '));
}

export function parseNomadLines(lines: string[]): ParsedStatement {
  const start = lines.findIndex((l) => /^Extrato\b/i.test(l));
  const body = start >= 0 ? lines.slice(start) : lines;
  const seen = new Map<string, number>();

  const transactions: ParsedTransaction[] = [];
  body.forEach((line) => {
    const m = line.match(ROW);
    if (!m) return;
    const [, dd, mm, yyyy, desc, sign1, sign2, value] = m;
    const amount = parseFloat(value.replace(/\./g, '').replace(',', '.'));
    const isCredit = Boolean(sign1 || sign2);
    const date = `${yyyy}-${mm}-${dd}`;

    // Identical rows on the same day are legit (e.g. two equal purchases): number them
    const base = `nomad:${date}:${amount.toFixed(2)}:${normalize(desc)}`;
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);

    const tx: ParsedTransaction = {
      importId: n ? `${base}:${n}` : base,
      date,
      rawDescription: desc,
      description: truncate(tidy(desc)),
      amount,
      type: isCredit ? 'income' : 'expense',
      account: 'Crédito Nomad',
    };
    if (isCredit && /pagamento/i.test(desc)) tx.skipReason = 'Pagamento da fatura';
    transactions.push(tx);
  });

  let referenceMonth: ParsedStatement['referenceMonth'];
  const ref = normalize(lines.join(' ')).match(/referente ao mes de (\w+) de (\d{4})/);
  if (ref) {
    const month = MONTHS.indexOf(ref[1]) + 1;
    if (month > 0) referenceMonth = { year: Number(ref[2]), month };
  }

  const total = lines.join(' ').match(/Valor da fatura R\$ ?([\d.]+,\d{2})/);
  const statedTotal = total ? parseFloat(total[1].replace(/\./g, '').replace(',', '.')) : undefined;

  return { source: 'nomad-card', label: 'Fatura Nomad', isCard: true, referenceMonth, statedTotal, transactions };
}

export async function parseNomadPdf(buffer: ArrayBuffer): Promise<ParsedStatement> {
  const pdfjs = await import('pdfjs-dist');
  const worker = await import('pdfjs-dist/build/pdf.worker.min.js?url');
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;

  // isEvalSupported: false closes CVE-2024-4367 (font code injection) in pdf.js 3.x
  const doc = await pdfjs.getDocument({ data: buffer, isEvalSupported: false }).promise;
  const items: PdfTextItem[] = [];
  for (let page = 1; page <= doc.numPages; page += 1) {
    // eslint-disable-next-line no-await-in-loop
    const content = await (await doc.getPage(page)).getTextContent();
    content.items.forEach((item) => {
      if ('str' in item) items.push({ page, x: item.transform[4], y: item.transform[5], str: item.str });
    });
  }
  return parseNomadLines(toLines(items));
}
