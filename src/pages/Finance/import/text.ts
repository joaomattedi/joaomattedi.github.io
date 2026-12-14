const LOWER_WORDS = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);

export function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function titleCase(value: string) {
  return value
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map((w, i) => (i > 0 && LOWER_WORDS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

/** Title-cases only strings written entirely in upper case. */
export function tidy(value: string) {
  const clean = value.replace(/\s+/g, ' ').trim();
  return clean === clean.toUpperCase() ? titleCase(clean) : clean;
}

/** Removes installment markers so "Loja - Parcela 2/10" matches "Loja - Parcela 1/10". */
export function descriptionKey(value: string) {
  return normalize(value)
    .replace(/-?\s*parcela \d+\/\d+/, '')
    .replace(/\(\d+\/\d+\)/, '')
    .trim();
}

export function truncate(value: string, max = 60) {
  return value.length > max ? `${value.slice(0, max - 1).trim()}…` : value;
}
