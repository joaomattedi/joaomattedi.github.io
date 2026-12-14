import { Transaction } from '../types';
import { ParsedTransaction } from './types';
import { descriptionKey, normalize } from './text';

const EXPENSE_RULES: [RegExp, string][] = [
  [/mercado|mercearia|cooper|atacad|supermerc|hortifruti|acougue|padaria|armazem/, 'Mercado'],
  [/posto|combust|uber|99app|99 |estacion|pedagio|gol linha|latam|azul linhas|onibus|metro/, 'Transporte'],
  [/ifood|restaurante|sushi|outback|burger|pizza|lanche|cafe|bar |churrasc|mcdonald|subway/, 'Alimentação'],
  [/prime|netflix|spotify|disney|hbo|max\.com|youtube|claude|anthropic|openai|chatgpt|apple\.com|icloud|google|wellhub|gympass|croma/, 'Assinaturas'],
  [/farmacia|drogaria|droga|clinica|hospital|laborat|unimed|odonto/, 'Saúde'],
  [/escola|faculdade|curso|udemy|alura|ead|sociesc|livraria/, 'Educação'],
  [/aluguel|condominio|energia|celesc|copel|agua|saneamento|internet|vivo|claro|tim /, 'Moradia'],
  [/renner|riachuelo|c&a|zara|shein|centauro|netshoes|roupa|calcad|cosmetic/, 'Roupas'],
  [/cinema|ingresso|show|steam|playstation|xbox|viagem|travel|hotel|airbnb|booking/, 'Lazer'],
];

const INCOME_RULES: [RegExp, string][] = [
  [/salario|folha|pagamento de salario|desenvolvimento de software|pro.?labore/, 'Salário'],
  [/rendimento|dividend|juros/, 'Investimentos'],
];

/** Builds a lookup from past descriptions to the category the user picked. */
export function buildHistory(transactions: Transaction[]) {
  const history = new Map<string, string>();
  // Oldest first, so the most recent choice wins
  [...transactions]
    .sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0))
    .forEach((t) => history.set(`${t.type}:${descriptionKey(t.description)}`, t.category));
  return history;
}

export function suggestCategory(
  tx: Pick<ParsedTransaction, 'type' | 'description' | 'rawDescription'>,
  history: Map<string, string>,
) {
  const learned = history.get(`${tx.type}:${descriptionKey(tx.description)}`);
  if (learned) return learned;

  const text = normalize(`${tx.description} ${tx.rawDescription}`);
  const rules = tx.type === 'income' ? INCOME_RULES : EXPENSE_RULES;
  return rules.find(([re]) => re.test(text))?.[1] ?? 'Outros';
}

export function isSamePerson(counterpart: string | undefined, ownerName: string | null | undefined) {
  if (!counterpart || !ownerName) return false;
  const a = normalize(counterpart).split(' ');
  const b = normalize(ownerName).split(' ');
  // Match first + last name, which survives abbreviations like "Joao M Mattedi"
  return a[0] === b[0] && a[a.length - 1] === b[b.length - 1] && a.length <= b.length + 1;
}
