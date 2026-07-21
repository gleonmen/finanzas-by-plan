// Domain enums mirroring the backend. Codes are language-neutral; Spanish labels
// live in src/i18n/es.ts keyed by these codes.

export type TransactionType = "INCOME" | "EXPENSE";

export type Frequency =
  | "WEEKLY"
  | "MONTHLY"
  | "BIMONTHLY"
  | "QUARTERLY"
  | "SEMIANNUAL"
  | "ANNUAL"
  | "ONE_TIME";

export const FREQUENCIES: Frequency[] = [
  "WEEKLY",
  "MONTHLY",
  "BIMONTHLY",
  "QUARTERLY",
  "SEMIANNUAL",
  "ANNUAL",
  "ONE_TIME",
];

export const EXPENSE_CATEGORY_CODES = [
  "HOME",
  "FOOD",
  "TRANSPORT",
  "CREDIT_DEBT",
  "ENTERTAINMENT",
  "TAXES_SCHEDULED",
  "CAR",
  "SAVINGS_INVESTMENT",
  "FAMILY",
] as const;

export const INCOME_CATEGORY_CODES = ["SALARY", "RENTALS", "INVESTMENTS", "OTHER"] as const;

export const SAVINGS_CATEGORY_CODE = "SAVINGS_INVESTMENT";

export const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
