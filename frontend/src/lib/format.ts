// Number/currency formatting centralized so locale/currency are configurable and
// never hard-coded across the UI.

const LOCALE = "es-CO";
const CURRENCY = "COP";

const currencyFormatter = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: CURRENCY,
  maximumFractionDigits: 0,
});

const groupedFormatter = new Intl.NumberFormat(LOCALE, {
  maximumFractionDigits: 0,
});

/** "$ 1.250.000" — for display of amounts. */
export const formatCurrency = (value: number | string): string => {
  const n = typeof value === "string" ? Number(value) : value;
  return currencyFormatter.format(Number.isFinite(n) ? n : 0);
};

/** "1.250.000" — grouped digits without the currency symbol (for inputs). */
export const formatGrouped = (value: number | string): string => {
  const n = typeof value === "string" ? Number(value) : value;
  return groupedFormatter.format(Number.isFinite(n) ? n : 0);
};

/** Parse a user-typed grouped string ("1.250.000") back into a number. */
export const parseGrouped = (raw: string): number => {
  const digits = raw.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
};

export const formatPercent = (value: number): string =>
  `${value.toLocaleString(LOCALE, { maximumFractionDigits: 1 })}%`;

/**
 * Sentence-case a concept/description with clean spacing (mirrors the backend
 * rule). Used for display so pre-existing data also looks consistent.
 */
export const formatConcept = (raw: string): string => {
  const cleaned = raw.trim().replace(/\s+/g, " ");
  return cleaned ? cleaned[0].toUpperCase() + cleaned.slice(1) : cleaned;
};

const compactFormatter = new Intl.NumberFormat(LOCALE, {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** "1,2 M" — short form for chart axes. */
export const formatCompact = (value: number | string): string => {
  const n = typeof value === "string" ? Number(value) : value;
  return compactFormatter.format(Number.isFinite(n) ? n : 0);
};
