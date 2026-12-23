import React from 'react';
import styled from 'styled-components';
import { Content, PROFILE } from '../content';
import {
  Actions, Button, Lead, Section, SectionTitle, Tags,
} from '../ui';

const Columns = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 3.5rem;
  margin-top: 1.5rem;

  h3 {
    font-size: 1.15rem;
    margin-bottom: 1rem;
  }

  > div > p {
    max-width: 58ch;
    margin-bottom: 1rem;
  }

  @media (max-width: 860px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 2.5rem;
  }
`;

const Facts = styled.dl`
  margin-top: 1.5rem;

  div {
    display: grid;
    grid-template-columns: 7rem minmax(0, 1fr);
    gap: 1rem;
    padding: 0.75rem 0;
    border-top: 1px solid var(--line);
  }

  dt {
    color: var(--muted);
  }
`;

const Stack = styled.dl`
  div + div {
    margin-top: 1.25rem;
  }

  dt {
    font-size: 0.85rem;
    color: var(--muted);
    margin-bottom: 0.45rem;
  }
`;

const Education = styled.ul`
  list-style: none;
  margin-top: 2.5rem;

  li {
    padding: 0.85rem 0;
    border-top: 1px solid var(--line);
  }

  strong {
    display: block;
    font-weight: 650;
  }

  span {
    font-size: 0.9rem;
    color: var(--muted);
  }
`;

const Closing = styled(Section)`
  h2 + p {
    margin-bottom: 1.75rem;
  }
`;

export default function About({ t }: { t: Content }) {
  return (
    <Section id="sobre" aria-labelledby="sobre-titulo">
      <SectionTitle id="sobre-titulo">{t.about.title}</SectionTitle>
      <Columns>
        <div>
          {t.about.paragraphs.map((text) => <p key={text}>{text}</p>)}
          <Facts>
            {t.about.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </Facts>
          <Education aria-label={t.about.educationTitle}>
            {t.about.education.map((course) => (
              <li key={course.title}>
                <strong>{course.title}</strong>
                <span>{`${course.place} · ${course.period}`}</span>
              </li>
            ))}
          </Education>
        </div>
        <div>
          <h3>{t.about.stackTitle}</h3>
          <Stack>
            {t.about.stack.map((group) => (
              <div key={group.area}>
                <dt>{group.area}</dt>
                <dd><Tags items={group.items} /></dd>
              </div>
            ))}
          </Stack>
        </div>
      </Columns>
    </Section>
  );
}

export function Contact({ t }: { t: Content }) {
  return (
    <Closing id="contato" aria-labelledby="contato-titulo">
      <SectionTitle id="contato-titulo">{t.contact.title}</SectionTitle>
      <Lead>{t.contact.text}</Lead>
      <Actions>
        <Button $primary href={`mailto:${PROFILE.email}`}>{t.contact.email}</Button>
        <Button href={PROFILE.linkedin}>{t.contact.linkedin}</Button>
        <Button href={PROFILE.github}>{t.contact.github}</Button>
      </Actions>
    </Closing>
  );
}
