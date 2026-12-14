import React, { useState } from 'react';
import { GroupSettings, Season } from '../types';
import { SeasonSummary, formatMoney, monthLabel } from '../utils';
import {
  CardsRow, SummaryCard, CardLabel, CardValue, CardSubLabel,
  Section, SectionTitle, TableScroll, Table, GhostButton, Muted,
} from '../styles';

interface Props {
  season: Season;
  settings: GroupSettings | null;
  summary: SeasonSummary;
}

function buildReminder(settings: GroupSettings | null, summary: SeasonSummary) {
  const lines = summary.pending.map((p) => {
    const parts = [
      ...p.months.map(monthLabel),
      ...p.events,
    ];
    return `• ${p.player.name}: ${parts.join(', ')} (${formatMoney(p.amount)})`;
  });
  const text = [`🏐 ${settings?.name || 'Vôlei'} - pagamentos pendentes`, '', ...lines];
  if (settings?.pixKey) text.push('', `Pix: ${settings.pixKey}`);
  return text.join('\n');
}

export default function Summary({ season, settings, summary }: Props) {
  const [copied, setCopied] = useState(false);

  async function copyReminder() {
    await navigator.clipboard.writeText(buildReminder(settings, summary));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <>
      <Section>
        <CardsRow>
          <SummaryCard variant="income">
            <CardLabel>Entradas</CardLabel>
            <CardValue variant="income">{formatMoney(season.openingBalance + summary.income)}</CardValue>
            <CardSubLabel>
              Mensalidades
              {' '}
              {formatMoney(summary.duesIncome)}
              {' · '}
              Eventos
              {' '}
              {formatMoney(summary.eventsIncome)}
              {summary.otherIncome > 0 && ` · Outras ${formatMoney(summary.otherIncome)}`}
              {' · '}
              Saldo inicial
              {' '}
              {formatMoney(season.openingBalance)}
            </CardSubLabel>
          </SummaryCard>
          <SummaryCard variant="expense">
            <CardLabel>Saídas</CardLabel>
            <CardValue variant="expense">{formatMoney(summary.expensesTotal)}</CardValue>
          </SummaryCard>
          <SummaryCard variant="balance">
            <CardLabel>Caixa</CardLabel>
            <CardValue variant={summary.cash >= 0 ? 'balance' : 'expense'}>{formatMoney(summary.cash)}</CardValue>
            <CardSubLabel>
              Pago por quem saiu:
              {' '}
              {formatMoney(summary.leftPlayersIncome)}
            </CardSubLabel>
          </SummaryCard>
        </CardsRow>
      </Section>

      <Section>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem',
        }}
        >
          <SectionTitle style={{ margin: 0 }}>
            Pendências até hoje (
            {formatMoney(summary.pendingTotal)}
            )
          </SectionTitle>
          {summary.pending.length > 0 && (
            <GhostButton type="button" onClick={copyReminder}>
              {copied ? 'Copiado!' : 'Copiar cobrança (WhatsApp)'}
            </GhostButton>
          )}
        </div>
        {summary.pending.length === 0 ? (
          <Muted>Ninguém devendo. 🎉</Muted>
        ) : (
          <TableScroll>
            <Table>
              <thead>
                <tr>
                  <th>Jogador</th>
                  <th>Em aberto</th>
                  <th className="num">Valor</th>
                </tr>
              </thead>
              <tbody>
                {summary.pending.map((p) => (
                  <tr key={p.player.id}>
                    <td>{p.player.name}</td>
                    <td>{[...p.months.map(monthLabel), ...p.events].join(', ')}</td>
                    <td className="num">{formatMoney(p.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableScroll>
        )}
      </Section>
    </>
  );
}
