import { api } from "./client";
import type { TransactionType } from "../domain/enums";
import type { Template, TemplateInput } from "../domain/types";

export const fetchTemplates = async (type?: TransactionType): Promise<Template[]> => {
  const { data } = await api.get<Template[]>("/templates", { params: { type } });
  return data;
};

export const createTemplate = async (input: TemplateInput): Promise<Template> => {
  const { data } = await api.post<Template>("/templates", input);
  return data;
};

export const updateTemplate = async (id: string, input: TemplateInput): Promise<Template> => {
  const { data } = await api.put<Template>(`/templates/${id}`, input);
  return data;
};

export const deleteTemplate = async (id: string): Promise<void> => {
  await api.delete(`/templates/${id}`);
};
