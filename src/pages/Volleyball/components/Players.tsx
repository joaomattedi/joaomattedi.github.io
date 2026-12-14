import React, { useMemo, useState } from 'react';
import { Player, RosterEntry, Season } from '../types';
import { monthLabel, monthRange } from '../utils';
import {
  Panel, FormGrid, Field, Input, Select, SaveButton, CancelButton, Section, SectionTitle,
  TableScroll, Table, RowActions, LinkButton, Muted, ErrorText,
} from '../styles';

interface Props {
  season: Season;
  players: Player[];
  hasDuesInSeason: (playerId: string) => boolean;
  isInAnySeason: (playerId: string) => boolean;
  onAdd: (player: Omit<Player, 'id'>, entry: RosterEntry) => Promise<void>;
  onUpdate: (id: string, player: Partial<Omit<Player, 'id'>>) => Promise<void>;
  onSetRoster: (id: string, entry: RosterEntry | null) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const empty = {
  name: '', joinedMonth: '', leftMonth: '', note: '',
};

export default function Players({
  season, players, hasDuesInSeason, isInAnySeason, onAdd, onUpdate, onSetRoster, onDelete,
}: Props) {
  const months = useMemo(() => monthRange(season.startMonth, season.endMonth), [season]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const inSeason = players.filter((p) => season.roster[p.id]);
  const outside = players.filter((p) => !season.roster[p.id]);
  const stillPlaying = inSeason.filter((p) => !season.roster[p.id].leftMonth);
  const left = inSeason.filter((p) => season.roster[p.id].leftMonth);

  function update<K extends keyof typeof empty>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function startEdit(p: Player) {
    const entry = season.roster[p.id];
    setEditingId(p.id);
    setForm({
      name: p.name,
      joinedMonth: entry?.joinedMonth ?? '',
      leftMonth: entry?.leftMonth ?? '',
      note: p.note ?? '',
    });
    setError('');
  }

  function reset() {
    setEditingId(null);
    setForm(empty);
    setError('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) { setError('Informe o nome.'); return; }
    if (form.joinedMonth && form.leftMonth && form.leftMonth <= form.joinedMonth) {
      setError('A saída precisa ser depois da entrada.');
      return;
    }
    const entry = { joinedMonth: form.joinedMonth || null, leftMonth: form.leftMonth || null };
    const data = { name, note: form.note.trim() };
    if (editingId) {
      await onUpdate(editingId, data);
      if (season.roster[editingId]) await onSetRoster(editingId, entry);
    } else {
      await onAdd(data, entry);
    }
    reset();
  }

  async function handleRemoveFromSeason(p: Player) {
    // eslint-disable-next-line no-alert
    if (window.confirm(`Tirar ${p.name} da temporada ${season.id}? Use "Saiu em" se a pessoa saiu no meio do ano.`)) {
      await onSetRoster(p.id, null);
    }
  }

  async function handleDelete(p: Player) {
    // eslint-disable-next-line no-alert
    if (window.confirm(`Excluir ${p.name} de vez?`)) await onDelete(p.id);
  }

  function renderSeasonRows(list: Player[]) {
    return list.map((p) => {
      const entry = season.roster[p.id];
      return (
        <tr key={p.id}>
          <td>{p.name}</td>
          <td>{entry.joinedMonth ? monthLabel(entry.joinedMonth) : 'início'}</td>
          <td>{entry.leftMonth ? monthLabel(entry.leftMonth) : '—'}</td>
          <td>{p.note}</td>
          <td>
            <RowActions>
              <LinkButton type="button" onClick={() => startEdit(p)}>Editar</LinkButton>
              <LinkButton
                type="button"
                danger
                disabled={hasDuesInSeason(p.id)}
                title={hasDuesInSeason(p.id) ? 'Tem lançamentos nesta temporada: marque a saída' : undefined}
                onClick={() => handleRemoveFromSeason(p)}
              >
                Tirar da temporada
              </LinkButton>
            </RowActions>
          </td>
        </tr>
      );
    });
  }

  const editingInSeason = !editingId || Boolean(season.roster[editingId]);

  return (
    <>
      <Section>
        <SectionTitle>{editingId ? 'Editar jogador' : `Novo jogador na temporada ${season.id}`}</SectionTitle>
        <Panel>
          <FormGrid onSubmit={handleSubmit}>
            <Field>
              Nome
              <Input value={form.name} onChange={(e) => update('name', e.target.value)} />
            </Field>
            {editingInSeason && (
              <>
                <Field>
                  Primeiro mês que paga
                  <Select value={form.joinedMonth} onChange={(e) => update('joinedMonth', e.target.value)}>
                    <option value="">Desde o início</option>
                    {months.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
                  </Select>
                </Field>
                <Field>
                  Saiu em (1º mês sem pagar)
                  <Select value={form.leftMonth} onChange={(e) => update('leftMonth', e.target.value)}>
                    <option value="">Não saiu</option>
                    {months.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
                  </Select>
                </Field>
              </>
            )}
            <Field>
              Observação
              <Input value={form.note} onChange={(e) => update('note', e.target.value)} />
            </Field>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <SaveButton type="submit">{editingId ? 'Salvar' : 'Adicionar'}</SaveButton>
              {editingId && <CancelButton type="button" onClick={reset}>Cancelar</CancelButton>}
            </div>
          </FormGrid>
          {error && <ErrorText style={{ marginTop: '0.5rem' }}>{error}</ErrorText>}
          <Muted style={{ marginTop: '0.75rem' }}>
            Entrada e saída valem só para esta temporada. Afastamentos e DM são marcados mês a mês na grade.
          </Muted>
        </Panel>
      </Section>

      <Section>
        <SectionTitle>{`Temporada ${season.id} · ${stillPlaying.length} jogando`}</SectionTitle>
        {inSeason.length === 0 ? <Muted>Ninguém nesta temporada ainda.</Muted> : (
          <TableScroll>
            <Table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Entrou</th>
                  <th>Saiu</th>
                  <th>Obs.</th>
                  <th aria-label="Ações" />
                </tr>
              </thead>
              <tbody>
                {renderSeasonRows(stillPlaying)}
                {left.length > 0 && (
                  <tr><td colSpan={5} style={{ color: '#888', background: '#fafafa' }}>Saíram</td></tr>
                )}
                {renderSeasonRows(left)}
              </tbody>
            </Table>
          </TableScroll>
        )}
      </Section>

      {outside.length > 0 && (
        <Section>
          <SectionTitle>Fora desta temporada</SectionTitle>
          <TableScroll>
            <Table>
              <tbody>
                {outside.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.note}</td>
                    <td>
                      <RowActions>
                        <LinkButton type="button" onClick={() => onSetRoster(p.id, {})}>Adicionar à temporada</LinkButton>
                        <LinkButton type="button" onClick={() => startEdit(p)}>Editar</LinkButton>
                        <LinkButton
                          type="button"
                          danger
                          disabled={isInAnySeason(p.id)}
                          title={isInAnySeason(p.id) ? 'Jogou em outra temporada' : undefined}
                          onClick={() => handleDelete(p)}
                        >
                          Excluir
                        </LinkButton>
                      </RowActions>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableScroll>
        </Section>
      )}
    </>
  );
}
