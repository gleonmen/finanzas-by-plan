import { api } from "./client";
import type { TransactionType } from "../domain/enums";
import type { Category } from "../domain/types";

export const fetchCategories = async (type?: TransactionType): Promise<Category[]> => {
  const { data } = await api.get<Category[]>("/categories", { params: { type } });
  return data;
};
