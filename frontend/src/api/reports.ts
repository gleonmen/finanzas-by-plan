import { api } from "./client";
import type {
  EssentialBreakdown,
  ExpensesByCategory,
  Savings,
  TopConcepts,
  YearlySummary,
} from "../domain/types";

export const fetchExpensesByCategory = async (
  year: number,
  month?: number,
): Promise<ExpensesByCategory> => {
  const { data } = await api.get<ExpensesByCategory>("/reports/expenses-by-category", {
    params: { year, month },
  });
  return data;
};

export const fetchEssentialBreakdown = async (
  year: number,
  month?: number,
): Promise<EssentialBreakdown> => {
  const { data } = await api.get<EssentialBreakdown>("/reports/essential-breakdown", {
    params: { year, month },
  });
  return data;
};

export const fetchTopConcepts = async (
  year: number,
  month?: number,
  limit = 5,
): Promise<TopConcepts> => {
  const { data } = await api.get<TopConcepts>("/reports/top-concepts", {
    params: { year, month, limit },
  });
  return data;
};

export const fetchYearlySummary = async (year: number): Promise<YearlySummary> => {
  const { data } = await api.get<YearlySummary>("/reports/yearly-summary", { params: { year } });
  return data;
};

export const fetchSavings = async (year: number): Promise<Savings> => {
  const { data } = await api.get<Savings>("/reports/savings", { params: { year } });
  return data;
};
