import { useEffect, useState } from 'react';
import type { Lang } from './content';

// localStorage throws in some private browsing modes.
const read = (key: string) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const save = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // The choice just won't be remembered.
  }
};

const isLang = (value: string | null): value is Lang => value === 'pt' || value === 'en';

function initialLang(): Lang {
  // ?lang=en lets you send a recruiter straight to the English page.
  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  if (isLang(fromUrl)) return fromUrl;
  const saved = read('lang');
  if (isLang(saved)) return saved;
  return window.navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

export default function usePreferences() {
  const [lang, setLang] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  }, [lang]);

  const toggleLang = () => {
    const next: Lang = lang === 'pt' ? 'en' : 'pt';
    save('lang', next);
    const url = new URL(window.location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', next);
      window.history.replaceState(window.history.state, '', url);
    }
    setLang(next);
  };

  return { lang, toggleLang };
}
