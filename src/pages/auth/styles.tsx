import styled from 'styled-components';

export const Screen = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background: #f7f7f6;
`;

export const Card = styled.div`
  width: 100%;
  max-width: 360px;
  background: #fff;
  border: 1px solid #e5e5e5;
  border-radius: 12px;
  padding: 2.25rem 2rem 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04), 0 8px 24px rgba(0, 0, 0, 0.04);
`;

export const Badge = styled.div<{ tone?: 'neutral' | 'danger' }>`
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.75rem;
  font-size: 1.1rem;
  font-weight: 600;
  background: ${({ tone }) => (tone === 'danger' ? '#fef2f2' : '#111')};
  color: ${({ tone }) => (tone === 'danger' ? '#dc2626' : '#fff')};
`;

export const Title = styled.h1`
  font-size: 1.15rem;
  font-weight: 600;
  color: #111;
`;

export const Subtitle = styled.p`
  font-size: 0.875rem;
  color: #777;
  line-height: 1.5;
  margin-bottom: 1.25rem;
`;

export const Email = styled.span`
  display: inline-block;
  font-size: 0.8rem;
  color: #111;
  background: #f5f5f5;
  border-radius: 999px;
  padding: 0.3rem 0.75rem;
  margin-bottom: 1.25rem;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const PrimaryButton = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  background: #fff;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  color: #111;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  padding: 0.7rem 1rem;
  transition: box-shadow 0.15s, border-color 0.15s;

  &:hover:not(:disabled) {
    border-color: #ccc;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  }

  &:disabled {
    opacity: 0.6;
    cursor: default;
  }
`;

export const ErrorText = styled.p`
  font-size: 0.8rem;
  color: #dc2626;
  margin-top: 0.75rem;
`;

export const Footnote = styled.p`
  font-size: 0.75rem;
  color: #767676;
  margin-top: 1rem;

  & + & {
    margin-top: 0.25rem;
  }

  a {
    color: #111;
  }
`;
