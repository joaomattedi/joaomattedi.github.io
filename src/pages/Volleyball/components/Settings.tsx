import React, { useEffect, useState } from 'react';
import { GroupSettings, Season } from '../types';
import {
  currentMonth, formatMoney, monthLabel, monthRange, parseAmount,
} from '../utils';
import { useManagers } from '../hooks/useManagers';
import NewSeasonForm from './NewSeasonForm';
import ImportData from './ImportData';
import { ImportFile } from '../importFormat';
import {
  Panel, FormGrid, Field, Input, Select, SaveButton, Section, SectionTitle,
  TableScroll, Table, LinkButton, Muted, RowActions,
} from '../styles';

interface Props {
  isOwner: boolean;
  settings: GroupSettings | null;
  season: Season;
  seasons: Season[];
  cash: number;
  onSaveSettings: (data: Partial<GroupSettings>) => Promise<void>;
  onUpdateSeason: (id: string, data: Partial<Omit<Season, 'id'>>) => Promise<void>;
  onCreateSeason: (season: Season) => Promise<void>;
  onImport: (file: ImportFile) => Promise<void>;
}

export default function Settings({
  isOwner, settings, season, seasons, cash, onSaveSettings, onUpdateSeason, onCreateSeason, onImport,
}: Props) {
  const months = monthRange(season.startMonth, season.endMonth);
  const sortedFees = [...season.fees].sort((a, b) => a.from.localeCompare(b.from));
  const currentFee = sortedFees[sortedFees.length - 1]?.amount ?? 0;

  /* Group info */
  const [group, setGroup] = useState({ name: '', schedule: '', pixKey: '' });
  const [groupSaved, setGroupSaved] = useState(false);
  useEffect(() => {
    setGroup({
      name: settings?.name ?? '', schedule: settings?.schedule ?? '', pixKey: settings?.pixKey ?? '',
    });
  }, [settings]);

  async function saveGroup(e: React.FormEvent) {
    e.preventDefault();
    await onSaveSettings({ name: group.name.trim(), schedule: group.schedule.trim(), pixKey: group.pixKey.trim() });
    setGroupSaved(true);
    setTimeout(() => setGroupSaved(false), 2000);
  }

  /* Season */
  const [opening, setOpening] = useState('');
  useEffect(() => setOpening(season.openingBalance.toFixed(2).replace('.', ',')), [season]);

  const defaultFeeMonth = months.find((m) => m >= currentMonth()) ?? months[months.length - 1];
  const [feeFrom, setFeeFrom] = useState(defaultFeeMonth);
  const [feeAmount, setFeeAmount] = useState('');

  async function saveOpening(e: React.FormEvent) {
    e.preventDefault();
    await onUpdateSeason(season.id, { openingBalance: parseAmount(opening) });
  }

  async function addFee(e: React.FormEvent) {
    e.preventDefault();
    const amount = parseAmount(feeAmount);
    if (amount <= 0) return;
    const fees = [...season.fees.filter((f) => f.from !== feeFrom), { from: feeFrom, amount }];
    await onUpdateSeason(season.id, { fees });
    setFeeAmount('');
  }

  async function removeFee(from: string) {
    if (season.fees.length <= 1) return;
    await onUpdateSeason(season.id, { fees: season.fees.filter((f) => f.from !== from) });
  }

  /* Managers */
  const { managers, addManager, removeManager } = useManagers(isOwner);
  const [managerEmail, setManagerEmail] = useState('');

  async function submitManager(e: React.FormEvent) {
    e.preventDefault();
    await addManager(managerEmail);
    setManagerEmail('');
  }

  const latest = seasons[seasons.length - 1];
  const nextYear = Number(latest?.id ?? season.id) + 1;
  // Everyone still playing at the end of this season moves to the next one.
  const nextRoster: Season['roster'] = {};
  Object.entries(season.roster).forEach(([id, r]) => {
    if (!r.leftMonth) nextRoster[id] = {};
  });

  return (
    <>
      <Section>
        <SectionTitle>Grupo</SectionTitle>
        <Panel>
          <FormGrid onSubmit={saveGroup}>
            <Field>
              Nome
              <Input value={group.name} onChange={(e) => setGroup({ ...group, name: e.target.value })} />
            </Field>
            <Field>
              Horário
              <Input value={group.schedule} onChange={(e) => setGroup({ ...group, schedule: e.target.value })} placeholder="Quinta 21:00 às 22:30" />
            </Field>
            <Field>
              Chave Pix
              <Input value={group.pixKey} onChange={(e) => setGroup({ ...group, pixKey: e.target.value })} />
            </Field>
            <SaveButton type="submit">{groupSaved ? 'Salvo!' : 'Salvar'}</SaveButton>
          </FormGrid>
        </Panel>
      </Section>

      <Section>
        <SectionTitle>
          Mensalidade · temporada
          {' '}
          {season.id}
        </SectionTitle>
        <Panel>
          <TableScroll style={{ marginBottom: '1rem' }}>
            <Table>
              <thead>
                <tr>
                  <th>A partir de</th>
                  <th className="num">Valor</th>
                  <th aria-label="Ações" />
                </tr>
              </thead>
              <tbody>
                {sortedFees.map((f) => (
                  <tr key={f.from}>
                    <td>{monthLabel(f.from)}</td>
                    <td className="num">{formatMoney(f.amount)}</td>
                    <td>
                      <RowActions>
                        <LinkButton type="button" danger disabled={season.fees.length <= 1} onClick={() => removeFee(f.from)}>
                          Remover
                        </LinkButton>
                      </RowActions>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableScroll>
          <FormGrid onSubmit={addFee}>
            <Field>
              Novo valor a partir de
              <Select value={feeFrom} onChange={(e) => setFeeFrom(e.target.value)}>
                {months.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
              </Select>
            </Field>
            <Field>
              Valor (R$)
              <Input inputMode="decimal" value={feeAmount} onChange={(e) => setFeeAmount(e.target.value)} placeholder={String(currentFee)} />
            </Field>
            <SaveButton type="submit">Alterar mensalidade</SaveButton>
          </FormGrid>
          <Muted style={{ marginTop: '0.75rem' }}>
            Pagamentos já lançados mantêm o valor que foi pago. O novo valor vale para os meses seguintes.
          </Muted>
        </Panel>
      </Section>

      <Section>
        <SectionTitle>
          Saldo inicial · temporada
          {' '}
          {season.id}
        </SectionTitle>
        <Panel>
          <FormGrid onSubmit={saveOpening}>
            <Field>
              Saldo trazido da temporada anterior (R$)
              <Input inputMode="decimal" value={opening} onChange={(e) => setOpening(e.target.value)} />
            </Field>
            <SaveButton type="submit">Salvar</SaveButton>
          </FormGrid>
        </Panel>
      </Section>

      <Section>
        <SectionTitle>Nova temporada</SectionTitle>
        <Panel>
          <Muted style={{ marginBottom: '0.75rem' }}>
            O saldo inicial vem preenchido com o caixa atual da temporada
            {' '}
            {season.id}
            {' '}
            (
            {formatMoney(cash)}
            ).
            Quem não saiu passa para a nova temporada.
          </Muted>
          <NewSeasonForm
            key={season.id}
            existingIds={seasons.map((s) => s.id)}
            defaultYear={nextYear}
            defaultFee={currentFee}
            defaultOpeningBalance={cash}
            roster={nextRoster}
            onCreate={onCreateSeason}
          />
        </Panel>
      </Section>

      {isOwner && <ImportData onImport={onImport} />}

      {isOwner && (
        <Section>
          <SectionTitle>Managers (acesso ao vôlei)</SectionTitle>
          <Panel>
            <FormGrid onSubmit={submitManager}>
              <Field>
                E-mail Google
                <Input type="email" value={managerEmail} onChange={(e) => setManagerEmail(e.target.value)} placeholder="pessoa@gmail.com" />
              </Field>
              <SaveButton type="submit">Liberar acesso</SaveButton>
            </FormGrid>
            {managers.length > 0 && (
              <TableScroll style={{ marginTop: '1rem' }}>
                <Table>
                  <tbody>
                    {managers.map((m) => (
                      <tr key={m}>
                        <td>{m}</td>
                        <td>
                          <RowActions>
                            <LinkButton type="button" danger onClick={() => removeManager(m)}>Revogar</LinkButton>
                          </RowActions>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </TableScroll>
            )}
            <Muted style={{ marginTop: '0.75rem' }}>
              Managers entram com Google e veem só esta página. Você (dono) sempre tem acesso.
            </Muted>
          </Panel>
        </Section>
      )}
    </>
  );
}
