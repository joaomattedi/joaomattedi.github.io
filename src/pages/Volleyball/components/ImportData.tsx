import React, { useState } from 'react';
import { ImportFile, parseImportFile } from '../importFormat';
import { formatMoney } from '../utils';
import {
  Panel, Section, SectionTitle, Muted, ErrorText, SaveButton, CancelButton, Input,
} from '../styles';

interface Props {
  onImport: (file: ImportFile) => Promise<void>;
}

function describe(file: ImportFile) {
  return file.seasons.map((s) => {
    const dues = s.dues.reduce((acc, d) => acc + (d.status === 'paid' ? d.amount ?? 0 : 0), 0);
    const events = s.events.reduce((acc, e) => acc + Object.values(e.shares)
      .reduce((a, sh) => a + (sh.status === 'paid' ? sh.amount ?? 0 : 0), 0), 0);
    const incomes = s.incomes.reduce((acc, i) => acc + i.amount, 0);
    const expenses = s.expenses.reduce((acc, i) => acc + i.amount, 0);
    const cash = s.openingBalance + dues + events + incomes - expenses;
    return {
      id: s.id, players: Object.keys(s.roster).length, dues, events, incomes, expenses, cash,
    };
  });
}

export default function ImportData({ onImport }: Props) {
  const [file, setFile] = useState<ImportFile | null>(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    setError('');
    setStatus('');
    setFile(null);
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      setFile(parseImportFile(await f.text()));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Arquivo inválido.');
    }
  }

  async function confirmImport() {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      await onImport(file);
      setStatus(`Importado: ${file.seasons.map((s) => s.id).join(', ')}.`);
      setFile(null);
    } catch (err) {
      console.error(err);
      setError('Erro ao importar. Nada foi garantido: confira os dados e tente de novo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Section>
      <SectionTitle>Importar dados (JSON)</SectionTitle>
      <Panel>
        <Muted style={{ marginBottom: '0.75rem' }}>
          Substitui por completo as temporadas que estão no arquivo (mensalidades, eventos, saídas e entradas).
          Jogadores com o mesmo nome são reaproveitados.
        </Muted>
        <Input type="file" accept="application/json,.json" onChange={handleFile} />
        {file && (
          <div style={{ marginTop: '1rem', display: 'grid', gap: '0.5rem' }}>
            {describe(file).map((s) => (
              <Muted key={s.id} style={{ color: '#111' }}>
                {`${s.id}: ${s.players} jogadores · mensalidades ${formatMoney(s.dues)} · eventos ${formatMoney(s.events)}`}
                {` · outras ${formatMoney(s.incomes)} · saídas ${formatMoney(s.expenses)} · caixa ${formatMoney(s.cash)}`}
              </Muted>
            ))}
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <SaveButton type="button" disabled={busy} onClick={confirmImport}>
                {busy ? 'Importando...' : 'Confirmar importação'}
              </SaveButton>
              <CancelButton type="button" onClick={() => setFile(null)}>Cancelar</CancelButton>
            </div>
          </div>
        )}
        {status && <Muted style={{ marginTop: '0.75rem', color: '#15803d' }}>{status}</Muted>}
        {error && <ErrorText style={{ marginTop: '0.75rem' }}>{error}</ErrorText>}
      </Panel>
    </Section>
  );
}
