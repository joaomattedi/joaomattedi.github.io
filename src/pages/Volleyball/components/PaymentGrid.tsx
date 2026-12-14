import React, { useMemo, useState } from 'react';
import {
  Due, GroupEvent, Player, Season, DUE_STATUS_LABEL, SHARE_STATUS_LABEL,
} from '../types';
import {
  SeasonSummary, currentMonth, dueId, feeFor, formatMoney, isActive, monthLabel, monthRange,
} from '../utils';
import { DueInput } from '../hooks/useVolleyball';
import DueModal from './DueModal';
import {
  TableScroll, Table, StickyCell, DueCell, CellVariant, Legend, LegendDot, Muted,
} from '../styles';

interface Props {
  season: Season;
  players: Player[];
  dues: Due[];
  events: GroupEvent[];
  summary: SeasonSummary;
  onSetDue: (playerId: string, month: string, input: DueInput | null) => Promise<void>;
}

const LEGEND: [CellVariant, string][] = [
  ['paid', 'Pago'],
  ['late', 'Em aberto'],
  ['pending', 'A vencer'],
  ['away', 'Afastado'],
  ['medical', 'DM'],
  ['exempt', 'Isento'],
  ['inactive', 'Fora do grupo'],
];

function shortMoney(value: number) {
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function PaymentGrid({
  season, players, dues, events, summary, onSetDue,
}: Props) {
  const [editing, setEditing] = useState<{ player: Player; month: string } | null>(null);
  const months = useMemo(() => monthRange(season.startMonth, season.endMonth), [season]);
  const dueMap = useMemo(() => new Map(dues.map((d) => [d.id, d])), [dues]);
  const now = currentMonth();

  // Players that took part in this season at all.
  const rows = players.filter((p) => season.roster?.[p.id] || dues.some((d) => d.playerId === p.id));

  if (rows.length === 0) {
    return <Muted>Nenhum jogador nesta temporada. Adicione na aba Jogadores.</Muted>;
  }

  function cellFor(player: Player, month: string): { variant: CellVariant; text: string; title?: string } {
    const due = dueMap.get(dueId(player.id, month));
    if (due) {
      return {
        variant: due.status,
        text: due.status === 'paid' ? shortMoney(due.amount ?? 0) : DUE_STATUS_LABEL[due.status],
        title: due.note,
      };
    }
    if (!isActive(season, player.id, month)) return { variant: 'inactive', text: '' };
    return month <= now ? { variant: 'late', text: 'aberto' } : { variant: 'pending', text: '' };
  }

  const eventTotals = events.map((e) => Object.values(e.shares)
    .reduce((acc, s) => acc + (s.status === 'paid' ? s.amount ?? 0 : 0), 0));
  const grandTotal = summary.duesIncome + summary.eventsIncome;

  return (
    <>
      <Legend>
        {LEGEND.map(([variant, label]) => (
          <span key={variant}>
            <LegendDot variant={variant} />
            {label}
          </span>
        ))}
      </Legend>
      <TableScroll>
        <Table>
          <thead>
            <tr>
              <th style={{ position: 'sticky', left: 0, zIndex: 2 }}>Nome</th>
              {months.map((m) => <th key={m} style={{ textAlign: 'center' }}>{monthLabel(m)}</th>)}
              {events.map((e) => <th key={e.id} style={{ textAlign: 'center' }}>{e.name}</th>)}
              <th className="num">Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((player) => (
              <tr key={player.id}>
                <StickyCell title={player.note}>{player.name}</StickyCell>
                {months.map((m) => {
                  const cell = cellFor(player, m);
                  const clickable = cell.variant !== 'inactive';
                  return (
                    <DueCell
                      key={m}
                      variant={cell.variant}
                      clickable={clickable}
                      title={cell.title}
                      onClick={clickable ? () => setEditing({ player, month: m }) : undefined}
                    >
                      {cell.text}
                      {cell.title ? ' *' : ''}
                    </DueCell>
                  );
                })}
                {events.map((e) => {
                  const share = e.shares[player.id];
                  let variant: CellVariant = 'inactive';
                  let text = '';
                  if (share?.status === 'paid') { variant = 'paid'; text = shortMoney(share.amount ?? 0); } else if (share?.status === 'pending') { variant = 'late'; text = shortMoney(share.amount ?? 0); } else if (share) { variant = 'away'; text = SHARE_STATUS_LABEL[share.status]; }
                  return <DueCell key={e.id} variant={variant} clickable={false}>{text}</DueCell>;
                })}
                <td className="num">{formatMoney(summary.playerTotals[player.id] ?? 0)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <StickyCell style={{ background: '#fafafa' }}>Total</StickyCell>
              {months.map((m) => (
                <td key={m} className="num">{shortMoney(summary.monthTotals[m] ?? 0)}</td>
              ))}
              {events.map((e, i) => <td key={e.id} className="num">{shortMoney(eventTotals[i])}</td>)}
              <td className="num">{formatMoney(grandTotal)}</td>
            </tr>
          </tfoot>
        </Table>
      </TableScroll>
      <Muted style={{ marginTop: '0.5rem' }}>
        Clique numa célula para marcar pagamento, afastamento, DM ou isenção. * = tem observação.
        Eventos são editados na aba Eventos.
      </Muted>

      {editing && (
        <DueModal
          playerName={editing.player.name}
          month={editing.month}
          due={dueMap.get(dueId(editing.player.id, editing.month))}
          fee={feeFor(season, editing.month)}
          nextMonths={months.filter((m) => m > editing.month && isActive(season, editing.player.id, m))}
          onSave={async (list, input) => {
            await Promise.all(list.map((m) => onSetDue(editing.player.id, m, input)));
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
