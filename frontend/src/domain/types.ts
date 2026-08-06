import type { Frequency, TransactionType } from "./enums";

export interface Category {
  id: string;
  code: string;
  transaction_type: TransactionType;
  sort_order: number;
}

export interface Template {
  id: string;
  transaction_type: TransactionType;
  category_id: string;
  name: string;
  default_amount: string; // Decimal serialized as string
  frequency: Frequency;
  is_essential: boolean | null;
  is_active: boolean;
}

export interface TemplateInput {
  transaction_type: TransactionType;
  category_id: string;
  name: string;
  default_amount: number;
  frequency: Frequency;
  is_essential: boolean | null;
}

export interface Transaction {
  id: string;
  template_id: string | null;
  transaction_type: TransactionType;
  category_id: string;
  name: string;
  amount: string;
  frequency: Frequency;
  is_essential: boolean | null;
  period_year: number;
  period_month: number;
}

export interface TransactionInput {
  template_id: string;
  amount: number;
  period_year: number;
  period_month: number;
  frequency?: Frequency;
}

// ---- Reports ----
export interface CategoryAmount {
  category_code: string;
  total: string;
  percentage: number;
}

export interface ExpensesByCategory {
  total: string;
  items: CategoryAmount[];
}

export interface EssentialBreakdown {
  total: string;
  essential_total: string;
  non_essential_total: string;
  essential_percentage: number;
  non_essential_percentage: number;
}

export interface MonthlySummary {
  month: number;
  income_total: string;
  expense_total: string;
  essential_total: string;
  non_essential_total: string;
  net: string;
  expenses_by_category: Record<string, string>;
}

export interface YearlySummary {
  year: number;
  months: MonthlySummary[];
  income_total: string;
  expense_total: string;
  essential_total: string;
  non_essential_total: string;
  net_total: string;
  expenses_by_category: Record<string, string>;
}

export interface ConceptAmount {
  name: string;
  category_code: string;
  total: string;
  percentage: number;
}

export interface TopConcepts {
  total_expenses: string;
  items: ConceptAmount[];
}

export interface MonthlySavings {
  month: number;
  total: string;
}

export interface Savings {
  year: number;
  total: string;
  months: MonthlySavings[];
}
