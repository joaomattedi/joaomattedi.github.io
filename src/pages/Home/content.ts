/* All the text of the public page. Edit here: layout components hold no copy. */

export type Lang = 'pt' | 'en';

const GITHUB = 'https://github.com/joaomattedi';

export const PROFILE = {
  name: 'João Mattedi',
  github: GITHUB,
  linkedin: 'https://www.linkedin.com/in/joaomateusmattedi/',
  email: 'joaommattedi@gmail.com',
};

export const TURBOZONE_LINKS = {
  site: 'https://www.turbozone.app.br',
  playStore: 'https://play.google.com/store/apps/details?id=com.turbozone',
};

export interface Link {
  label: string;
  href: string;
}

export interface Job {
  role: string;
  company: string;
  period: string;
  summary: string;
  points: string[];
  tech: string[];
}

export interface Project {
  title: string;
  status: string;
  description: string;
  tech: string[];
  links: Link[];
}

export interface Content {
  meta: { title: string; description: string };
  skip: string;
  nav: { experience: string; projects: string; about: string; contact: string };
  menu: string;
  langSwitch: string;
  hero: {
    availability: string;
    role: string;
    pitch: string;
    primary: string;
    secondary: string;
    photoAlt: string;
  };
  flow: { title: string; steps: { layer: string; tech: string }[] };
  impact: { title: string; context: string; items: { value: string; label: string }[] };
  experience: { title: string; jobs: Job[]; earlier: string };
  projects: {
    title: string;
    intro: string;
    turbozone: {
      kicker: string;
      description: string;
      highlights: string[];
      tech: string[];
      site: string;
      screens: { src: string; alt: string }[];
    };
    list: Project[];
    api: {
      title: string;
      description: string;
      tech: string[];
      code: string;
      writes: string;
      receives: string;
      message: string;
      result: string;
    };
    more: string;
  };
  about: {
    title: string;
    paragraphs: string[];
    facts: { label: string; value: string }[];
    stackTitle: string;
    stack: { area: string; items: string[] }[];
    educationTitle: string;
    education: { title: string; place: string; period: string }[];
  };
  contact: { title: string; text: string; email: string; linkedin: string; github: string };
  footer: { source: string; privateArea: string };
}

const NEOSTORE_BACK = `${GITHUB}/backend-neo-store`;
const NEOSTORE_FRONT = `${GITHUB}/frontend-neo-store`;
const CHECKINS = `${GITHUB}/node-api-solid`;
export const ORDER_API = `${GITHUB}/ia-order-processing-unit`;
export const SOURCE = `${GITHUB}/joaomattedi.github.io`;
const VIAJANTE = 'https://viajante.joaomattedi.dev.br';

const STACK_ITEMS = {
  front: ['React', 'TypeScript', 'Micro Frontends', 'Module Federation', 'Next.js', 'Vue.js'],
  mobile: ['React Native', 'Expo'],
  back: ['Java', 'Spring Boot', 'Node.js', 'Keycloak (OAuth2 / OIDC)'],
  messaging: ['Kafka', 'Amazon SQS', 'RabbitMQ'],
  data: ['PostgreSQL', 'MongoDB', 'DynamoDB', 'Firestore'],
  cloud: ['AWS Lambda', 'AWS CDK', 'CloudWatch', 'Firebase', 'Kubernetes', 'Docker', 'GitHub Actions'],
};

const stack = (names: string[]) => Object.values(STACK_ITEMS).map((items, i) => ({
  area: names[i],
  items,
}));

const orderResult = (keys: [string, string, string, string]) => `{
  "${keys[0]}": [
    { "${keys[1]}": "leite integral", "${keys[2]}": 10 },
    { "${keys[1]}": "água", "${keys[2]}": 5 }
  ],
  "${keys[3]}": "2026-05-04"
}`;

const TECH = {
  nt: ['React', 'TypeScript', 'Module Federation', 'Keycloak', 'Java', 'Spring Boot', 'Kafka', 'Kubernetes', 'MongoDB', 'PostgreSQL'],
  saipos: ['AWS CDK', 'Lambda', 'SQS', 'DynamoDB', 'CloudWatch', 'LocalStack'],
  turbozone: ['React Native', 'Expo Router', 'TypeScript', 'Firebase', 'GitHub Actions', 'EAS', 'SonarCloud', 'Loki', 'Prometheus'],
  viajante: ['React', 'Vite', 'Cloudflare Workers', 'Node.js', 'Hono', 'SQLite', 'Docker'],
  devconsole: ['Next.js', 'TypeScript', 'GitHub API', 'Claude Code'],
  lifequest: ['React Native', 'Expo', 'TypeScript', 'SQLite', 'Drizzle', 'Zustand', 'Jest'],
  neostore: ['Java 17', 'Hibernate', 'PostgreSQL', 'JUnit 5', 'Next.js', 'Docker'],
  checkins: ['Node.js', 'Fastify', 'Prisma', 'PostgreSQL', 'Vitest'],
  api: ['Java 17', 'Spring Boot', 'PostgreSQL', 'Google Gemini', 'React', 'Docker'],
};

const pt: Content = {
  meta: {
    title: 'João Mattedi | Engenheiro full-stack',
    description: 'Engenheiro full-stack: React, micro frontends, Java, Spring Boot e Kafka. Experiência, projetos e contato.',
  },
  skip: 'Pular para o conteúdo',
  nav: {
    experience: 'Experiência', projects: 'Projetos', about: 'Sobre', contact: 'Contato',
  },
  menu: 'Menu',
  langSwitch: 'Read this page in English',
  hero: {
    availability: 'Aberto a vagas remotas e relocação · cidadania europeia',
    role: 'Engenheiro full-stack',
    pitch: 'Construo produtos do botão até o banco de dados: interfaces em React, serviços em Java e Node.js e a mensageria que liga tudo.',
    primary: 'Ver projetos',
    secondary: 'Falar comigo',
    photoAlt: 'João Mattedi sorrindo e fazendo joinha',
  },
  flow: {
    title: 'Onde eu trabalho na stack',
    steps: [
      { layer: 'Interface', tech: 'React · Micro Frontends' },
      { layer: 'Acesso', tech: 'Keycloak · OAuth2' },
      { layer: 'Serviços', tech: 'Java · Spring Boot · Node.js' },
      { layer: 'Eventos', tech: 'Kafka · SQS' },
      { layer: 'Dados', tech: 'PostgreSQL · MongoDB' },
    ],
  },
  impact: {
    title: 'Em números',
    context: 'Do meu trabalho na Saipos, um SaaS para restaurantes.',
    items: [
      { value: '14 mil+', label: 'clientes na plataforma em que desenvolvi delivery, cardápio digital, chatbot e PDV' },
      { value: '100 mil+', label: 'mensagens por dia no chatbot que integrei e escalei' },
      { value: '600+', label: 'clientes usando esse chatbot' },
      { value: '3–4 dias', label: 'para entregar uma feature média que levava de 1 a 2 semanas, com desenvolvimento assistido por IA' },
    ],
  },
  experience: {
    title: 'Experiência',
    jobs: [
      {
        role: 'Engenheiro full-stack',
        company: 'NTConsult · cliente Sicredi',
        period: 'out 2026 – hoje',
        summary: 'Sistemas de uma das maiores instituições financeiras cooperativas do Brasil, da tela aos serviços orientados a eventos.',
        points: [
          'Migração de aplicações React legadas para micro frontends com Module Federation, com deploy independente por time.',
          'Autenticação e autorização com Keycloak e microsserviços Java com integrações via Kafka.',
          'Code review, mentoria e discussões de arquitetura com o time.',
        ],
        tech: TECH.nt,
      },
      {
        role: 'Desenvolvedor full-stack',
        company: 'Saipos',
        period: 'set 2025 – dez 2026',
        summary: 'SaaS multi-tenant para restaurantes: delivery, cardápio digital, chatbot e PDV.',
        points: [
          'Integração e escala de um chatbot com alta resiliência e tolerância a falhas.',
          'Integrações com plataformas de terceiros usando serviços da AWS.',
          'Monitoramento e performance com DynamoDB e CloudWatch.',
        ],
        tech: TECH.saipos,
      },
      {
        role: 'Desenvolvedor full-stack',
        company: 'GEOvendas',
        period: 'out 2022 – set 2025',
        summary: 'Produtos de CRM e B2B. Comecei como trainee e cheguei a desenvolvedor pleno.',
        points: [
          'Novas funcionalidades no CRM e no e-commerce B2B.',
          'Refatoração e correção de problemas no squad de sustentação.',
        ],
        tech: [],
      },
    ],
    earlier: 'Antes disso, passei por TI, atendimento comercial e estágios na Baumann e no Grupo Elian (2020 – 2022).',
  },
  projects: {
    title: 'Projetos',
    intro: 'O que construo fora do horário de trabalho.',
    turbozone: {
      kicker: 'App publicado no Google Play',
      description: 'Rede social mobile para a cultura automotiva no Brasil, feita em parceria com o Gusthawo Junkes. Garagem com histórico dos carros, crews, agenda de encontros e parceiros próximos por geolocalização.',
      highlights: [
        'TypeScript em modo estrito e mais de 80% de cobertura de testes',
        'CI/CD com GitHub Actions e EAS, com quality gate no SonarCloud',
        'Observabilidade com logs no Loki e métricas no Prometheus',
      ],
      tech: TECH.turbozone,
      site: 'Site do app',
      screens: [
        { src: '/turbozone/home.webp', alt: 'Tela inicial do TurboZone com encontros e parceiros próximos' },
        { src: '/turbozone/event.webp', alt: 'Tela de um encontro de carros com data, local e confirmados' },
        { src: '/turbozone/garage.webp', alt: 'Tela da garagem com os carros cadastrados' },
      ],
    },
    list: [
      {
        title: 'Viajante',
        status: 'No ar · acesso por senha',
        description: 'Planejador de viagens. O front roda na borda da Cloudflare e conversa por um túnel privado com a API no meu servidor de casa.',
        tech: TECH.viajante,
        links: [{ label: 'Abrir', href: VIAJANTE }],
      },
      {
        title: 'devconsole',
        status: 'Repositório privado',
        description: 'Painel local para acompanhar meus projetos: lê os repositórios do GitHub, edita documentação e conversa com agentes de IA que enxergam o código.',
        tech: TECH.devconsole,
        links: [],
      },
      {
        title: 'lifequest',
        status: 'Em desenvolvimento',
        description: 'App que transforma a rotina em um RPG: missões diárias baseadas em hábitos com respaldo científico, atributos e níveis. Funciona offline.',
        tech: TECH.lifequest,
        links: [],
      },
      {
        title: 'NeoStore',
        status: '2024',
        description: 'Cadastro de fornecedores com lista paginada, edição e importação em lote por JSON.',
        tech: TECH.neostore,
        links: [{ label: 'Back-end', href: NEOSTORE_BACK }, { label: 'Front-end', href: NEOSTORE_FRONT }],
      },
      {
        title: 'API de check-ins em academias',
        status: '2024',
        description: 'Busca academias em até 10 km e registra um check-in por dia, só a menos de 100 metros. Construída com princípios SOLID e testes.',
        tech: TECH.checkins,
        links: [{ label: 'Código', href: CHECKINS }],
      },
    ],
    api: {
      title: 'Pedidos em texto livre, organizados por IA',
      description: 'API que recebe o pedido do jeito que o cliente escreve e devolve itens, quantidades e data de entrega prontos para o sistema. Entende até “amanhã”.',
      tech: TECH.api,
      code: 'Ver o código',
      writes: 'O cliente escreve',
      receives: 'O sistema recebe',
      message: 'Quero 10 caixas de leite integral e 5 fardos de água para entrega amanhã',
      result: orderResult(['itens', 'produto', 'quantidade', 'data_entrega']),
    },
    more: 'Mais repositórios no GitHub',
  },
  about: {
    title: 'Sobre',
    paragraphs: [
      'Sou engenheiro de software de Jaraguá do Sul (SC). Gosto de pegar um problema inteiro: desenhar a tela, modelar o serviço, escolher o banco e acompanhar o que acontece em produção.',
      'Prezo por código limpo, testes e arquitetura que a próxima pessoa consiga entender. No dia a dia também faço code review e ajudo colegas a destravar.',
    ],
    facts: [
      { label: 'Onde', value: 'Brasil · remoto ou relocação' },
      { label: 'Cidadania', value: 'Italiana (UE)' },
      { label: 'Idiomas', value: 'Português (nativo), inglês (intermediário-avançado)' },
    ],
    stackTitle: 'Stack',
    stack: stack(['Front-end', 'Mobile', 'Back-end', 'Mensageria', 'Dados', 'Cloud e DevOps']),
    educationTitle: 'Formação',
    education: [
      { title: 'Jogos Digitais (bacharelado)', place: 'UniSociesc', period: '2024 – 2026' },
      { title: 'React Native: interfaces, navegação e armazenamento local', place: 'Rocketseat', period: '2025' },
      { title: 'Desenvolvimento Web', place: 'Trybe', period: '2022 – 2023' },
    ],
  },
  contact: {
    title: 'Vamos conversar?',
    text: 'Procurando alguém para uma vaga full-stack, back-end ou React? Me escreva.',
    email: 'Enviar e-mail',
    linkedin: 'LinkedIn',
    github: 'GitHub',
  },
  footer: { source: 'Código deste site', privateArea: 'Área privada' },
};

const en: Content = {
  meta: {
    title: 'João Mattedi | Full-stack engineer',
    description: 'Full-stack engineer: React, micro frontends, Java, Spring Boot and Kafka. Experience, projects and contact.',
  },
  skip: 'Skip to content',
  nav: {
    experience: 'Experience', projects: 'Projects', about: 'About', contact: 'Contact',
  },
  menu: 'Menu',
  langSwitch: 'Ler esta página em português',
  hero: {
    availability: 'Open to remote roles and relocation · EU citizen',
    role: 'Full-stack engineer',
    pitch: 'I build products from the button down to the database: React interfaces, Java and Node.js services, and the messaging that connects them.',
    primary: 'See projects',
    secondary: 'Get in touch',
    photoAlt: 'João Mattedi smiling with a thumbs up',
  },
  flow: {
    title: 'Where I work in the stack',
    steps: [
      { layer: 'Interface', tech: 'React · Micro Frontends' },
      { layer: 'Access', tech: 'Keycloak · OAuth2' },
      { layer: 'Services', tech: 'Java · Spring Boot · Node.js' },
      { layer: 'Events', tech: 'Kafka · SQS' },
      { layer: 'Data', tech: 'PostgreSQL · MongoDB' },
    ],
  },
  impact: {
    title: 'In numbers',
    context: 'From my work at Saipos, a SaaS for restaurants.',
    items: [
      { value: '14k+', label: 'customers on the platform where I built delivery, digital menu, chatbot and POS features' },
      { value: '100k+', label: 'messages a day on the chatbot I integrated and scaled' },
      { value: '600+', label: 'customers using that chatbot' },
      { value: '3–4 days', label: 'to ship a medium feature that used to take 1–2 weeks, with AI-assisted development' },
    ],
  },
  experience: {
    title: 'Experience',
    jobs: [
      {
        role: 'Full-stack engineer',
        company: 'NTConsult · client Sicredi',
        period: 'Oct 2026 – present',
        summary: 'Systems for one of Brazil’s largest cooperative financial institutions, from the UI to event-driven services.',
        points: [
          'Migration of legacy React apps to micro frontends with Module Federation, so teams deploy on their own.',
          'Authentication and authorization with Keycloak, and Java microservices integrated through Kafka.',
          'Code reviews, mentoring and system design discussions.',
        ],
        tech: TECH.nt,
      },
      {
        role: 'Full-stack developer',
        company: 'Saipos',
        period: 'Sep 2025 – Dec 2026',
        summary: 'Multi-tenant SaaS for restaurants: delivery, digital menu, chatbot and POS.',
        points: [
          'Integrated and scaled a chatbot with high resilience and fault tolerance.',
          'Third-party platform integrations on AWS.',
          'Performance analysis and monitoring with DynamoDB and CloudWatch.',
        ],
        tech: TECH.saipos,
      },
      {
        role: 'Full-stack developer',
        company: 'GEOvendas',
        period: 'Oct 2022 – Sep 2025',
        summary: 'CRM and B2B products. Started as a trainee and grew into a mid-level role.',
        points: [
          'New features for the CRM and the B2B commerce platform.',
          'Refactoring and bug fixing in the maintenance squad.',
        ],
        tech: [],
      },
    ],
    earlier: 'Before that: IT support, sales support and internships at Baumann and Grupo Elian (2020 – 2022).',
  },
  projects: {
    title: 'Projects',
    intro: 'What I build outside work.',
    turbozone: {
      kicker: 'Live on Google Play',
      description: 'A mobile social network for car culture in Brazil, built together with Gusthawo Junkes. A garage with each car’s history, crews, a meet calendar and nearby partners found by location.',
      highlights: [
        'TypeScript in strict mode and over 80% test coverage',
        'CI/CD with GitHub Actions and EAS, gated by SonarCloud',
        'Observability with Loki logs and Prometheus metrics',
      ],
      tech: TECH.turbozone,
      site: 'App website',
      screens: [
        { src: '/turbozone/home.webp', alt: 'TurboZone home screen with nearby meets and partners' },
        { src: '/turbozone/event.webp', alt: 'A car meet screen with date, place and attendees' },
        { src: '/turbozone/garage.webp', alt: 'Garage screen listing the user’s cars' },
      ],
    },
    list: [
      {
        title: 'Viajante',
        status: 'Live · password protected',
        description: 'A trip planner. The front end runs on Cloudflare’s edge and talks through a private tunnel to an API on my home server.',
        tech: TECH.viajante,
        links: [{ label: 'Open', href: VIAJANTE }],
      },
      {
        title: 'devconsole',
        status: 'Private repository',
        description: 'A local console for my projects: reads GitHub repositories, edits docs and chats with AI agents that can see the code.',
        tech: TECH.devconsole,
        links: [],
      },
      {
        title: 'lifequest',
        status: 'In development',
        description: 'An app that turns your routine into an RPG: daily quests from science-backed habits, attributes and levels. Works offline.',
        tech: TECH.lifequest,
        links: [],
      },
      {
        title: 'NeoStore',
        status: '2024',
        description: 'Supplier management with a paginated list, editing and bulk import from JSON.',
        tech: TECH.neostore,
        links: [{ label: 'Back end', href: NEOSTORE_BACK }, { label: 'Front end', href: NEOSTORE_FRONT }],
      },
      {
        title: 'Gym check-in API',
        status: '2024',
        description: 'Finds gyms within 10 km and records one check-in a day, only within 100 metres. Built with SOLID principles and tests.',
        tech: TECH.checkins,
        links: [{ label: 'Code', href: CHECKINS }],
      },
    ],
    api: {
      title: 'Free-text orders, structured by AI',
      description: 'An API that takes an order the way a customer writes it (in Portuguese) and returns items, quantities and delivery date. It even understands “tomorrow”.',
      tech: TECH.api,
      code: 'See the code',
      writes: 'The customer writes',
      receives: 'The system gets',
      message: 'Quero 10 caixas de leite integral e 5 fardos de água para entrega amanhã',
      result: orderResult(['itens', 'produto', 'quantidade', 'data_entrega']),
    },
    more: 'More repositories on GitHub',
  },
  about: {
    title: 'About',
    paragraphs: [
      'I’m a software engineer from Jaraguá do Sul, Brazil. I like owning a whole problem: designing the screen, modelling the service, picking the database and watching what happens in production.',
      'I care about clean code, tests and architecture the next person can follow. Day to day I also review code and help teammates get unblocked.',
    ],
    facts: [
      { label: 'Based in', value: 'Brazil · remote or relocation' },
      { label: 'Citizenship', value: 'Italian (EU)' },
      { label: 'Languages', value: 'Portuguese (native), English (upper intermediate)' },
    ],
    stackTitle: 'Stack',
    stack: stack(['Front end', 'Mobile', 'Back end', 'Messaging', 'Data', 'Cloud and DevOps']),
    educationTitle: 'Education',
    education: [
      { title: 'Bachelor’s in Digital Games', place: 'UniSociesc', period: '2024 – 2026' },
      { title: 'React Native: interfaces, navigation and local storage', place: 'Rocketseat', period: '2025' },
      { title: 'Web Development', place: 'Trybe', period: '2022 – 2023' },
    ],
  },
  contact: {
    title: 'Let’s talk?',
    text: 'Hiring for a full-stack, back-end or React role? Write to me.',
    email: 'Send an email',
    linkedin: 'LinkedIn',
    github: 'GitHub',
  },
  footer: { source: 'Source of this site', privateArea: 'Private area' },
};

export const CONTENT: Record<Lang, Content> = { pt, en };
