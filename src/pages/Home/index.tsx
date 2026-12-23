import React, { useEffect } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import '@fontsource-variable/schibsted-grotesk';
import { CONTENT, SOURCE } from './content';
import usePreferences from './usePreferences';
import HomeTheme from './theme';
import { Container } from './ui';
import Header from './sections/Header';
import Hero from './sections/Hero';
import Experience, { Impact } from './sections/Experience';
import Projects from './sections/Projects';
import About, { Contact } from './sections/About';

const Page = styled.div`
  font-family: 'Schibsted Grotesk Variable', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  line-height: 1.6;

  a {
    color: inherit;
    text-underline-offset: 0.2em;
  }

  a:focus-visible, button:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }
`;

const SkipLink = styled.a`
  position: absolute;
  left: 1rem;
  top: -5rem;
  z-index: 20;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  background: var(--surface);
  border: 1px solid var(--line);

  &:focus {
    top: 0.75rem;
  }
`;

const Footer = styled.footer`
  border-top: 1px solid var(--line);
  font-size: 0.9rem;
  color: var(--muted);

  > div {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem 1.5rem;
    padding-top: 1.5rem;
    padding-bottom: 2.5rem;
  }

  a {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
    margin-right: 1.25rem;
  }
`;

export default function Home() {
  const { lang, toggleLang } = usePreferences();
  const t = CONTENT[lang];

  useEffect(() => {
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description);
  }, [t]);

  // The sections don't exist yet when the browser first looks for the #hash.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <Page>
      <HomeTheme />
      <SkipLink href="#conteudo">{t.skip}</SkipLink>
      <Header t={t} lang={lang} onLang={toggleLang} />

      <Container as="main" id="conteudo">
        <Hero t={t} />
        <Impact t={t} />
        <Experience t={t} />
        <Projects t={t} />
        <About t={t} />
        <Contact t={t} />
      </Container>

      <Footer>
        <Container>
          <span>João Mattedi</span>
          <span>
            <a href={SOURCE}>{t.footer.source}</a>
            <Link to="/entrar">{t.footer.privateArea}</Link>
          </span>
        </Container>
      </Footer>
    </Page>
  );
}
