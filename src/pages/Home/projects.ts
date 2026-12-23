const GITHUB = 'https://github.com/joaomattedi';

export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  title: string;
  year: string;
  description: string;
  tech: string;
  links: ProjectLink[];
}

export const PROFILE = {
  github: GITHUB,
  linkedin: 'https://www.linkedin.com/in/joao-mateus-mattedi/',
};

export const FEATURED = {
  title: 'Pedidos em texto livre, organizados por IA',
  year: '2026',
  description:
    'Uma API que recebe o pedido do jeito que o cliente escreve e devolve os itens, as quantidades e a data de entrega prontos para o sistema. Entende até datas como “amanhã”.',
  tech: 'Java 17, Spring Boot, PostgreSQL, Google Gemini, React, TypeScript, Docker',
  href: `${GITHUB}/ia-order-processing-unit`,
  message: 'Quero 10 caixas de leite integral e 5 fardos de água para entrega amanhã',
  result: `{
  "cliente": "desconhecido",
  "itens": [
    {
      "produto": "leite integral",
      "quantidade": 10
    },
    {
      "produto": "água",
      "quantidade": 5
    }
  ],
  "data_entrega": "2026-05-04"
}`,
};

export const PROJECTS: Project[] = [
  {
    title: 'NeoStore',
    year: '2024',
    description:
      'Cadastro de fornecedores com lista paginada, edição, exclusão e importação de vários registros de uma vez por JSON.',
    tech: 'Java 17, Hibernate, PostgreSQL, JUnit 5, Next.js, TypeScript, Docker',
    links: [
      { label: 'Back-end', href: `${GITHUB}/backend-neo-store` },
      { label: 'Front-end', href: `${GITHUB}/frontend-neo-store` },
    ],
  },
  {
    title: 'API de check-ins em academias',
    year: '2024',
    description:
      'Busca academias por nome ou em até 10 km e registra check-ins: um por dia, e só a menos de 100 metros da academia.',
    tech: 'Node.js, TypeScript, Fastify, Prisma, PostgreSQL, Vitest',
    links: [{ label: 'Código', href: `${GITHUB}/node-api-solid` }],
  },
  {
    title: 'Controle de vacinas da Covid-19',
    year: '2024',
    description: 'Sistema para acompanhar a vacinação dos funcionários de uma empresa.',
    tech: 'PHP, Laravel, PostgreSQL, Next.js, TypeScript, Docker',
    links: [{ label: 'Código', href: `${GITHUB}/covid19-vaccines-manager` }],
  },
  {
    title: 'BatPass e Batsinal',
    year: '2024',
    description:
      'Dois aplicativos de celular com tema do Batman: um gera e copia senhas, o outro acende o batsinal e abre um formulário.',
    tech: 'React Native, Expo',
    links: [
      { label: 'BatPass', href: `${GITHUB}/rn-batpass-app` },
      { label: 'Batsinal', href: `${GITHUB}/batsinal-rn` },
    ],
  },
  {
    title: 'Jogo de luta 2D',
    year: '2022',
    description: 'Meu primeiro jogo: uma luta em 2D que roda direto no navegador.',
    tech: 'JavaScript, Canvas',
    links: [{ label: 'Código', href: `${GITHUB}/fighting-game-web` }],
  },
  {
    title: 'Este site',
    year: 'Desde 2022',
    description:
      'Além desta página, guarda minhas ferramentas pessoais de finanças, treinos, rotina, dieta e vôlei em uma área privada.',
    tech: 'React, TypeScript, Firebase, GitHub Actions',
    links: [{ label: 'Código', href: `${GITHUB}/joaomattedi.github.io` }],
  },
];
