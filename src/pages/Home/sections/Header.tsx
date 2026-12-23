import React, { useState } from 'react';
import styled from 'styled-components';
import { Content, Lang, PROFILE } from '../content';
import { Container } from '../ui';

const Bar = styled.header`
  position: sticky;
  top: 0;
  z-index: 10;
  background: color-mix(in srgb, var(--bg) 88%, transparent);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--line);

  > div {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 4rem;
  }
`;

const Brand = styled.a`
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  font-weight: 750;
  text-decoration: none;
  margin-right: auto;
`;

const Nav = styled.nav<{ $open: boolean }>`
  display: flex;
  gap: 1.5rem;
  margin-right: 0.75rem;

  a {
    text-decoration: none;
    font-size: 0.95rem;
    color: var(--muted);
  }

  a:hover {
    color: var(--text);
  }

  @media (max-width: 720px) {
    display: ${({ $open }) => ($open ? 'flex' : 'none')};
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    flex-direction: column;
    gap: 0;
    margin: 0;
    padding: 0.5rem 1.125rem 1rem;
    background: var(--bg);
    border-bottom: 1px solid var(--line);

    a {
      padding: 0.85rem 0;
      font-size: 1.05rem;
      color: var(--text);
    }
  }
`;

const Control = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.75rem;
  height: 2.75rem;
  padding: 0 0.6rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: transparent;
  color: var(--text);
  font-weight: 650;
  font-size: 0.85rem;
  cursor: pointer;

  &:hover {
    border-color: var(--text);
  }
`;

const MenuButton = styled(Control)`
  display: none;

  @media (max-width: 720px) {
    display: inline-flex;
    padding: 0 0.9rem;
  }
`;

interface Props {
  t: Content;
  lang: Lang;
  onLang: () => void;
}

export default function Header({
  t, lang, onLang,
}: Props) {
  const [open, setOpen] = useState(false);
  const links = [
    ['#experiencia', t.nav.experience],
    ['#projetos', t.nav.projects],
    ['#sobre', t.nav.about],
    ['#contato', t.nav.contact],
  ];

  return (
    <Bar onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}>
      <Container>
        <Brand href="#conteudo">{PROFILE.name}</Brand>
        <Nav id="menu" $open={open} aria-label={t.menu}>
          {links.map(([href, label]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
          ))}
        </Nav>
        <Control type="button" onClick={onLang} aria-label={t.langSwitch}>
          {lang === 'pt' ? 'EN' : 'PT'}
        </Control>
        <MenuButton type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {t.menu}
        </MenuButton>
      </Container>
    </Bar>
  );
}
