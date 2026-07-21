import { useQuery } from "@tanstack/react-query";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { fetchEssentialBreakdown } from "../../api/reports";
import { ESSENTIAL_COLOR, NON_ESSENTIAL_COLOR } from "../../lib/colors";
import { formatCurrency, formatPercent } from "../../lib/format";

interface Props {
  year: number;
  month?: number;
}

export function EssentialBreakdownCard({ year, month }: Props) {
  const { data, isLoading } = useQuery({
    queryKey: ["report", "essential-breakdown", year, month],
    queryFn: () => fetchEssentialBreakdown(year, month),
  });

  const essential = Number(data?.essential_total ?? 0);
  const nonEssential = Number(data?.non_essential_total ?? 0);
  const total = Number(data?.total ?? 0);

  const chartData = [
    {
      key: "essential",
      label: "Esencial",
      value: essential,
      percentage: data?.essential_percentage ?? 0,
      color: ESSENTIAL_COLOR,
    },
    {
      key: "non_essential",
      label: "No esencial",
      value: nonEssential,
      percentage: data?.non_essential_percentage ?? 0,
      color: NON_ESSENTIAL_COLOR,
    },
  ];

  return (
    <div className="card">
      <div className="card-title">
        <h2>Esenciales vs. no esenciales</h2>
        <strong>{formatCurrency(total)}</strong>
      </div>

      {isLoading ? (
        <p className="muted">Cargando…</p>
      ) : total === 0 ? (
        <div className="empty">No hay egresos en este período.</div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="label"
                innerRadius={55}
                outerRadius={95}
                paddingAngle={2}
                stroke="var(--surface)"
                strokeWidth={2}
              >
                {chartData.map((d) => (
                  <Cell key={d.key} fill={d.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number, _n, entry) => [
                  `${formatCurrency(value)} · ${formatPercent((entry?.payload as { percentage: number }).percentage)}`,
                  (entry?.payload as { label: string }).label,
                ]}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="stats" style={{ gridTemplateColumns: "1fr 1fr" }}>
            {chartData.map((d) => (
              <div className="stat" key={d.key}>
                <div className="stat-label">
                  <span className="row" style={{ gap: 8 }}>
                    <span className="dot" style={{ background: d.color }} />
                    {d.label}
                  </span>
                </div>
                <div className="stat-value">{formatCurrency(d.value)}</div>
                <div className="muted">{formatPercent(d.percentage)} del total</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
