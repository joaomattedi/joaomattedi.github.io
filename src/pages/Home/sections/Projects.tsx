import React from 'react';
import styled from 'styled-components';
import {
  Content, ORDER_API, PROFILE, TURBOZONE_LINKS,
} from '../content';
import {
  Actions, Button, Lead, Section, SectionTitle, Tags, TextLink,
} from '../ui';

const Card = styled.article`
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 20px;
`;

const Flagship = styled(Card)`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  margin-top: 2rem;
  overflow: hidden;

  @media (max-width: 900px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const FlagshipText = styled.div`
  padding: 2.25rem;

  h3 {
    font-size: 2rem;
    letter-spacing: -0.025em;
    line-height: 1.15;
  }

  > p {
    margin-top: 0.85rem;
  }

  > p:first-child {
    margin: 0 0 0.5rem;
    font-size: 0.9rem;
    font-weight: 650;
    color: var(--accent);
  }

  > ul:not([aria-label]) {
    margin: 1rem 0 1.25rem 1.1rem;
    color: var(--muted);
  }

  > div {
    margin-top: 1.5rem;
  }

  @media (max-width: 480px) {
    padding: 1.5rem;
  }
`;

// The app's own dark green-on-black.
const Phones = styled.ul`
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 2rem 1.25rem;
  background: radial-gradient(circle at 50% 40%, #17301c, #090b09 70%);

  li {
    flex: 1;
    max-width: 180px;
  }

  li:nth-child(2) {
    transform: translateY(-1rem);
  }

  img {
    display: block;
    width: 100%;
    height: auto;
    border-radius: 16px;
    border: 1px solid #2b3a2d;
    box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45);
  }
`;

const Grid = styled.ul`
  list-style: none;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 1rem;
  margin-top: 1rem;

  li {
    grid-column: span 2;
    display: flex;
  }

  /* Five cards: two on the first row, three on the second. */
  li:nth-child(-n + 2) {
    grid-column: span 3;
  }

  @media (max-width: 900px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));

    li, li:nth-child(-n + 2) {
      grid-column: span 1;
    }
  }

  @media (max-width: 620px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const Small = styled(Card)`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.75rem;
  width: 100%;
  padding: 1.5rem;

  h3 {
    font-size: 1.2rem;
    line-height: 1.3;
    letter-spacing: -0.01em;
  }

  h3 + p {
    flex: 1;
    color: var(--muted);
    font-size: 0.95rem;
  }

  > p:first-child {
    font-size: 0.8rem;
    color: var(--muted);
  }

  > div {
    display: flex;
    flex-wrap: wrap;
    gap: 0 1.25rem;
    margin-bottom: -0.75rem;
  }
`;

const Demo = styled(Card)`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  margin-top: 1rem;
  overflow: hidden;

  > div:first-child {
    align-self: center;
    padding: 2rem;
  }

  h3 {
    font-size: 1.4rem;
    line-height: 1.25;
    letter-spacing: -0.015em;
  }

  h3 + p {
    margin: 0.75rem 0 1rem;
    color: var(--muted);
  }

  @media (max-width: 820px) {
    grid-template-columns: minmax(0, 1fr);
  }

  @media (max-width: 480px) {
    > div:first-child {
      padding: 1.5rem;
    }
  }
`;

const Terminal = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1.25rem;
  padding: 2rem;
  background: #14231b;
  color: #e6efe9;

  p {
    font-size: 0.85rem;
    color: #a5bdb0;
    margin-bottom: 0.4rem;
  }

  blockquote {
    background: #2a7a55;
    color: #fff;
    padding: 0.75rem 1rem;
    border-radius: 14px 14px 14px 4px;
    max-width: 36ch;
  }

  pre {
    font-family: ui-monospace, 'Cascadia Mono', Consolas, Menlo, monospace;
    font-size: 0.8rem;
    line-height: 1.6;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  @media (max-width: 480px) {
    padding: 1.5rem;
  }
`;

const More = styled.p`
  margin-top: 1.25rem;
`;

export default function Projects({ t }: { t: Content }) {
  const {
    turbozone, list, api,
  } = t.projects;

  return (
    <Section id="projetos" aria-labelledby="projetos-titulo">
      <SectionTitle id="projetos-titulo">{t.projects.title}</SectionTitle>
      <Lead>{t.projects.intro}</Lead>

      <Flagship>
        <FlagshipText>
          <p>{turbozone.kicker}</p>
          <h3>TurboZone</h3>
          <p>{turbozone.description}</p>
          <ul>
            {turbozone.highlights.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <Tags items={turbozone.tech} label="Stack" />
          <Actions>
            <Button $primary href={TURBOZONE_LINKS.playStore}>Google Play</Button>
            <Button href={TURBOZONE_LINKS.site}>{turbozone.site}</Button>
          </Actions>
        </FlagshipText>
        <Phones>
          {turbozone.screens.map((screen) => (
            <li key={screen.src}>
              <img src={screen.src} alt={screen.alt} width={540} height={1169} loading="lazy" />
            </li>
          ))}
        </Phones>
      </Flagship>

      <Grid>
        {list.map((project) => (
          <li key={project.title}>
            <Small>
              <p>{project.status}</p>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <Tags items={project.tech} label="Stack" />
              {project.links.length > 0 && (
                <div>
                  {project.links.map((link) => (
                    <TextLink key={link.href} href={link.href} aria-label={`${link.label}: ${project.title}`}>
                      {link.label}
                    </TextLink>
                  ))}
                </div>
              )}
            </Small>
          </li>
        ))}
      </Grid>

      <Demo>
        <div>
          <h3>{api.title}</h3>
          <p>{api.description}</p>
          <Tags items={api.tech} label="Stack" />
          <TextLink href={ORDER_API}>{api.code}</TextLink>
        </div>
        <Terminal>
          <div>
            <p>{api.writes}</p>
            <blockquote lang="pt-BR">{api.message}</blockquote>
          </div>
          <div>
            <p>{api.receives}</p>
            <pre>{api.result}</pre>
          </div>
        </Terminal>
      </Demo>

      <More>
        <TextLink href={PROFILE.github}>{t.projects.more}</TextLink>
      </More>
    </Section>
  );
}
