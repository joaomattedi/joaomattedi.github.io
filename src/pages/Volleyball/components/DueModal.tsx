import React, { useState } from 'react';
import { Due, DueStatus, DUE_STATUS_LABEL } from '../types';
import {
  formatMoney, monthLabel, parseAmount, today,
} from '../utils';
import { DueInput } from '../hooks/useVolleyball';
import {
  Overlay, ModalCard, ModalHeader, ModalTitle, ModalCloseButton, ModalActions,
  CancelButton, SaveButton, StatusChoices, ChoiceButton, Field, Input, Select, Muted, ErrorText,
} from '../styles';

interface Props {
  playerName: string;
  month: string;
  due?: Due;
  fee: number;
  // Later months this player is active in, for applying the same status to a range.
  nextMonths: string[];
  onSave: (months: string[], input: DueInput | null) => Promise<void>;
  onClose: () => void;
}

type Choice = DueStatus | 'pending';
const CHOICES: Choice[] = ['pending', 'paid', 'away', 'medical', 'exempt'];

export default function DueModal({
  playerName, month, due, fee, nextMonths, onSave, onClose,
}: Props) {
  const [status, setStatus] = useState<Choice>(due?.status ?? 'paid');
  const [amount, setAmount] = useState(String(due?.amount ?? fee).replace('.', ','));
  const [paidAt, setPaidAt] = useState(due?.paidAt ?? today());
  const [note, setNote] = useState(due?.note ?? '');
  const [until, setUntil] = useState(month);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    const months = [month, ...nextMonths.filter((m) => m <= until)];
    const input: DueInput | null = status === 'pending' ? null : {
      status,
      amount: status === 'paid' ? parseAmount(amount) : undefined,
      paidAt: status === 'paid' ? paidAt : undefined,
      note: note.trim() || undefined,
    };
    try {
      await onSave(months, input);
      onClose();
    } catch (err) {
      console.error(err);
      setError('Erro ao salvar.');
      setSaving(false);
    }
  }

  return (
    <Overlay onClick={onClose}>
      <ModalCard as="form" onSubmit={handleSave} onClick={(e: React.MouseEvent) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>
            {playerName}
            {' '}
            ·
            {' '}
            {monthLabel(month)}
          </ModalTitle>
          <ModalCloseButton type="button" onClick={onClose}>×</ModalCloseButton>
        </ModalHeader>

        <StatusChoices>
          {CHOICES.map((c) => (
            <ChoiceButton key={c} type="button" active={status === c} onClick={() => setStatus(c)}>
              {c === 'pending' ? 'Pendente' : DUE_STATUS_LABEL[c]}
            </ChoiceButton>
          ))}
        </StatusChoices>

        {status === 'paid' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <Field>
              Valor (R$)
              <Input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </Field>
            <Field>
              Pago em
              <Input type="date" value={paidAt} onChange={(e) => setPaidAt(e.target.value)} />
            </Field>
          </div>
        )}

        {status !== 'pending' && (
          <Field>
            Observação
            <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Opcional" />
          </Field>
        )}

        {nextMonths.length > 0 && (
          <Field>
            Aplicar até
            <Select value={until} onChange={(e) => setUntil(e.target.value)}>
              <option value={month}>
                Só
                {' '}
                {monthLabel(month)}
              </option>
              {nextMonths.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
            </Select>
          </Field>
        )}

        <Muted>
          Mensalidade do mês:
          {' '}
          {formatMoney(fee)}
        </Muted>
        {error && <ErrorText>{error}</ErrorText>}

        <ModalActions>
          <CancelButton type="button" onClick={onClose}>Cancelar</CancelButton>
          <SaveButton type="submit" disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</SaveButton>
        </ModalActions>
      </ModalCard>
    </Overlay>
  );
}
