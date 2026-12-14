import styled from 'styled-components';
import { DueStatus } from './types';

export {
  PageWrapper,
  PageTitle,
  Section,
  SectionTitle,
  SeedButton as GhostButton,
  CardsRow,
  SummaryCard,
  CardLabel,
  CardValue,
  CardSubLabel,
  Input,
  Select,
  Overlay,
  ModalCard,
  ModalHeader,
  ModalTitle,
  ModalCloseButton,
  ModalActions,
  CancelButton,
  SaveButton,
} from '../Finance/components/styles';

export const Header = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
`;

export const HeaderInfo = styled.div`
  display: grid;
  gap: 0.25rem;
`;

export const Muted = styled.p`
  font-size: 0.8rem;
  color: #888;
`;

export const HeaderActions = styled.div`
  display: flex;
  gap: 0.5rem;
  align-items: center;
`;

export const Tabs = styled.div`
  display: flex;
  gap: 0.25rem;
  border-bottom: 1px solid #e5e5e5;
  margin-bottom: 1.5rem;
  overflow-x: auto;
`;

export const Tab = styled.button<{ active: boolean }>`
  background: none;
  border: none;
  border-bottom: 2px solid ${({ active }) => (active ? '#111' : 'transparent')};
  color: ${({ active }) => (active ? '#111' : '#888')};
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: ${({ active }) => (active ? 500 : 400)};
  padding: 0.6rem 0.9rem;
  margin-bottom: -1px;
  white-space: nowrap;

  &:hover {
    color: #111;
  }
`;

export const Panel = styled.div`
  background: #fff;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  padding: 1.25rem;
`;

export const FormGrid = styled.form`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 0.75rem;
  align-items: end;
`;

export const Field = styled.label`
  display: grid;
  gap: 0.3rem;
  font-size: 0.75rem;
  color: #666;
`;

export const ErrorText = styled.p`
  font-size: 0.8rem;
  color: #dc2626;
`;

/* ─── Tables ──────────────────────────────────────────────────── */

export const TableScroll = styled.div`
  overflow-x: auto;
  background: #fff;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
`;

export const Table = styled.table`
  border-collapse: collapse;
  width: 100%;
  font-size: 0.8rem;

  th, td {
    border-bottom: 1px solid #f0f0f0;
    padding: 0.45rem 0.6rem;
    text-align: left;
    white-space: nowrap;
  }

  th {
    background: #fafafa;
    color: #666;
    font-weight: 500;
    position: sticky;
    top: 0;
  }

  tfoot td {
    background: #fafafa;
    font-weight: 600;
  }

  td.num, th.num {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
`;

export const StickyCell = styled.td`
  position: sticky;
  left: 0;
  background: #fff;
  z-index: 1;
  font-weight: 500;
`;

const cellColors: Record<DueStatus | 'pending' | 'late' | 'inactive', { bg: string; fg: string }> = {
  paid: { bg: '#ecfdf3', fg: '#15803d' },
  away: { bg: '#f3f4f6', fg: '#6b7280' },
  medical: { bg: '#eff6ff', fg: '#1d4ed8' },
  exempt: { bg: '#faf5ff', fg: '#7e22ce' },
  pending: { bg: '#fff', fg: '#bbb' },
  late: { bg: '#fef2f2', fg: '#b91c1c' },
  inactive: { bg: '#fafafa', fg: '#ddd' },
};

export type CellVariant = keyof typeof cellColors;

export const DueCell = styled.td<{ variant: CellVariant; clickable: boolean }>`
  background: ${({ variant }) => cellColors[variant].bg};
  color: ${({ variant }) => cellColors[variant].fg};
  cursor: ${({ clickable }) => (clickable ? 'pointer' : 'default')};
  text-align: center !important;
  font-variant-numeric: tabular-nums;
  min-width: 64px;

  &:hover {
    outline: ${({ clickable }) => (clickable ? '1px solid #111' : 'none')};
    outline-offset: -1px;
  }
`;

export const Legend = styled.div`
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  font-size: 0.72rem;
  color: #666;
  margin-bottom: 0.75rem;
`;

export const LegendDot = styled.span<{ variant: CellVariant }>`
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 2px;
  margin-right: 0.3rem;
  vertical-align: -1px;
  background: ${({ variant }) => cellColors[variant].bg};
  border: 1px solid ${({ variant }) => cellColors[variant].fg};
`;

export const StatusChoices = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(90px, 1fr));
  gap: 0.4rem;
`;

export const ChoiceButton = styled.button<{ active: boolean }>`
  border: 1px solid ${({ active }) => (active ? '#111' : '#e5e5e5')};
  background: ${({ active }) => (active ? '#111' : '#fff')};
  color: ${({ active }) => (active ? '#fff' : '#555')};
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
  padding: 0.45rem;
`;

export const LinkButton = styled.button<{ danger?: boolean }>`
  background: none;
  border: none;
  color: ${({ danger }) => (danger ? '#dc2626' : '#2563eb')};
  cursor: pointer;
  font-size: 0.78rem;
  padding: 0;

  &:disabled {
    color: #ccc;
    cursor: not-allowed;
  }
`;

export const RowActions = styled.div`
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
`;
