import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchTemplates } from "../../api/templates";
import { CurrencyInput } from "../../components/CurrencyInput";
import type { Frequency } from "../../domain/enums";
import { FREQUENCIES, MONTHS } from "../../domain/enums";
import type { Transaction, TransactionInput } from "../../domain/types";
import { useCategoryMap } from "../../hooks/useCategoryMap";
import { formatConcept } from "../../lib/format";
import {
  categoryLabel,
  frequencyLabels,
  monthLabels,
  transactionTypeLabels,
} from "../../i18n/es";

interface Props {
  initial?: Transaction | null;
  defaultYear: number;
  defaultMonth: number;
  onSubmit: (input: TransactionInput) => void;
  onCancel: () => void;
  submitting: boolean;
  error?: string | null;
}

const currentYear = new Date().getFullYear();
const YEARS = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];

export function TransactionForm({
  initial,
  defaultYear,
  defaultMonth,
  onSubmit,
  onCancel,
  submitting,
  error,
}: Props) {
  const { codeOf } = useCategoryMap();
  const { data: templates = [] } = useQuery({
    queryKey: ["templates"],
    queryFn: () => fetchTemplates(),
  });

  const [templateId, setTemplateId] = useState<string>(initial?.template_id ?? "");
  const [amount, setAmount] = useState<number>(initial ? Number(initial.amount) : 0);
  const [frequency, setFrequency] = useState<Frequency>(initial?.frequency ?? "MONTHLY");
  const [year, setYear] = useState<number>(initial?.period_year ?? defaultYear);
  const [month, setMonth] = useState<number>(initial?.period_month ?? defaultMonth);
  const [touched, setTouched] = useState(false);

  // Preload amount and frequency from the chosen template (both editable after).
  const onTemplateChange = (id: string) => {
    setTemplateId(id);
    const t = templates.find((x) => x.id === id);
    if (t) {
      setAmount(Number(t.default_amount));
      setFrequency(t.frequency);
    }
  };

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!templateId) e.templateId = "Selecciona un tipo.";
    if (amount <= 0) e.amount = "Ingresa un valor mayor que cero.";
    return e;
  }, [templateId, amount]);

  const submit = () => {
    setTouched(true);
    if (Object.keys(errors).length > 0) return;
    onSubmit({ template_id: templateId, amount, period_year: year, period_month: month, frequency });
  };

  const show = (key: string) => (touched ? errors[key] : undefined);

  return (
    <div className="card">
      <div className="card-title">
        <h2>{initial ? "Editar movimiento" : "Registrar movimiento"}</h2>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {templates.length === 0 ? (
        <div className="empty">
          Primero crea al menos un tipo en <strong>Configurar tipos</strong>.
        </div>
      ) : (
        <>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="template">Tipo (plantilla)</label>
              <select
                id="template"
                value={templateId}
                onChange={(e) => onTemplateChange(e.target.value)}
              >
                <option value="">Selecciona…</option>
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {transactionTypeLabels[t.transaction_type]} · {categoryLabel(codeOf(t.category_id))} · {formatConcept(t.name)}
                  </option>
                ))}
              </select>
              {show("templateId") && <span className="field-error">{errors.templateId}</span>}
            </div>

            <div className="field">
              <label htmlFor="tx-amount">Valor</label>
              <CurrencyInput id="tx-amount" value={amount} onChange={setAmount} />
              <span className="hint">Precargado desde la plantilla; puedes cambiarlo.</span>
              {show("amount") && <span className="field-error">{errors.amount}</span>}
            </div>

            <div className="field">
              <label htmlFor="tx-frequency">Periodicidad</label>
              <select
                id="tx-frequency"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as Frequency)}
              >
                {FREQUENCIES.map((f) => (
                  <option key={f} value={f}>
                    {frequencyLabels[f]}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="tx-month">Mes</label>
              <select id="tx-month" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
                {MONTHS.map((m) => (
                  <option key={m} value={m}>
                    {monthLabels[m]}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="tx-year">Año</label>
              <select id="tx-year" value={year} onChange={(e) => setYear(Number(e.target.value))}>
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="row" style={{ marginTop: 18 }}>
            <button className="btn btn-primary" onClick={submit} disabled={submitting}>
              {submitting ? "Guardando…" : "Guardar"}
            </button>
            <button className="btn btn-ghost" onClick={onCancel} disabled={submitting}>
              Cancelar
            </button>
          </div>
        </>
      )}
    </div>
  );
}
