import { ParsedStatement, ParsedTransaction } from './types';
import { normalize, tidy, titleCase, truncate } from './text';

function tag(block: string, name: string) {
  const match = block.match(new RegExp(`<${name}>([^<\\r\\n]*)`));
  return match ? match[1].trim() : '';
}

function ofxDate(value: string) {
  return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
}

/** OFX headers declare the charset; Nubank card files use windows-1252. */
export function decodeOfx(buffer: ArrayBuffer) {
  const head = new TextDecoder('ascii').decode(buffer.slice(0, 400));
  const encoding = /CHARSET:1252/i.test(head) ? 'windows-1252' : 'utf-8';
  return new TextDecoder(encoding).decode(buffer);
}

const CHECKING_KINDS: [RegExp, string][] = [
  [/enviada pelo pix/, 'Pix para'],
  [/recebida pelo pix/, 'Pix de'],
  [/reembolso recebido/, 'Reembolso de'],
  [/transferencia recebida/, 'Transferência de'],
  [/transferencia enviada/, 'Transferência para'],
];

// "Transferência enviada pelo Pix - NAME - doc - BANK ..." -> "Pix para Name"
function describeChecking(memo: string) {
  const parts = memo.split(' - ').map((p) => p.trim());
  const kind = normalize(parts[0] ?? '');
  const prefix = CHECKING_KINDS.find(([re]) => re.test(kind))?.[1];
  if (!prefix || !parts[1]) return { description: truncate(tidy(memo)) };
  const counterpart = titleCase(parts[1]);
  return { description: truncate(`${prefix} ${counterpart}`), counterpart };
}

const cents = (value: number) => Math.round(value * 100);

/**
 * Nubank lets you pay the open bill early. Payments settle the oldest purchases
 * first, so we walk purchases chronologically and spend the payment pool until a
 * purchase no longer fits. Purchases after the last payment are never prepaid.
 * Pool left over (e.g. the previous bill's balance) is simply not allocated.
 */
export function markPrepaid(transactions: ParsedTransaction[]) {
  const payments = transactions
    .filter((t) => t.type === 'income' && t.skipReason === 'Pagamento da fatura')
    .sort((a, b) => a.date.localeCompare(b.date));
  if (payments.length === 0) return;

  const lastPayment = payments[payments.length - 1].date;
  const purchases = transactions
    .filter((t) => t.type === 'expense')
    .sort((a, b) => a.date.localeCompare(b.date));

  let pool = payments.reduce((acc, p) => acc + cents(p.amount), 0);
  for (const purchase of purchases) {
    const value = cents(purchase.amount);
    if (purchase.date > lastPayment || value > pool) break;
    pool -= value;
    // Exact payment-to-purchase matching is ambiguous; the first payment on or
    // after the purchase is good enough to place it in the right month
    purchase.paidOn = payments.find((p) => p.date >= purchase.date)?.date ?? lastPayment;
    purchase.skipReason = 'Paga antecipadamente';
  }
}

export function parseOfx(text: string): ParsedStatement {
  const isCard = /<CREDITCARDMSGSRSV1>/i.test(text);
  const isNubank = /NU PAGAMENTOS/i.test(text);
  const blocks = text.split(/<STMTTRN>/i).slice(1);

  const transactions: ParsedTransaction[] = blocks.map((block) => {
    const raw = tag(block, 'TRNAMT').replace(',', '.');
    const value = parseFloat(raw);
    const memo = tag(block, 'MEMO') || tag(block, 'NAME');
    const fitid = tag(block, 'FITID');
    const type = value >= 0 ? 'income' : 'expense';

    const date = ofxDate(tag(block, 'DTPOSTED'));
    const tx: ParsedTransaction = {
      // Nubank reuses FITID for a purchase and its IOF (same day, different amount)
      // and for every installment of a purchase (same amount, different month)
      importId: `ofx:${fitid}:${date}:${raw}`,
      date,
      rawDescription: memo,
      description: truncate(tidy(memo)),
      amount: Math.abs(value),
      type,
      account: isCard ? 'Crédito Nubank' : 'Débito Nubank',
    };

    if (isCard) {
      if (type === 'income' && /pagamento recebido/i.test(memo)) {
        tx.skipReason = 'Pagamento da fatura';
      }
    } else {
      const { description, counterpart } = describeChecking(memo);
      tx.description = description;
      tx.counterpart = counterpart;
      if (/pix/i.test(memo)) tx.account = 'PIX';
      if (type === 'expense' && /nomad|pagamento de fatura/i.test(memo)) {
        tx.skipReason = 'Pagamento de fatura';
      }
    }
    return tx;
  });

  if (isCard) markPrepaid(transactions);

  // Card statements close in DTEND's month (e.g. 03/12 -> fatura de dezembro)
  const dtEnd = tag(text, 'DTEND');
  const referenceMonth = isCard && dtEnd
    ? { year: Number(dtEnd.slice(0, 4)), month: Number(dtEnd.slice(4, 6)) }
    : undefined;

  const bank = isNubank ? 'Nubank' : 'Banco';
  return {
    source: isCard ? 'nubank-card' : 'nubank-checking',
    label: isCard ? `Fatura ${bank}` : `Extrato conta ${bank}`,
    isCard,
    referenceMonth,
    transactions,
  };
}
