import { useQuery } from "@tanstack/react-query";
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { fetchExpensesByCategory } from "../../api/reports";
import { categoryColor } from "../../lib/colors";
import { formatCurrency, formatPercent } from "../../lib/format";
import { categoryLabel } from "../../i18n/es";

interface Props {
  year: number;
  month?: number;
}

export function ExpensesByCategoryCard({ year, month }: Props) {
  const { data, isLoading } = useQuery({
    queryKey: ["report", "expenses-by-category", year, month],
    queryFn: () => fetchExpensesByCategory(year, month),
  });

  const items = data?.items ?? [];
  const total = Number(data?.total ?? 0);

  const chartData = items.map((it) => ({
    code: it.category_code,
    label: categoryLabel(it.category_code),
    value: Number(it.total),
    percentage: it.percentage,
    color: categoryColor(it.category_code),
  }));

  return (
    <div className="card">
      <div className="card-title">
        <h2>Egresos por categoría</h2>
        <strong>{formatCurrency(total)}</strong>
      </div>

      {isLoading ? (
        <p className="muted">Cargando…</p>
      ) : chartData.length === 0 ? (
        <div className="empty">No hay egresos en este período.</div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="label"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                stroke="var(--surface)"
                strokeWidth={2}
              >
                {chartData.map((d) => (
                  <Cell key={d.code} fill={d.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number, _name, entry) => [
                  `${formatCurrency(value)} · ${formatPercent((entry?.payload as { percentage: number }).percentage)}`,
                  (entry?.payload as { label: string }).label,
                ]}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>

          {/* Table view (accessibility relief for sub-3:1 slices). */}
          <table className="table" style={{ marginTop: 8 }}>
            <thead>
              <tr>
                <th>Categoría</th>
                <th className="num">Total</th>
                <th className="num">%</th>
              </tr>
            </thead>
            <tbody>
              {chartData.map((d) => (
                <tr key={d.code}>
                  <td>
                    <span className="row" style={{ gap: 8 }}>
                      <span className="dot" style={{ background: d.color }} />
                      {d.label}
                    </span>
                  </td>
                  <td className="num">{formatCurrency(d.value)}</td>
                  <td className="num">{formatPercent(d.percentage)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
