import React, { useState } from 'react';
import {
  EventShare, GroupEvent, Player, Season, ShareStatus, SHARE_STATUS_LABEL,
} from '../types';
import {
  formatDate, formatMoney, isActive, parseAmount, today,
} from '../utils';
import {
  Panel, FormGrid, Field, Input, Select, SaveButton, CancelButton, GhostButton, Section, SectionTitle,
  TableScroll, Table, RowActions, LinkButton, Muted, ErrorText,
} from '../styles';

interface Props {
  season: Season;
  players: Player[];
  events: GroupEvent[];
  onSave: (event: Omit<GroupEvent, 'id'> & { id?: string }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

type Draft = {
  id?: string;
  createdAt?: number;
  name: string;
  date: string;
  cost: string;
  shares: Record<string, { status: ShareStatus; amount: string }>;
};

const STATUSES: ShareStatus[] = ['pending', 'paid', 'absent', 'exempt'];

function eventTotals(event: GroupEvent) {
  const shares = Object.values(event.shares);
  return {
    paid: shares.reduce((acc, s) => acc + (s.status === 'paid' ? s.amount ?? 0 : 0), 0),
    pending: shares.reduce((acc, s) => acc + (s.status === 'pending' ? s.amount ?? 0 : 0), 0),
    people: shares.filter((s) => s.status === 'paid' || s.status === 'pending').length,
  };
}

export default function Events({
  season, players, events, onSave, onDelete,
}: Props) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState('');

  function newDraft() {
    const inSeason = today() >= `${season.startMonth}-01` && today() <= `${season.endMonth}-31`;
    const date = inSeason ? today() : `${season.startMonth}-01`;
    const month = date.slice(0, 7);
    const shares: Draft['shares'] = {};
    players.filter((p) => isActive(season, p.id, month)).forEach((p) => {
      shares[p.id] = { status: 'pending', amount: '' };
    });
    setDraft({
      name: '', date, cost: '', shares,
    });
    setError('');
  }

  function editDraft(event: GroupEvent) {
    const shares: Draft['shares'] = {};
    Object.entries(event.shares).forEach(([id, s]) => {
      shares[id] = { status: s.status, amount: s.amount ? String(s.amount).replace('.', ',') : '' };
    });
    setDraft({
      id: event.id, createdAt: event.createdAt, name: event.name, date: event.date, cost: '', shares,
    });
    setError('');
  }

  function setShare(playerId: string, patch: Partial<Draft['shares'][string]>) {
    setDraft((d) => d && ({
      ...d,
      shares: { ...d.shares, [playerId]: { ...(d.shares[playerId] ?? { status: 'pending', amount: '' }), ...patch } },
    }));
  }

  function removeShare(playerId: string) {
    setDraft((d) => {
      if (!d) return d;
      const shares = { ...d.shares };
      delete shares[playerId];
      return { ...d, shares };
    });
  }

  // Splits the total cost evenly among everyone who is going (paid or pending).
  function splitCost() {
    if (!draft) return;
    const cost = parseAmount(draft.cost);
    const going = Object.entries(draft.shares).filter(([, s]) => s.status === 'paid' || s.status === 'pending');
    if (cost <= 0 || going.length === 0) return;
    const each = (Math.round((cost / going.length) * 100) / 100).toFixed(2).replace('.', ',');
    going.forEach(([id]) => setShare(id, { amount: each }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    if (!draft.name.trim()) {
      setError('Dê um nome ao evento.');
      return;
    }
    const shares: Record<string, EventShare> = {};
    Object.entries(draft.shares).forEach(([id, s]) => {
      const amount = parseAmount(s.amount);
      shares[id] = amount > 0 && (s.status === 'paid' || s.status === 'pending')
        ? { status: s.status, amount }
        : { status: s.status };
    });
    await onSave({
      id: draft.id, createdAt: draft.createdAt, name: draft.name.trim(), date: draft.date, shares,
    });
    setDraft(null);
  }

  async function handleDelete(event: GroupEvent) {
    // eslint-disable-next-line no-alert
    if (window.confirm(`Excluir o evento "${event.name}"? Os valores pagos saem do caixa.`)) {
      await onDelete(event.id);
    }
  }

  if (draft) {
    const outsiders = players.filter((p) => !draft.shares[p.id]);
    return (
      <Section>
        <SectionTitle>{draft.id ? 'Editar evento' : 'Novo evento'}</SectionTitle>
        <Panel>
          <FormGrid onSubmit={handleSubmit}>
            <Field>
              Nome
              <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Festa 19/06" />
            </Field>
            <Field>
              Data
              <Input type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
            </Field>
            <Field>
              Custo total para dividir (R$)
              <Input inputMode="decimal" value={draft.cost} onChange={(e) => setDraft({ ...draft, cost: e.target.value })} />
            </Field>
            <GhostButton type="button" onClick={splitCost} style={{ height: '2.3rem' }}>
              Dividir entre quem vai
            </GhostButton>

            <div style={{ gridColumn: '1 / -1' }}>
              <TableScroll>
                <Table>
                  <thead>
                    <tr>
                      <th>Jogador</th>
                      <th>Situação</th>
                      <th>Valor (R$)</th>
                      <th aria-label="Remover" />
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(draft.shares)
                      .map(([id, share]) => ({ id, share, player: players.find((p) => p.id === id) }))
                      .sort((a, b) => (a.player?.name ?? '').localeCompare(b.player?.name ?? '', 'pt-BR'))
                      .map(({ id, share, player }) => (
                        <tr key={id}>
                          <td>{player?.name ?? '(removido)'}</td>
                          <td>
                            <Select value={share.status} onChange={(e) => setShare(id, { status: e.target.value as ShareStatus })}>
                              {STATUSES.map((s) => <option key={s} value={s}>{SHARE_STATUS_LABEL[s]}</option>)}
                            </Select>
                          </td>
                          <td>
                            <Input
                              inputMode="decimal"
                              value={share.amount}
                              disabled={share.status === 'absent' || share.status === 'exempt'}
                              onChange={(e) => setShare(id, { amount: e.target.value })}
                            />
                          </td>
                          <td><LinkButton type="button" danger onClick={() => removeShare(id)}>Remover</LinkButton></td>
                        </tr>
                      ))}
                  </tbody>
                </Table>
              </TableScroll>
              {outsiders.length > 0 && (
                <Select
                  value=""
                  onChange={(e) => e.target.value && setShare(e.target.value, {})}
                  style={{ marginTop: '0.5rem', maxWidth: 260 }}
                >
                  <option value="">+ Adicionar jogador</option>
                  {outsiders.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </Select>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <SaveButton type="submit">Salvar evento</SaveButton>
              <CancelButton type="button" onClick={() => setDraft(null)}>Cancelar</CancelButton>
            </div>
          </FormGrid>
          {error && <ErrorText style={{ marginTop: '0.5rem' }}>{error}</ErrorText>}
        </Panel>
      </Section>
    );
  }

  return (
    <Section>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem',
      }}
      >
        <SectionTitle style={{ margin: 0 }}>Eventos com rateio</SectionTitle>
        <GhostButton type="button" onClick={newDraft}>+ Novo evento</GhostButton>
      </div>
      {events.length === 0 ? (
        <Muted>
          Festas e confraternizações em que cada um paga a sua parte. O gasto em si é lançado em Saídas.
        </Muted>
      ) : (
        <TableScroll>
          <Table>
            <thead>
              <tr>
                <th>Evento</th>
                <th>Data</th>
                <th className="num">Participantes</th>
                <th className="num">Arrecadado</th>
                <th className="num">A receber</th>
                <th aria-label="Ações" />
              </tr>
            </thead>
            <tbody>
              {events.map((e) => {
                const t = eventTotals(e);
                return (
                  <tr key={e.id}>
                    <td>{e.name}</td>
                    <td>{formatDate(e.date)}</td>
                    <td className="num">{t.people}</td>
                    <td className="num">{formatMoney(t.paid)}</td>
                    <td className="num">{formatMoney(t.pending)}</td>
                    <td>
                      <RowActions>
                        <LinkButton type="button" onClick={() => editDraft(e)}>Editar</LinkButton>
                        <LinkButton type="button" danger onClick={() => handleDelete(e)}>Excluir</LinkButton>
                      </RowActions>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </TableScroll>
      )}
    </Section>
  );
}
