import { useQuery } from "@tanstack/react-query";
import { fetchTopConcepts } from "../../api/reports";
import { categoryColor } from "../../lib/colors";
import { formatConcept, formatCurrency, formatPercent } from "../../lib/format";
import { categoryLabel, monthLabels } from "../../i18n/es";

interface Props {
  year: number;
  month?: number;
}

export function TopConceptsCard({ year, month }: Props) {
  const { data, isLoading } = useQuery({
    queryKey: ["report", "top-concepts", year, month],
    queryFn: () => fetchTopConcepts(year, month, 5),
  });

  const items = data?.items ?? [];
  const periodLabel = month ? `${monthLabels[month]} ${year}` : `año ${year}`;

  return (
    <div className="card">
      <div className="card-title">
        <h2>Top 5 conceptos con más gasto</h2>
        <strong>{formatCurrency(data?.total_expenses ?? 0)}</strong>
      </div>
      <p className="muted" style={{ marginTop: -6, marginBottom: 12 }}>
        Los conceptos que más gasto generan en {periodLabel}, sin importar la categoría. El % es
        sobre el total de egresos del período.
      </p>

      {isLoading ? (
        <p className="muted">Cargando…</p>
      ) : items.length === 0 ? (
        <div className="empty">No hay egresos en este período.</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th style={{ width: 32 }}>#</th>
              <th>Concepto</th>
              <th>Categoría</th>
              <th className="num">Valor</th>
              <th className="num">% de egresos</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, i) => {
              const color = categoryColor(it.category_code);
              return (
                <tr key={`${it.name}-${it.category_code}`}>
                  <td className="muted">{i + 1}</td>
                  <td>{formatConcept(it.name)}</td>
                  <td>
                    <span className="row" style={{ gap: 8 }}>
                      <span className="dot" style={{ background: color }} />
                      {categoryLabel(it.category_code)}
                    </span>
                  </td>
                  <td className="num">{formatCurrency(it.total)}</td>
                  <td className="num">
                    {/* inline bar + value: quick visual weight, value always shown */}
                    <div className="row" style={{ gap: 8, justifyContent: "flex-end" }}>
                      <span
                        style={{
                          display: "inline-block",
                          height: 8,
                          borderRadius: 4,
                          width: `${Math.max(6, it.percentage)}px`,
                          maxWidth: 90,
                          background: color,
                          opacity: 0.55,
                        }}
                      />
                      <span style={{ minWidth: 52, textAlign: "right" }}>
                        {formatPercent(it.percentage)}
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
