// Spanish labels keyed by language-neutral codes. Swap/extend this file (or add
// sibling dictionaries) to support other languages without touching the code.

import type { Frequency, TransactionType } from "../domain/enums";

export const categoryLabels: Record<string, string> = {
  // Expenses
  HOME: "Hogar",
  FOOD: "Comida",
  TRANSPORT: "Transporte",
  CREDIT_DEBT: "Créditos o deudas",
  ENTERTAINMENT: "Entretenimiento",
  TAXES_SCHEDULED: "Impuestos o pagos programados",
  CAR: "Auto",
  SAVINGS_INVESTMENT: "Ahorros e inversiones",
  FAMILY: "Familia",
  // Incomes
  SALARY: "Salario",
  RENTALS: "Arriendos",
  INVESTMENTS: "Inversiones",
  OTHER: "Otros",
};

export const transactionTypeLabels: Record<TransactionType, string> = {
  INCOME: "Ingreso",
  EXPENSE: "Egreso",
};

export const frequencyLabels: Record<Frequency, string> = {
  WEEKLY: "Semanal",
  MONTHLY: "Mensual",
  BIMONTHLY: "Bimestral",
  QUARTERLY: "Trimestral",
  SEMIANNUAL: "Semestral",
  ANNUAL: "Anual",
  ONE_TIME: "Única vez",
};

export const monthLabels: Record<number, string> = {
  1: "Enero",
  2: "Febrero",
  3: "Marzo",
  4: "Abril",
  5: "Mayo",
  6: "Junio",
  7: "Julio",
  8: "Agosto",
  9: "Septiembre",
  10: "Octubre",
  11: "Noviembre",
  12: "Diciembre",
};

export const categoryLabel = (code: string): string => categoryLabels[code] ?? code;
