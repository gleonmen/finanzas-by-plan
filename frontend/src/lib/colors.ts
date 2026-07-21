// Categorical palette validated with the dataviz skill's validator
// (light mode, 9 slots: all checks pass, worst adjacent CVD ΔE 24.2).
// Color follows the entity (category code), assigned in a fixed order — never
// by rank — so a filter that changes which categories appear never repaints them.

import { EXPENSE_CATEGORY_CODES, INCOME_CATEGORY_CODES } from "../domain/enums";

const CATEGORICAL_9 = [
  "#2a78d6", // blue
  "#1baf7a", // aqua
  "#eda100", // yellow
  "#008300", // green
  "#4a3aa7", // violet
  "#e34948", // red
  "#e87ba4", // magenta
  "#eb6834", // orange
  "#00a2c7", // cyan
];

// Stable code -> color map built once in fixed category order.
const categoryColorMap: Record<string, string> = {};
EXPENSE_CATEGORY_CODES.forEach((code, i) => {
  categoryColorMap[code] = CATEGORICAL_9[i % CATEGORICAL_9.length];
});
INCOME_CATEGORY_CODES.forEach((code, i) => {
  categoryColorMap[code] = CATEGORICAL_9[i % CATEGORICAL_9.length];
});

export const categoryColor = (code: string): string => categoryColorMap[code] ?? "#898781";

// Semantic colors for income vs expense and essential vs non-essential.
export const INCOME_COLOR = "#1baf7a";
export const EXPENSE_COLOR = "#e34948";
export const ESSENTIAL_COLOR = "#2a78d6";
export const NON_ESSENTIAL_COLOR = "#eb6834";
