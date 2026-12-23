/* Building blocks shared by the sections of the public page. */
import React from 'react';
import styled, { css } from 'styled-components';

export const Container = styled.div`
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 1.5rem;

  @media (max-width: 480px) {
    padding: 0 1.125rem;
  }
`;

export const Section = styled.section`
  padding: 4.5rem 0;
  border-top: 1px solid var(--line);
  scroll-margin-top: 4.25rem;

  @media (max-width: 720px) {
    padding: 3.25rem 0;
  }
`;

export const SectionTitle = styled.h2`
  font-size: clamp(1.75rem, 4vw, 2.25rem);
  font-weight: 750;
  letter-spacing: -0.025em;
  line-height: 1.15;
`;

export const Lead = styled.p`
  color: var(--muted);
  margin-top: 0.5rem;
  max-width: 60ch;
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
`;

export const Button = styled.a<{ $primary?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.75rem;
  padding: 0 1.25rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  font-weight: 650;
  text-decoration: none;
  transition: border-color 0.15s, transform 0.15s;

  ${({ $primary }) => $primary && css`
    && {
      color: var(--on-accent);
    }
    background: var(--accent);
    border-color: var(--accent);
  `}

  &:hover {
    border-color: var(--text);
    transform: translateY(-1px);
  }
`;

export const TextLink = styled.a`
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  font-weight: 650;

  && {
    color: var(--accent);
  }
`;

const Chips = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  list-style: none;

  li {
    font-size: 0.8rem;
    line-height: 1.2;
    padding: 0.35rem 0.6rem;
    border-radius: 6px;
    background: var(--accent-soft);
    color: var(--text);
  }
`;

// eslint-disable-next-line react/require-default-props
export function Tags({ items, label = 'Stack' }: { items: string[]; label?: string }) {
  if (items.length === 0) return null;
  return (
    <Chips aria-label={label}>
      {items.map((item) => <li key={item}>{item}</li>)}
    </Chips>
  );
}
