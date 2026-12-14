import React, { useMemo, useState } from 'react';
import { Expense, Season } from '../types';
import {
  currentMonth, formatDate, formatMoney, ledgerMonths, monthLabel, parseAmount, today,
} from '../utils';
import {
  Panel, FormGrid, Field, Input, Select, SaveButton, CancelButton, Section, SectionTitle,
  TableScroll, Table, RowActions, LinkButton, Muted, ErrorText,
} from '../styles';

type Kind = 'expense' | 'income';

interface Props {
  kind: Kind;
  season: Season;
  expenses: Expense[];
  onSave: (expense: Omit<Expense, 'id'> & { id?: string }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const COPY: Record<Kind, {
  newTitle: string; editTitle: string; listTitle: string; empty: string; suggestions: string[];
}> = {
  expense: {
    newTitle: 'Nova saída',
    editTitle: 'Editar saída',
    listTitle: 'Saídas da temporada',
    empty: 'Nenhuma saída lançada.',
    suggestions: ['Quadra', 'Festa', 'Confraternização', 'Bola', 'Rede', 'Uniforme'],
  },
  income: {
    newTitle: 'Nova entrada',
    editTitle: 'Editar entrada',
    listTitle: 'Outras entradas da temporada',
    empty: 'Patrocínios, venda de camisas e outros valores que não são mensalidade nem evento.',
    suggestions: ['Patrocínio', 'Camisa extra', 'Doação'],
  },
};

export default function Ledger({
  kind, season, expenses, onSave, onDelete,
}: Props) {
  const copy = COPY[kind];
  const months = useMemo(() => ledgerMonths(season), [season]);
  const defaultMonth = months.includes(currentMonth()) ? currentMonth() : season.endMonth;
  const lastQuadra = kind === 'expense'
    ? [...expenses].reverse().find((e) => e.description.trim().toLowerCase() === 'quadra')
    : undefined;

  const empty = {
    description: '', month: defaultMonth, amount: '', paidAt: today(), note: '',
  };
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const total = expenses.reduce((acc, e) => acc + e.amount, 0);

  function update<K extends keyof typeof empty>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function startEdit(expense: Expense) {
    setEditingId(expense.id);
    setForm({
      description: expense.description,
      month: expense.month,
      amount: String(expense.amount).replace('.', ','),
      paidAt: expense.paidAt ?? '',
      note: expense.note ?? '',
    });
  }

  function reset() {
    setEditingId(null);
    setForm(empty);
    setError('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amount = parseAmount(form.amount);
    if (!form.description.trim() || amount <= 0) {
      setError('Informe descrição e valor.');
      return;
    }
    const original = expenses.find((x) => x.id === editingId);
    await onSave({
      id: editingId ?? undefined,
      description: form.description.trim(),
      month: form.month,
      amount,
      paidAt: form.paidAt || undefined,
      note: form.note.trim() || undefined,
      createdAt: original?.createdAt,
    });
    reset();
  }

  async function handleDelete(expense: Expense) {
    // eslint-disable-next-line no-alert
    if (window.confirm(`Excluir "${expense.description}" de ${monthLabel(expense.month)}?`)) {
      await onDelete(expense.id);
    }
  }

  return (
    <>
      <Section>
        <SectionTitle>{editingId ? copy.editTitle : copy.newTitle}</SectionTitle>
        <Panel>
          <FormGrid onSubmit={handleSubmit}>
            <Field>
              Descrição
              <Input list={`vb-${kind}-suggestions`} value={form.description} onChange={(e) => update('description', e.target.value)} />
              <datalist id={`vb-${kind}-suggestions`}>
                {copy.suggestions.map((s) => <option key={s} value={s} />)}
              </datalist>
            </Field>
            <Field>
              Mês
              <Select value={form.month} onChange={(e) => update('month', e.target.value)}>
                {months.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
              </Select>
            </Field>
            <Field>
              Valor (R$)
              <Input inputMode="decimal" value={form.amount} onChange={(e) => update('amount', e.target.value)} />
            </Field>
            <Field>
              {kind === 'expense' ? 'Pago em' : 'Recebido em'}
              <Input type="date" value={form.paidAt} onChange={(e) => update('paidAt', e.target.value)} />
            </Field>
            <Field>
              Observação
              <Input value={form.note} onChange={(e) => update('note', e.target.value)} />
            </Field>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <SaveButton type="submit">{editingId ? 'Salvar' : 'Adicionar'}</SaveButton>
              {editingId && <CancelButton type="button" onClick={reset}>Cancelar</CancelButton>}
            </div>
          </FormGrid>
          {!editingId && lastQuadra && (
            <LinkButton
              type="button"
              style={{ marginTop: '0.75rem' }}
              onClick={() => setForm({ ...empty, description: 'Quadra', amount: String(lastQuadra.amount).replace('.', ',') })}
            >
              Preencher quadra (
              {formatMoney(lastQuadra.amount)}
              )
            </LinkButton>
          )}
          {error && <ErrorText style={{ marginTop: '0.5rem' }}>{error}</ErrorText>}
        </Panel>
      </Section>

      <Section>
        <SectionTitle>
          {copy.listTitle}
          {' '}
          (
          {formatMoney(total)}
          )
        </SectionTitle>
        {expenses.length === 0 ? <Muted>{copy.empty}</Muted> : (
          <TableScroll>
            <Table>
              <thead>
                <tr>
                  <th>Descrição</th>
                  <th>Mês</th>
                  <th className="num">Valor</th>
                  <th>{kind === 'expense' ? 'Pago em' : 'Recebido em'}</th>
                  <th>Obs.</th>
                  <th aria-label="Ações" />
                </tr>
              </thead>
              <tbody>
                {expenses.map((e) => (
                  <tr key={e.id}>
                    <td>{e.description}</td>
                    <td>{monthLabel(e.month)}</td>
                    <td className="num">{formatMoney(e.amount)}</td>
                    <td>{formatDate(e.paidAt)}</td>
                    <td>{e.note}</td>
                    <td>
                      <RowActions>
                        <LinkButton type="button" onClick={() => startEdit(e)}>Editar</LinkButton>
                        <LinkButton type="button" danger onClick={() => handleDelete(e)}>Excluir</LinkButton>
                      </RowActions>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={2}>Total</td>
                  <td className="num">{formatMoney(total)}</td>
                  <td colSpan={3} />
                </tr>
              </tfoot>
            </Table>
          </TableScroll>
        )}
      </Section>
    </>
  );
}
