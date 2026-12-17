import React, { useMemo, useState } from 'react';
import {
  Overlay,
  ModalHeader,
  ModalTitle,
  ModalCloseButton,
  CancelButton,
  SaveButton,
  Checkbox,
} from './styles';
import {
  WideModalCard,
  DropZone,
  ErrorText,
  OptionsBar,
  OptionGroup,
  SmallSelect,
  SmallInput,
  Segmented,
  SegmentButton,
  ReviewScroll,
  ReviewTable,
  ReviewRow,
  CellInput,
  CellDate,
  CellSelect,
  CellAmount,
  NoteBadge,
  ReviewFooter,
  FooterSummary,
} from './importStyles';
import { Transaction, ACCOUNTS, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../types';
import { ParsedStatement, ParsedTransaction } from '../import/types';
import { decodeOfx, parseOfx } from '../import/parseOfx';
import { parseNomadPdf } from '../import/parseNomadPdf';
import { buildHistory, isSamePerson, suggestCategory } from '../import/categorize';
import { DuplicateGroup, DuplicateItem, findDuplicateGroups } from '../import/duplicates';
import DuplicatesModal from './DuplicatesModal';

interface ImportModalProps {
  existing: Transaction[];
  ownerName?: string | null;
  defaultMonth: { year: number; month: number };
  onImport: (list: Omit<Transaction, 'id'>[], removeIds: string[]) => Promise<void>;
  onDone: (target: { year: number; month: number }) => void;
  onClose: () => void;
}

interface Row extends ParsedTransaction {
  selected: boolean;
  category: string;
  dateOverride?: string; // set by hand in the review, e.g. to pay early
}

type DateMode = 'statement' | 'original';

function fmt(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function fmtDate(date: string) {
  const [, m, d] = date.split('-');
  return `${d}/${m}`;
}

function toMonthValue({ year, month }: { year: number; month: number }) {
  return `${year}-${String(month).padStart(2, '0')}`;
}

/** Moves a date into the target month, keeping the day (clamped to month length). */
function shiftToMonth(date: string, target: string) {
  const [y, m] = target.split('-').map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  const day = Math.min(Number(date.split('-')[2]), lastDay);
  return `${target}-${String(day).padStart(2, '0')}`;
}

function existingItem(t: Transaction): DuplicateItem {
  return {
    key: t.id,
    source: 'existing',
    type: t.type,
    amount: t.amount,
    description: t.description,
    date: t.date,
    dates: [t.date],
    account: t.account,
  };
}

async function readStatement(file: File): Promise<ParsedStatement> {
  const buffer = await file.arrayBuffer();
  const name = file.name.toLowerCase();
  if (name.endsWith('.ofx')) return parseOfx(decodeOfx(buffer));
  if (name.endsWith('.pdf')) return parseNomadPdf(buffer);
  throw new Error('Formato não suportado. Use .ofx (Nubank) ou .pdf (fatura Nomad).');
}

export default function ImportModal({ existing, ownerName, defaultMonth, onImport, onDone, onClose }: ImportModalProps) {
  const [statement, setStatement] = useState<ParsedStatement | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [account, setAccount] = useState('');
  const [dateMode, setDateMode] = useState<DateMode>('original');
  const [target, setTarget] = useState(toMonthValue(defaultMonth));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [conflicts, setConflicts] = useState<DuplicateGroup[] | null>(null);

  const importedIds = useMemo(() => new Set(existing.map((t) => t.importId)), [existing]);
  const existingItems = useMemo(() => existing.map(existingItem), [existing]);

  // Prepaid card purchases belong to the month they were actually paid
  const finalDate = (row: Row) => {
    if (row.dateOverride) return row.dateOverride;
    if (row.paidOn) return row.paidOn;
    return dateMode === 'statement' ? shiftToMonth(row.date, target) : row.date;
  };

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError('');
    setBusy(true);
    try {
      const parsed = await readStatement(file);
      if (parsed.transactions.length === 0) throw new Error('Nenhuma transação encontrada nesse arquivo.');

      const history = buildHistory(existing);
      const mode: DateMode = parsed.isCard ? 'statement' : 'original';
      const month = toMonthValue(parsed.referenceMonth ?? defaultMonth);

      const initial: Row[] = parsed.transactions.map((tx) => {
        const skipReason = tx.skipReason
          ?? (isSamePerson(tx.counterpart, ownerName) ? 'Entre contas próprias' : undefined);
        const imported = importedIds.has(tx.importId);
        return { ...tx, skipReason, category: suggestCategory(tx, history), selected: !skipReason && !imported };
      });

      setStatement(parsed);
      setRows(initial.sort((a, b) => a.date.localeCompare(b.date)));
      setDateMode(mode);
      setTarget(month);
      setAccount('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível ler o arquivo.');
    } finally {
      setBusy(false);
    }
  }

  function update(index: number, patch: Partial<Row>) {
    setRows((list) => list.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  }

  const selected = rows.filter((r) => r.selected);
  const selectable = rows.filter((r) => !importedIds.has(r.importId));
  const allSelected = selectable.length > 0 && selected.length === selectable.length;
  const totalExpense = selected.filter((r) => r.type === 'expense').reduce((a, r) => a + r.amount, 0);
  const totalIncome = selected.filter((r) => r.type === 'income').reduce((a, r) => a + r.amount, 0);

  // What is still due on a card bill: purchases not prepaid, minus refunds
  const billDue = rows.reduce((acc, r) => {
    if (r.paidOn || r.skipReason === 'Pagamento da fatura') return acc;
    return acc + (r.type === 'expense' ? r.amount : -r.amount);
  }, 0);
  const billMatches = statement?.statedTotal === undefined || Math.abs(statement.statedTotal - billDue) < 0.01;

  // Selected rows that look like something already in the app or another selected row
  const groups = findDuplicateGroups(
    selected.map((r) => ({
      key: r.importId,
      source: 'incoming',
      type: r.type,
      amount: r.amount,
      description: r.description,
      date: finalDate(r),
      dates: Array.from(new Set([r.date, finalDate(r)])),
      account: account || r.account,
    })),
    existingItems,
  );
  const flagged = new Set(groups.flatMap((g) => g.items.map((i) => i.key)));

  async function save(toImport: Row[], removeIds: string[]) {
    if (!statement) return;
    setConflicts(null);
    setBusy(true);
    try {
      await onImport(toImport.map((r) => ({
        type: r.type,
        amount: r.amount,
        description: r.description.trim() || r.rawDescription,
        category: r.category,
        date: finalDate(r),
        account: account || r.account,
        importId: r.importId,
        // Checking movements already left the account; card purchases are paid with the bill unless prepaid
        ...(r.type === 'expense' && { isFixed: false, isPaid: Boolean(r.paidOn) || !statement.isCard }),
      })), removeIds);
      const first = toImport[0] ? finalDate(toImport[0]) : `${target}-01`;
      const [year, month] = (dateMode === 'statement' ? target : first).split('-').map(Number);
      onDone({ year, month });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar.');
      setBusy(false);
    }
  }

  function handleImport() {
    if (selected.length === 0) return;
    if (groups.length > 0) setConflicts(groups);
    else save(selected, []);
  }

  function handleResolve(keep: Set<string>) {
    const resolved = new Set(conflicts?.flatMap((g) => g.items.map((i) => i.key)));
    const toImport = selected.filter((r) => !resolved.has(r.importId) || keep.has(r.importId));
    const removeIds = existing.filter((t) => resolved.has(t.id) && !keep.has(t.id)).map((t) => t.id);
    save(toImport, removeIds);
  }

  return (
    <Overlay onClick={busy ? undefined : onClose}>
      <WideModalCard onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>{statement ? `Importar ${statement.label}` : 'Importar extrato'}</ModalTitle>
          <ModalCloseButton onClick={onClose} disabled={busy}>×</ModalCloseButton>
        </ModalHeader>

        {!statement ? (
          <>
            <DropZone
              dragging={dragging}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); }}
            >
              <input type="file" accept=".ofx,.pdf" onChange={(e) => handleFile(e.target.files?.[0])} />
              <strong>{busy ? 'Lendo arquivo...' : 'Arraste o arquivo aqui ou clique para escolher'}</strong>
              <span>Nubank: OFX da conta ou da fatura · Nomad: PDF da fatura</span>
            </DropZone>
            {error && <ErrorText>{error}</ErrorText>}
          </>
        ) : (
          <>
            <OptionsBar>
              <OptionGroup>
                Lançar em
                <Segmented>
                  <SegmentButton type="button" active={dateMode === 'statement'} onClick={() => setDateMode('statement')}>
                    Um mês só
                  </SegmentButton>
                  <SegmentButton type="button" active={dateMode === 'original'} onClick={() => setDateMode('original')}>
                    Data de cada compra
                  </SegmentButton>
                </Segmented>
                {dateMode === 'statement' && (
                  <SmallInput type="month" value={target} onChange={(e) => e.target.value && setTarget(e.target.value)} />
                )}
              </OptionGroup>
              {statement.isCard && (
                <OptionGroup title={billMatches ? undefined : `O PDF informa ${fmt(statement.statedTotal ?? 0)}`}>
                  A pagar nesta fatura <b style={{ color: billMatches ? '#111' : '#dc2626' }}>{fmt(billDue)}</b>
                  {!billMatches && <NoteBadge tone="warn">não bate com o PDF</NoteBadge>}
                </OptionGroup>
              )}
              <OptionGroup>
                Conta
                <SmallSelect value={account} onChange={(e) => setAccount(e.target.value)}>
                  <option value="">Automático</option>
                  {ACCOUNTS.map((a) => <option key={a} value={a}>{a}</option>)}
                </SmallSelect>
              </OptionGroup>
            </OptionsBar>

            <ReviewScroll>
              <ReviewTable>
                <thead>
                  <tr>
                    <th>
                      <Checkbox
                        checked={allSelected}
                        onChange={(e) => setRows((list) => list.map((r) => ({ ...r, selected: e.target.checked && !importedIds.has(r.importId) })))}
                        title="Selecionar todas"
                      />
                    </th>
                    <th>Data</th>
                    <th>Descrição</th>
                    <th>Categoria</th>
                    <th style={{ textAlign: 'right' }}>Valor</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => {
                    const dup = importedIds.has(row.importId) ? 'Já importada' : flagged.has(row.importId) && 'Possível duplicata';
                    const categories = row.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
                    return (
                      <ReviewRow key={row.importId} selected={row.selected}>
                        <td>
                          <Checkbox
                            checked={row.selected}
                            disabled={importedIds.has(row.importId)}
                            title={importedIds.has(row.importId) ? 'Já está no app' : undefined}
                            onChange={(e) => update(i, { selected: e.target.checked })}
                          />
                        </td>
                        <td>
                          <CellDate
                            type="date"
                            value={finalDate(row)}
                            title={`Compra em ${fmtDate(row.date)}. Altere para lançar em outra data (ex: pagamento antecipado).`}
                            onChange={(e) => update(i, { dateOverride: e.target.value || undefined })}
                          />
                        </td>
                        <td>
                          <CellInput
                            value={row.description}
                            maxLength={60}
                            title={row.rawDescription}
                            onChange={(e) => update(i, { description: e.target.value })}
                          />
                          {(row.skipReason || row.paidOn || dup) && (
                            <div>
                              {row.skipReason && <NoteBadge tone="info">{row.skipReason}</NoteBadge>}{' '}
                              {row.paidOn && <NoteBadge tone="info">Paga antecipadamente em {fmtDate(row.paidOn)}</NoteBadge>}{' '}
                              {dup && <NoteBadge tone="warn">{dup}</NoteBadge>}
                            </div>
                          )}
                        </td>
                        <td>
                          <CellSelect value={row.category} onChange={(e) => update(i, { category: e.target.value })}>
                            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                          </CellSelect>
                        </td>
                        <CellAmount kind={row.type}>
                          {row.type === 'income' ? '+' : '−'} {fmt(row.amount)}
                        </CellAmount>
                      </ReviewRow>
                    );
                  })}
                </tbody>
              </ReviewTable>
            </ReviewScroll>

            <ReviewFooter>
              <FooterSummary>
                <b>{selected.length}</b> de {rows.length} selecionadas
                {totalExpense > 0 && <> · despesas <b>{fmt(totalExpense)}</b></>}
                {totalIncome > 0 && <> · receitas <b>{fmt(totalIncome)}</b></>}
              </FooterSummary>
              {error && <ErrorText>{error}</ErrorText>}
              <OptionGroup>
                <CancelButton type="button" onClick={() => { setStatement(null); setRows([]); }} disabled={busy}>
                  Outro arquivo
                </CancelButton>
                <SaveButton type="button" onClick={handleImport} disabled={busy || selected.length === 0}>
                  {busy ? 'Importando...' : `Importar ${selected.length}`}
                </SaveButton>
              </OptionGroup>
            </ReviewFooter>
          </>
        )}
      </WideModalCard>

      {conflicts && (
        <DuplicatesModal groups={conflicts} onConfirm={handleResolve} onBack={() => setConflicts(null)} />
      )}
    </Overlay>
  );
}
