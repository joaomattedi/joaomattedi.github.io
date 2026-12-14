export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  category: string;
  date: string; // ISO date string YYYY-MM-DD
  isFixed?: boolean; // only for expenses
  isPaid?: boolean; // only for expenses
  createdAt?: number; // ms timestamp for insertion-order sorting
  account?: string;
  importId?: string; // set when imported from a bank statement, used to skip duplicates
}

export const ACCOUNTS = ['PIX', 'Crédito Itaú', 'Crédito Nubank', 'Débito Nubank', 'Crédito Nomad'] as const;

export const EXPENSE_CATEGORIES = [
  'Mercado',
  'Alimentação',
  'Transporte',
  'Moradia',
  'Saúde',
  'Educação',
  'Lazer',
  'Roupas',
  'Assinaturas',
  'Outros',
] as const;

export const INCOME_CATEGORIES = [
  'Salário',
  'Freelance',
  'Investimentos',
  'Presente',
  'Outros',
] as const;
