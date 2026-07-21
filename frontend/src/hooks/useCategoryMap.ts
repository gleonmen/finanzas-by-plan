import { useQuery } from "@tanstack/react-query";
import { fetchCategories } from "../api/categories";
import type { Category } from "../domain/types";

/**
 * Loads all categories once and exposes a lookup from category id -> code,
 * so components can resolve the (language-neutral) code for labels and colors.
 */
export function useCategoryMap() {
  const { data: categories = [] } = useQuery({
    queryKey: ["categories", "all"],
    queryFn: () => fetchCategories(),
    staleTime: Infinity,
  });

  const byId = new Map<string, Category>(categories.map((c) => [c.id, c]));
  const codeOf = (id: string): string => byId.get(id)?.code ?? "";

  return { categories, byId, codeOf };
}
