import React from 'react';
import styled, { keyframes } from 'styled-components';
import { Content, PROFILE } from '../content';
import { Actions, Button } from '../ui';

const Wrapper = styled.section`
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  gap: 4rem;
  align-items: center;
  padding: 5rem 0;

  @media (max-width: 860px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 2.75rem;
    padding: 2.5rem 0 3.25rem;
  }
`;

const Identity = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.75rem;

  img {
    width: 96px;
    height: 96px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid var(--accent);
  }

  p {
    font-size: 0.9rem;
    color: var(--muted);
  }

  strong {
    display: block;
    font-size: 1.05rem;
    color: var(--text);
  }
`;

const Title = styled.h1`
  font-size: clamp(2.5rem, 7vw, 4.5rem);
  font-weight: 780;
  letter-spacing: -0.04em;
  line-height: 1.02;

  span {
    white-space: nowrap;
  }
`;

const Pitch = styled.p`
  font-size: clamp(1.1rem, 2vw, 1.3rem);
  color: var(--muted);
  max-width: 44ch;
  margin: 1.5rem 0 2rem;
`;

const pulse = keyframes`
  0% { top: 0; opacity: 0; }
  10%, 90% { opacity: 1; }
  100% { top: 100%; opacity: 0; }
`;

const Flow = styled.figure`
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 20px;
  padding: 1.5rem;

  figcaption {
    font-size: 0.9rem;
    color: var(--muted);
    margin-bottom: 1.25rem;
  }

  ol {
    position: relative;
    list-style: none;
    display: grid;
    gap: 0.75rem;
    padding-left: 1.75rem;
  }

  /* The line a request travels down, from the interface to the data. */
  ol::before {
    content: '';
    position: absolute;
    left: 0.4rem;
    top: 0;
    bottom: 0;
    width: 2px;
    background: var(--line);
  }

  li {
    position: relative;
    border: 1px solid var(--line);
    border-radius: 10px;
    padding: 0.6rem 0.85rem;
  }

  li::before {
    content: '';
    position: absolute;
    left: -1.6rem;
    top: calc(50% - 5px);
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--accent);
  }

  li span {
    display: block;
    font-size: 0.75rem;
    color: var(--muted);
  }

  li strong {
    font-size: 0.95rem;
    font-weight: 650;
  }
`;

const Track = styled.div`
  position: relative;

  i {
    position: absolute;
    left: calc(0.4rem - 2px);
    width: 6px;
    height: 22px;
    margin-top: -11px;
    border-radius: 3px;
    background: var(--accent);
    animation: ${pulse} 3.2s linear infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    i {
      display: none;
    }
  }
`;

export default function Hero({ t }: { t: Content }) {
  return (
    <Wrapper aria-labelledby="titulo">
      <div>
        <Identity>
          <img src="/avatar.webp" width={96} height={96} alt={t.hero.photoAlt} />
          <p>
            <strong>{PROFILE.name}</strong>
            {t.hero.availability}
          </p>
        </Identity>
        <Title id="titulo">
          {/* Keeps "full-stack" from breaking at the hyphen. */}
          {t.hero.role.split(' ').map((word) => (
            <React.Fragment key={word}>
              <span>{word}</span>
              {' '}
            </React.Fragment>
          ))}
        </Title>
        <Pitch>{t.hero.pitch}</Pitch>
        <Actions>
          <Button $primary href="#projetos">{t.hero.primary}</Button>
          <Button href="#contato">{t.hero.secondary}</Button>
        </Actions>
      </div>

      <Flow>
        <figcaption>{t.flow.title}</figcaption>
        <Track>
          <i aria-hidden="true" />
          <ol>
            {t.flow.steps.map((step) => (
              <li key={step.layer}>
                <span>{step.layer}</span>
                <strong>{step.tech}</strong>
              </li>
            ))}
          </ol>
        </Track>
      </Flow>
    </Wrapper>
  );
}
