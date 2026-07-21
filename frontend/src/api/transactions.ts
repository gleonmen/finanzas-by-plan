import { api } from "./client";
import type { TransactionType } from "../domain/enums";
import type { Transaction, TransactionInput } from "../domain/types";

interface ListParams {
  year?: number;
  month?: number;
  type?: TransactionType;
}

export const fetchTransactions = async (params: ListParams = {}): Promise<Transaction[]> => {
  const { data } = await api.get<Transaction[]>("/transactions", { params });
  return data;
};

export const createTransaction = async (input: TransactionInput): Promise<Transaction> => {
  const { data } = await api.post<Transaction>("/transactions", input);
  return data;
};

export const updateTransaction = async (
  id: string,
  input: TransactionInput,
): Promise<Transaction> => {
  const { data } = await api.put<Transaction>(`/transactions/${id}`, input);
  return data;
};

export const deleteTransaction = async (id: string): Promise<void> => {
  await api.delete(`/transactions/${id}`);
};
