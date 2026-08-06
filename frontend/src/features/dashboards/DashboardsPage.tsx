import { useState } from "react";
import { MONTHS } from "../../domain/enums";
import { monthLabels } from "../../i18n/es";
import { ExpensesByCategoryCard } from "./ExpensesByCategoryCard";
import { EssentialBreakdownCard } from "./EssentialBreakdownCard";
import { TopConceptsCard } from "./TopConceptsCard";
import { YearlySummaryCard } from "./YearlySummaryCard";
import { SavingsCard } from "./SavingsCard";

const now = new Date();
const currentYear = now.getFullYear();
const YEARS = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];

// month === 0 means "the whole year" (sent to the API as undefined).
export function DashboardsPage() {
  const [year, setYear] = useState(currentYear);
  const [month, setMonth] = useState<number>(now.getMonth() + 1);

  const monthParam = month === 0 ? undefined : month;

  return (
    <div>
      <div className="page-header">
        <h1>Dashboards</h1>
        <p>Visualiza de dónde vienen tus ingresos y en qué se van tus egresos.</p>
      </div>

      <div className="filters">
        <div className="field">
          <label htmlFor="dash-year">Año</label>
          <select id="dash-year" value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="dash-month">Mes</label>
          <select id="dash-month" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
            <option value={0}>Todo el año</option>
            {MONTHS.map((m) => (
              <option key={m} value={m}>
                {monthLabels[m]}
              </option>
            ))}
          </select>
        </div>
        <span className="muted" style={{ paddingBottom: 10 }}>
          La torta y el desglose esencial usan el mes seleccionado; el resumen anual y los ahorros
          usan el año completo.
        </span>
      </div>

      <div className="grid grid-2">
        <ExpensesByCategoryCard year={year} month={monthParam} />
        <EssentialBreakdownCard year={year} month={monthParam} />
      </div>

      <TopConceptsCard year={year} month={monthParam} />

      <YearlySummaryCard year={year} />
      <SavingsCard year={year} />
    </div>
  );
}
