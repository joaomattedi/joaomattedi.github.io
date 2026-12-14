import styled from 'styled-components';
import { ModalCard, Select, Input } from './styles';
import { TransactionType } from '../types';

export const WideModalCard = styled(ModalCard)`
  max-width: 920px;
  max-height: calc(100vh - 2rem);
  grid-template-rows: auto auto 1fr auto;
  overflow: hidden;
`;

export const DropZone = styled.label<{ dragging: boolean }>`
  display: grid;
  place-items: center;
  gap: 0.35rem;
  border: 1.5px dashed ${({ dragging }) => (dragging ? '#2563eb' : '#d4d4d4')};
  background: ${({ dragging }) => (dragging ? '#eff6ff' : '#fafafa')};
  border-radius: 8px;
  padding: 2.5rem 1rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    border-color: #a3a3a3;
  }

  input {
    display: none;
  }

  strong {
    font-size: 0.9rem;
    font-weight: 500;
    color: #111;
  }

  span {
    font-size: 0.78rem;
    color: #888;
  }
`;

export const ErrorText = styled.p`
  color: #dc2626;
  font-size: 0.8rem;
`;

export const OptionsBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1rem;
  padding: 0.75rem;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 6px;
  font-size: 0.8rem;
  color: #555;
`;

export const OptionGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
`;

export const SmallSelect = styled(Select)`
  width: auto;
  font-size: 0.8rem;
  padding: 0.3rem 2rem 0.3rem 0.5rem;
  background-position: right 0.5rem center;
`;

export const SmallInput = styled(Input)`
  width: auto;
  font-size: 0.8rem;
  padding: 0.3rem 0.5rem;
`;

export const Segmented = styled.div`
  display: inline-flex;
  gap: 2px;
  background: #ececec;
  border-radius: 6px;
  padding: 2px;
`;

export const SegmentButton = styled.button<{ active: boolean }>`
  background: ${({ active }) => (active ? '#fff' : 'transparent')};
  border: none;
  border-radius: 4px;
  color: ${({ active }) => (active ? '#111' : '#777')};
  box-shadow: ${({ active }) => (active ? '0 1px 2px rgba(0,0,0,0.1)' : 'none')};
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: ${({ active }) => (active ? 600 : 400)};
  padding: 0.25rem 0.6rem;
  white-space: nowrap;
`;

export const ReviewScroll = styled.div`
  overflow: auto;
  min-height: 0;
  border: 1px solid #e5e5e5;
  border-radius: 6px;
`;

export const ReviewTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8rem;

  th {
    position: sticky;
    top: 0;
    background: #f9f9f9;
    color: #888;
    font-size: 0.68rem;
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    text-align: left;
    padding: 0.5rem 0.6rem;
    white-space: nowrap;
    z-index: 1;
  }

  td {
    border-top: 1px solid #f0f0f0;
    padding: 0.35rem 0.6rem;
    vertical-align: middle;
  }
`;

export const ReviewRow = styled.tr<{ selected: boolean }>`
  opacity: ${({ selected }) => (selected ? 1 : 0.45)};
  transition: opacity 0.1s;
`;

export const CellInput = styled.input`
  border: 1px solid transparent;
  border-radius: 4px;
  background: transparent;
  color: #111;
  font-size: 0.8rem;
  padding: 0.25rem 0.35rem;
  width: 100%;
  min-width: 180px;
  outline: none;

  &:hover {
    border-color: #e5e5e5;
  }

  &:focus {
    border-color: #2563eb;
    background: #fff;
  }
`;

export const CellDate = styled(CellInput)`
  min-width: 0;
  width: 8.5rem;
  color: #6b7280;

  &::-webkit-calendar-picker-indicator {
    opacity: 0.4;
    cursor: pointer;
  }
`;

export const CellSelect = styled.select`
  border: 1px solid transparent;
  border-radius: 4px;
  background: transparent;
  color: #555;
  font-size: 0.78rem;
  padding: 0.25rem 0.2rem;
  cursor: pointer;
  outline: none;

  &:hover {
    border-color: #e5e5e5;
  }

  &:focus {
    border-color: #2563eb;
  }
`;

export const CellAmount = styled.td<{ kind: TransactionType }>`
  text-align: right;
  white-space: nowrap;
  font-weight: 500;
  color: ${({ kind }) => (kind === 'income' ? '#16a34a' : '#dc2626')};
`;

export const NoteBadge = styled.span<{ tone: 'warn' | 'info' }>`
  display: inline-block;
  margin-top: 2px;
  border-radius: 99px;
  font-size: 0.62rem;
  font-weight: 500;
  padding: 1px 6px;
  white-space: nowrap;
  background: ${({ tone }) => (tone === 'warn' ? '#fef3c7' : '#f1f5f9')};
  color: ${({ tone }) => (tone === 'warn' ? '#92400e' : '#475569')};
`;

export const ReviewFooter = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
`;

export const FooterSummary = styled.p`
  font-size: 0.8rem;
  color: #555;

  b {
    color: #111;
    font-weight: 600;
  }
`;

/* ─── Duplicates ──────────────────────────────────────────────── */

export const DupIntro = styled.p`
  font-size: 0.82rem;
  color: #555;
  line-height: 1.45;
`;

export const DupList = styled.div`
  display: grid;
  gap: 0.75rem;
`;

export const DupGroupCard = styled.div`
  border: 1px solid #e5e5e5;
  border-radius: 6px;
  overflow: hidden;
`;

export const DupGroupHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f9f9f9;
  padding: 0.5rem 0.75rem;
  font-size: 0.85rem;

  strong {
    font-weight: 600;
    color: #111;
  }
`;

export const DupQuickActions = styled.div`
  display: flex;
  gap: 0.75rem;

  button {
    background: none;
    border: none;
    color: #2563eb;
    cursor: pointer;
    font-size: 0.75rem;
    padding: 0;

    &:hover {
      text-decoration: underline;
    }
  }
`;

export const DupItemRow = styled.label<{ kept: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.65rem;
  border-top: 1px solid #f0f0f0;
  padding: 0.55rem 0.75rem;
  cursor: pointer;
  opacity: ${({ kept }) => (kept ? 1 : 0.55)};
  transition: opacity 0.1s;
`;

export const DupItemMain = styled.div`
  flex: 1;
  min-width: 0;
  display: grid;
  gap: 0.15rem;

  span {
    font-size: 0.85rem;
    color: #111;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

export const DupItemMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.72rem;
  color: #888;
`;

export const SourceTag = styled.em<{ source: 'incoming' | 'existing' }>`
  font-style: normal;
  font-size: 0.62rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  border-radius: 99px;
  padding: 1px 6px;
  background: ${({ source }) => (source === 'existing' ? '#f1f5f9' : '#eff6ff')};
  color: ${({ source }) => (source === 'existing' ? '#475569' : '#1d4ed8')};
`;

export const RemoveHint = styled.span`
  font-size: 0.7rem;
  color: #dc2626;
  white-space: nowrap;
`;
