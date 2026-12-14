import React, { useMemo, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useVolleyball } from './hooks/useVolleyball';
import { computeSummary } from './utils';
import Summary from './components/Summary';
import PaymentGrid from './components/PaymentGrid';
import Events from './components/Events';
import Ledger from './components/Ledger';
import ImportData from './components/ImportData';
import Players from './components/Players';
import Settings from './components/Settings';
import NewSeasonForm from './components/NewSeasonForm';
import {
  PageWrapper, PageTitle, Header, HeaderInfo, HeaderActions, Muted, Tabs, Tab,
  Select, GhostButton, Panel, Section, SectionTitle, ErrorText,
} from './styles';

const TABS = [
  { id: 'summary', label: 'Resumo' },
  { id: 'grid', label: 'Mensalidades' },
  { id: 'events', label: 'Eventos' },
  { id: 'expenses', label: 'Saídas' },
  { id: 'incomes', label: 'Outras entradas' },
  { id: 'players', label: 'Jogadores' },
  { id: 'settings', label: 'Configurações' },
] as const;

type TabId = typeof TABS[number]['id'];

export default function Volleyball({ isOwner = false }: { isOwner?: boolean }) {
  const [tab, setTab] = useState<TabId>('summary');
  const { user, logOut } = useAuth();
  const vb = useVolleyball();
  const {
    season, settings, players, dues, events, expenses, incomes,
  } = vb;

  const summary = useMemo(
    () => season && computeSummary(season, players, dues, events, expenses, incomes),
    [season, players, dues, events, expenses, incomes],
  );

  if (vb.error) {
    return (
      <PageWrapper>
        <PageTitle>Vôlei</PageTitle>
        <ErrorText>{vb.error}</ErrorText>
      </PageWrapper>
    );
  }

  if (vb.loading) return <PageWrapper><PageTitle>Carregando...</PageTitle></PageWrapper>;

  const header = (
    <Header>
      <HeaderInfo>
        <PageTitle style={{ margin: 0 }}>{settings?.name || 'Vôlei'}</PageTitle>
        <Muted>
          {[settings?.schedule, settings?.pixKey && `Pix: ${settings.pixKey}`].filter(Boolean).join(' · ')}
        </Muted>
      </HeaderInfo>
      <HeaderActions>
        {vb.seasons.length > 1 && season && (
          <Select value={season.id} onChange={(e) => vb.selectSeason(e.target.value)} style={{ width: 'auto' }}>
            {vb.seasons.map((s) => (
              <option key={s.id} value={s.id}>
                Temporada
                {' '}
                {s.id}
              </option>
            ))}
          </Select>
        )}
        {!isOwner && (
          <GhostButton type="button" onClick={logOut} title={user?.email ?? ''}>Sair</GhostButton>
        )}
      </HeaderActions>
    </Header>
  );

  if (!season || !summary) {
    const year = new Date().getFullYear();
    return (
      <PageWrapper>
        {header}
        <Section>
          <SectionTitle>Criar primeira temporada</SectionTitle>
          <Panel>
            <NewSeasonForm
              existingIds={[]}
              defaultYear={year}
              defaultFee={50}
              defaultOpeningBalance={0}
              roster={{}}
              onCreate={vb.createSeason}
            />
          </Panel>
        </Section>
        {isOwner && <ImportData onImport={vb.importData} />}
      </PageWrapper>
    );
  }

  const hasDuesInSeason = (playerId: string) => dues.some((d) => d.playerId === playerId)
    || events.some((e) => e.shares[playerId]);
  const isInAnySeason = (playerId: string) => vb.seasons.some((s) => s.roster?.[playerId]);

  return (
    <PageWrapper style={{ maxWidth: tab === 'grid' ? 1400 : undefined }}>
      {header}
      <Tabs>
        {TABS.map((t) => (
          <Tab key={t.id} type="button" active={tab === t.id} onClick={() => setTab(t.id)}>
            {t.label}
          </Tab>
        ))}
      </Tabs>

      {tab === 'summary' && <Summary season={season} settings={settings} summary={summary} />}
      {tab === 'grid' && (
        <PaymentGrid
          season={season}
          players={players}
          dues={dues}
          events={events}
          summary={summary}
          onSetDue={vb.setDue}
        />
      )}
      {tab === 'events' && (
        <Events season={season} players={players} events={events} onSave={vb.saveEvent} onDelete={vb.deleteEvent} />
      )}
      {tab === 'expenses' && (
        <Ledger
          kind="expense"
          season={season}
          expenses={expenses}
          onSave={(e) => vb.saveEntry('expenses', e)}
          onDelete={(id) => vb.deleteEntry('expenses', id)}
        />
      )}
      {tab === 'incomes' && (
        <Ledger
          kind="income"
          season={season}
          expenses={incomes}
          onSave={(e) => vb.saveEntry('incomes', e)}
          onDelete={(id) => vb.deleteEntry('incomes', id)}
        />
      )}
      {tab === 'players' && (
        <Players
          season={season}
          players={players}
          hasDuesInSeason={hasDuesInSeason}
          isInAnySeason={isInAnySeason}
          onAdd={vb.addPlayer}
          onUpdate={vb.updatePlayer}
          onSetRoster={vb.setRosterEntry}
          onDelete={vb.deletePlayer}
        />
      )}
      {tab === 'settings' && (
        <Settings
          key={season.id}
          isOwner={isOwner}
          settings={settings}
          season={season}
          seasons={vb.seasons}
          cash={summary.cash}
          onSaveSettings={vb.saveSettings}
          onUpdateSeason={vb.updateSeason}
          onCreateSeason={vb.createSeason}
          onImport={vb.importData}
        />
      )}
    </PageWrapper>
  );
}
