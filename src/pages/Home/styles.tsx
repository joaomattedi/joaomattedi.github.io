import styled from 'styled-components';
import { Link } from 'react-router-dom';

const ACCENT = '#1f6f4a';
const MUTED = '#5c5c59';
const LINE = '#dededb';

export const Page = styled.div`
  font-family: 'Schibsted Grotesk Variable', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  max-width: 1040px;
  margin: 0 auto;
  padding: 0 1.5rem;
  line-height: 1.55;

  a {
    color: inherit;
    text-underline-offset: 0.2em;
  }

  a:focus-visible {
    outline: 2px solid ${ACCENT};
    outline-offset: 4px;
    border-radius: 2px;
  }

  section {
    scroll-margin-top: 1.5rem;
  }
`;

export const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.5rem 0;
`;

export const Brand = styled.span`
  font-weight: 700;

  @media (max-width: 480px) {
    display: none;
  }
`;

export const Nav = styled.nav`
  display: flex;
  gap: 1.5rem;
  font-size: 0.95rem;

  a {
    text-decoration: none;
    padding: 0.4rem 0;
  }

  a:hover {
    text-decoration: underline;
  }
`;

export const Hero = styled.section`
  display: grid;
  grid-template-columns: 1fr 260px;
  gap: 3rem;
  align-items: center;
  padding: 4.5rem 0 5.5rem;

  @media (max-width: 720px) {
    grid-template-columns: 1fr;
    gap: 2rem;
    padding: 2rem 0 4rem;
  }
`;

export const Name = styled.h1`
  font-size: clamp(2.75rem, 8vw, 5rem);
  font-weight: 750;
  letter-spacing: -0.035em;
  line-height: 1;
`;

export const Intro = styled.p`
  font-size: 1.25rem;
  line-height: 1.5;
  color: ${MUTED};
  max-width: 36ch;
  margin: 1.5rem 0 2rem;
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
`;

export const Button = styled.a<{ $primary?: boolean }>`
  && {
    color: ${({ $primary }) => ($primary ? '#fff' : '#111')};
    text-decoration: none;
  }
  font-weight: 600;
  padding: 0.7rem 1.2rem;
  border-radius: 8px;
  border: 1px solid ${({ $primary }) => ($primary ? ACCENT : '#c4c4c0')};
  background: ${({ $primary }) => ($primary ? ACCENT : 'transparent')};

  &:hover {
    border-color: #111;
    background: ${({ $primary }) => ($primary ? '#111' : 'transparent')};
  }
`;

export const Photo = styled.img`
  width: 100%;
  height: auto;
  border-radius: 16px;
  display: block;

  @media (max-width: 720px) {
    width: 132px;
    order: -1;
  }
`;

export const SectionTitle = styled.h2`
  font-size: 1.75rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.2;
  margin-bottom: 1.5rem;
`;

export const Featured = styled.article`
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: #fff;
  border: 1px solid ${LINE};
  border-radius: 16px;
  overflow: hidden;

  @media (max-width: 820px) {
    grid-template-columns: 1fr;
  }
`;

export const FeaturedText = styled.div`
  align-self: center;
  padding: 2rem;

  h3 {
    font-size: 1.5rem;
    line-height: 1.25;
    letter-spacing: -0.015em;
    margin-bottom: 0.85rem;
  }

  @media (max-width: 480px) {
    padding: 1.5rem;
  }
`;

export const Demo = styled.div`
  min-width: 0;
  background: #14231b;
  color: #e6efe9;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1.25rem;

  @media (max-width: 480px) {
    padding: 1.5rem;
  }
`;

export const DemoLabel = styled.p`
  font-size: 0.85rem;
  color: #a5bdb0;
  margin-bottom: 0.4rem;
`;

export const Message = styled.p`
  background: #2a7a55;
  color: #fff;
  padding: 0.75rem 1rem;
  border-radius: 14px 14px 14px 4px;
  max-width: 34ch;
`;

export const Code = styled.pre`
  font-family: ui-monospace, 'Cascadia Mono', Consolas, Menlo, monospace;
  font-size: 0.8rem;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

export const Tech = styled.p`
  font-size: 0.9rem;
  color: ${MUTED};
  margin-top: 0.6rem;
`;

export const Links = styled.p`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.25rem;
  font-weight: 600;

  a {
    color: ${ACCENT};
  }

  a:hover {
    color: #111;
  }
`;

export const List = styled.ul`
  list-style: none;
  margin-top: 1.5rem;
`;

export const Row = styled.li`
  display: grid;
  grid-template-columns: 4rem 1fr 11rem;
  gap: 1.5rem;
  padding: 1.6rem 0;

  & + & {
    border-top: 1px solid ${LINE};
  }

  h3 {
    font-size: 1.15rem;
    line-height: 1.35;
    margin-bottom: 0.3rem;
  }

  ${Links} {
    justify-content: flex-end;
    align-content: flex-start;
  }

  @media (max-width: 720px) {
    grid-template-columns: 1fr;
    gap: 0.5rem;

    ${Links} {
      justify-content: flex-start;
    }
  }
`;

export const Year = styled.span`
  color: ${MUTED};
  font-variant-numeric: tabular-nums;
`;

export const Body = styled.p`
  max-width: 60ch;
`;

export const Contact = styled.section`
  border-top: 1px solid ${LINE};
  margin-top: 3.5rem;
  padding: 3.5rem 0;

  ${Body} {
    margin-bottom: 1.5rem;
  }
`;

export const Footer = styled.footer`
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem 1.5rem;
  border-top: 1px solid ${LINE};
  padding: 1.5rem 0 2.5rem;
  font-size: 0.9rem;
  color: ${MUTED};
`;

export const PrivateLink = styled(Link)``;
