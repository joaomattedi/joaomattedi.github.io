import { createGlobalStyle } from 'styled-components';

// Scoped to the public page: it unmounts together with Home,
// so the private area keeps its own look.
export default createGlobalStyle`
  :root {
    --bg: #0d1210;
    --surface: #141b18;
    --text: #e9f0ec;
    --muted: #9fada5;
    --line: #26312c;
    --accent: #5fd39a;
    --accent-soft: #16291f;
    --on-accent: #07140d;
    color-scheme: dark;
  }

  html {
    scroll-behavior: smooth;
  }

  body {
    background: var(--bg);
    color: var(--text);
  }

  @media (prefers-reduced-motion: reduce) {
    html {
      scroll-behavior: auto;
    }

    *, *::before, *::after {
      animation: none !important;
      transition: none !important;
    }
  }
`;
