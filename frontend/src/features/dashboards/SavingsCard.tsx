import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fetchSavings } from "../../api/reports";
import { categoryColor } from "../../lib/colors";
import { formatCompact, formatCurrency } from "../../lib/format";
import { monthLabels, categoryLabel } from "../../i18n/es";
import { SAVINGS_CATEGORY_CODE } from "../../domain/enums";

const monthShort = (m: number) => monthLabels[m].slice(0, 3);
const axis = { fontSize: 12, fill: "var(--text-muted)" };
const color = categoryColor(SAVINGS_CATEGORY_CODE);

export function SavingsCard({ year }: { year: number }) {
  const { data, isLoading } = useQuery({
    queryKey: ["report", "savings", year],
    queryFn: () => fetchSavings(year),
  });

  const chartData = (data?.months ?? []).map((m) => ({
    month: monthShort(m.month),
    total: Number(m.total),
  }));

  return (
    <div className="card">
      <div className="card-title">
        <h2>Ahorros e inversiones {year}</h2>
        <strong>{formatCurrency(data?.total ?? 0)}</strong>
      </div>
      <p className="muted" style={{ marginTop: -6, marginBottom: 12 }}>
        Total mensual registrado en la categoría «{categoryLabel(SAVINGS_CATEGORY_CODE)}».
      </p>

      {isLoading ? (
        <p className="muted">Cargando…</p>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="month" tick={axis} tickLine={false} axisLine={{ stroke: "var(--border)" }} />
            <YAxis tickFormatter={(v) => formatCompact(v)} tick={axis} tickLine={false} axisLine={false} width={48} />
            <Tooltip formatter={(v: number) => formatCurrency(v)} />
            <Bar dataKey="total" name="Ahorros e inversiones" fill={color} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
