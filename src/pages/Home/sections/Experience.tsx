import React from 'react';
import styled from 'styled-components';
import type { Content } from '../content';
import {
  Lead, Section, SectionTitle, Tags,
} from '../ui';

const Numbers = styled.dl`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1px;
  margin-top: 2rem;
  background: var(--line);
  border: 1px solid var(--line);
  border-radius: 16px;
  overflow: hidden;

  div {
    display: flex;
    flex-direction: column-reverse;
    justify-content: flex-end;
    gap: 0.4rem;
    padding: 1.5rem;
    background: var(--surface);
  }

  dt {
    font-size: 0.9rem;
    color: var(--muted);
  }

  dd {
    font-size: clamp(1.75rem, 3.5vw, 2.5rem);
    font-weight: 780;
    letter-spacing: -0.03em;
    line-height: 1.1;
    color: var(--accent);
    font-variant-numeric: tabular-nums;
  }

  @media (max-width: 860px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 420px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const Timeline = styled.ol`
  list-style: none;
  margin-top: 2rem;
`;

const Entry = styled.li`
  display: grid;
  grid-template-columns: 13rem minmax(0, 1fr);
  gap: 1.5rem;
  padding: 2rem 0;

  & + & {
    border-top: 1px solid var(--line);
  }

  > p {
    color: var(--muted);
    font-size: 0.95rem;
    font-variant-numeric: tabular-nums;
  }

  h3 {
    font-size: 1.3rem;
    line-height: 1.3;
    letter-spacing: -0.015em;
  }

  h3 span {
    display: block;
    font-size: 1rem;
    font-weight: 600;
    color: var(--accent);
  }

  div > p {
    margin-top: 0.75rem;
    max-width: 68ch;
  }

  div > ul:not([aria-label]) {
    margin: 0.75rem 0 1rem 1.1rem;
    max-width: 68ch;
    color: var(--muted);
  }

  @media (max-width: 720px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.5rem;
    padding: 1.75rem 0;
  }
`;

export function Impact({ t }: { t: Content }) {
  return (
    <Section aria-labelledby="numeros">
      <SectionTitle id="numeros">{t.impact.title}</SectionTitle>
      <Lead>{t.impact.context}</Lead>
      <Numbers>
        {t.impact.items.map((item) => (
          <div key={item.label}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </Numbers>
    </Section>
  );
}

export default function Experience({ t }: { t: Content }) {
  return (
    <Section id="experiencia" aria-labelledby="experiencia-titulo">
      <SectionTitle id="experiencia-titulo">{t.experience.title}</SectionTitle>
      <Timeline>
        {t.experience.jobs.map((job) => (
          <Entry key={job.company}>
            <p>{job.period}</p>
            <div>
              <h3>
                {job.role}
                <span>{job.company}</span>
              </h3>
              <p>{job.summary}</p>
              <ul>
                {job.points.map((point) => <li key={point}>{point}</li>)}
              </ul>
              <Tags items={job.tech} label="Stack" />
            </div>
          </Entry>
        ))}
      </Timeline>
      <Lead>{t.experience.earlier}</Lead>
    </Section>
  );
}
