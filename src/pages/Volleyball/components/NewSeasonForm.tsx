import React, { useState } from 'react';
import { Season } from '../types';
import { parseAmount } from '../utils';
import {
  FormGrid, Field, Input, SaveButton, ErrorText,
} from '../styles';

interface Props {
  existingIds: string[];
  defaultYear: number;
  defaultFee: number;
  defaultOpeningBalance: number;
  roster: Season['roster']; // players carried into the new season
  onCreate: (season: Season) => Promise<void>;
}

export default function NewSeasonForm({
  existingIds, defaultYear, defaultFee, defaultOpeningBalance, roster, onCreate,
}: Props) {
  const [year, setYear] = useState(String(defaultYear));
  const [startMonth, setStartMonth] = useState(`${defaultYear}-01`);
  const [endMonth, setEndMonth] = useState(`${defaultYear}-12`);
  const [fee, setFee] = useState(String(defaultFee).replace('.', ','));
  const [opening, setOpening] = useState(defaultOpeningBalance.toFixed(2).replace('.', ','));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function changeYear(value: string) {
    setYear(value);
    if (/^\d{4}$/.test(value)) {
      setStartMonth(`${value}-01`);
      setEndMonth(`${value}-12`);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{4}$/.test(year)) { setError('Ano inválido.'); return; }
    if (existingIds.includes(year)) { setError(`A temporada ${year} já existe.`); return; }
    if (!startMonth || !endMonth || endMonth < startMonth) { setError('Período inválido.'); return; }
    setSaving(true);
    try {
      await onCreate({
        id: year,
        startMonth,
        endMonth,
        openingBalance: parseAmount(opening),
        fees: [{ from: startMonth, amount: parseAmount(fee) }],
        roster,
      });
    } catch (err) {
      console.error(err);
      setError('Erro ao criar temporada.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <FormGrid onSubmit={handleSubmit}>
        <Field>
          Ano
          <Input inputMode="numeric" value={year} onChange={(e) => changeYear(e.target.value)} />
        </Field>
        <Field>
          Primeiro mês
          <Input type="month" value={startMonth} onChange={(e) => setStartMonth(e.target.value)} />
        </Field>
        <Field>
          Último mês
          <Input type="month" value={endMonth} onChange={(e) => setEndMonth(e.target.value)} />
        </Field>
        <Field>
          Mensalidade (R$)
          <Input inputMode="decimal" value={fee} onChange={(e) => setFee(e.target.value)} />
        </Field>
        <Field>
          Saldo inicial (R$)
          <Input inputMode="decimal" value={opening} onChange={(e) => setOpening(e.target.value)} />
        </Field>
        <SaveButton type="submit" disabled={saving}>Criar temporada</SaveButton>
      </FormGrid>
      {error && <ErrorText style={{ marginTop: '0.5rem' }}>{error}</ErrorText>}
    </>
  );
}
