import React from 'react';
import '@fontsource-variable/schibsted-grotesk';
import { FEATURED, PROFILE, PROJECTS } from './projects';
import {
  Actions, Body, Brand, Button, Code, Contact, Demo, DemoLabel, Featured, FeaturedText, Footer,
  Header, Hero, Intro, Links, List, Message, Name, Nav, Page, Photo, PrivateLink, Row,
  SectionTitle, Tech, Year,
} from './styles';

export default function Home() {
  return (
    <Page>
      <Header>
        <Brand>João Mattedi</Brand>
        <Nav aria-label="Principal">
          <a href="#projetos">Projetos</a>
          <a href="#contato">Contato</a>
          <PrivateLink to="/entrar">Entrar</PrivateLink>
        </Nav>
      </Header>

      <main>
        <Hero>
          <div>
            <Name>João Mattedi</Name>
            <Intro>
              Desenvolvedor full-stack. Crio aplicações web, APIs e aplicativos de celular, do banco de dados à tela.
            </Intro>
            <Actions>
              <Button $primary href="#projetos">Ver projetos</Button>
              <Button href={PROFILE.linkedin}>LinkedIn</Button>
            </Actions>
          </div>
          <Photo src="/joao.jpg" width={460} height={460} alt="João Mattedi sorrindo e fazendo joinha" />
        </Hero>

        <section id="projetos">
          <SectionTitle>Projetos</SectionTitle>

          <Featured>
            <FeaturedText>
              <h3>{FEATURED.title}</h3>
              <Body>{FEATURED.description}</Body>
              <Tech>{FEATURED.tech}</Tech>
              <Links style={{ marginTop: '1.5rem' }}>
                <a href={FEATURED.href}>Ver o código</a>
              </Links>
            </FeaturedText>
            <Demo>
              <div>
                <DemoLabel>O cliente escreve</DemoLabel>
                <Message>{FEATURED.message}</Message>
              </div>
              <div>
                <DemoLabel>O sistema recebe</DemoLabel>
                <Code>{FEATURED.result}</Code>
              </div>
            </Demo>
          </Featured>

          <List>
            {PROJECTS.map((project) => (
              <Row key={project.title}>
                <Year>{project.year}</Year>
                <div>
                  <h3>{project.title}</h3>
                  <Body>{project.description}</Body>
                  <Tech>{project.tech}</Tech>
                </div>
                <Links>
                  {project.links.map((link) => (
                    <a key={link.href} href={link.href} aria-label={`${link.label}: ${project.title} no GitHub`}>
                      {link.label}
                    </a>
                  ))}
                </Links>
              </Row>
            ))}
          </List>
        </section>

        <Contact id="contato">
          <SectionTitle>Contato</SectionTitle>
          <Body>O melhor caminho é me chamar no LinkedIn. Os outros projetos estão no GitHub.</Body>
          <Actions>
            <Button $primary href={PROFILE.linkedin}>Falar no LinkedIn</Button>
            <Button href={PROFILE.github}>Ver o GitHub</Button>
          </Actions>
        </Contact>
      </main>

      <Footer>
        <span>João Mattedi</span>
        <PrivateLink to="/entrar">Área privada</PrivateLink>
      </Footer>
    </Page>
  );
}
