import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fetchYearlySummary } from "../../api/reports";
import {
  categoryColor,
  ESSENTIAL_COLOR,
  EXPENSE_COLOR,
  INCOME_COLOR,
  NON_ESSENTIAL_COLOR,
} from "../../lib/colors";
import { formatCompact, formatCurrency } from "../../lib/format";
import { categoryLabel, monthLabels } from "../../i18n/es";

type Mode = "flow" | "essential" | "category";

const MODES: { key: Mode; label: string }[] = [
  { key: "flow", label: "Ingresos vs Egresos" },
  { key: "essential", label: "Esencial vs No esencial" },
  { key: "category", label: "Por categoría" },
];

const monthShort = (m: number) => monthLabels[m].slice(0, 3);
const axis = { fontSize: 12, fill: "var(--text-muted)" };

export function YearlySummaryCard({ year }: { year: number }) {
  const [mode, setMode] = useState<Mode>("flow");
  const { data, isLoading } = useQuery({
    queryKey: ["report", "yearly-summary", year],
    queryFn: () => fetchYearlySummary(year),
  });

  const now = new Date();
  const upToMonth = year === now.getFullYear() ? now.getMonth() + 1 : 12;

  // Distinct expense categories present across the year, in fixed order.
  const categoryCodes = useMemo(() => {
    const codes = new Set<string>();
    data?.months.forEach((m) => Object.keys(m.expenses_by_category).forEach((c) => codes.add(c)));
    return Array.from(codes);
  }, [data]);

  const chartData = (data?.months ?? []).map((m) => {
    const row: Record<string, number | string> = {
      month: monthShort(m.month),
      income: Number(m.income_total),
      expense: Number(m.expense_total),
      essential: Number(m.essential_total),
      nonEssential: Number(m.non_essential_total),
    };
    categoryCodes.forEach((code) => {
      row[code] = Number(m.expenses_by_category[code] ?? 0);
    });
    return row;
  });

  const ytdNet =
    (data?.months ?? [])
      .filter((m) => m.month <= upToMonth)
      .reduce((acc, m) => acc + Number(m.net), 0) ?? 0;

  return (
    <div className="card">
      <div className="card-title">
        <h2>Resumen anual {year}</h2>
        <div className="segmented">
          {MODES.map((mo) => (
            <button
              key={mo.key}
              className={mode === mo.key ? "active" : ""}
              onClick={() => setMode(mo.key)}
            >
              {mo.label}
            </button>
          ))}
        </div>
      </div>

      <div className="stats" style={{ marginBottom: 18 }}>
        <div className="stat">
          <div className="stat-label">Ingresos del año</div>
          <div className="stat-value income">{formatCurrency(data?.income_total ?? 0)}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Egresos del año</div>
          <div className="stat-value expense">{formatCurrency(data?.expense_total ?? 0)}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Balance del año</div>
          <div className="stat-value">{formatCurrency(data?.net_total ?? 0)}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Año corrido (a {monthLabels[upToMonth]})</div>
          <div className="stat-value">{formatCurrency(ytdNet)}</div>
        </div>
      </div>

      {isLoading ? (
        <p className="muted">Cargando…</p>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="month" tick={axis} tickLine={false} axisLine={{ stroke: "var(--border)" }} />
            <YAxis tickFormatter={(v) => formatCompact(v)} tick={axis} tickLine={false} axisLine={false} width={48} />
            <Tooltip formatter={(v: number) => formatCurrency(v)} />
            <Legend />

            {mode === "flow" && (
              <>
                <Bar dataKey="income" name="Ingresos" fill={INCOME_COLOR} radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="Egresos" fill={EXPENSE_COLOR} radius={[4, 4, 0, 0]} />
              </>
            )}

            {mode === "essential" && (
              <>
                <Bar dataKey="essential" stackId="e" name="Esencial" fill={ESSENTIAL_COLOR} radius={[0, 0, 0, 0]} />
                <Bar dataKey="nonEssential" stackId="e" name="No esencial" fill={NON_ESSENTIAL_COLOR} radius={[4, 4, 0, 0]} />
              </>
            )}

            {mode === "category" &&
              categoryCodes.map((code, i) => (
                <Bar
                  key={code}
                  dataKey={code}
                  stackId="c"
                  name={categoryLabel(code)}
                  fill={categoryColor(code)}
                  radius={i === categoryCodes.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
                />
              ))}
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
