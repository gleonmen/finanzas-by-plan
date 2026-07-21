import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchCategories } from "../../api/categories";
import { CurrencyInput } from "../../components/CurrencyInput";
import type { Frequency, TransactionType } from "../../domain/enums";
import { FREQUENCIES } from "../../domain/enums";
import type { Template, TemplateInput } from "../../domain/types";
import { categoryLabel, frequencyLabels, transactionTypeLabels } from "../../i18n/es";

interface Props {
  initial?: Template | null;
  onSubmit: (input: TemplateInput) => void;
  onCancel: () => void;
  submitting: boolean;
  error?: string | null;
}

const NAME_MAX = 159;

export function TemplateForm({ initial, onSubmit, onCancel, submitting, error }: Props) {
  const [type, setType] = useState<TransactionType>(initial?.transaction_type ?? "EXPENSE");
  const [categoryId, setCategoryId] = useState<string>(initial?.category_id ?? "");
  const [name, setName] = useState<string>(initial?.name ?? "");
  const [isEssential, setIsEssential] = useState<boolean | null>(initial?.is_essential ?? null);
  const [frequency, setFrequency] = useState<Frequency>(initial?.frequency ?? "MONTHLY");
  const [amount, setAmount] = useState<number>(initial ? Number(initial.default_amount) : 0);
  const [touched, setTouched] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ["categories", type],
    queryFn: () => fetchCategories(type),
  });

  // Reset dependent fields when switching income <-> expense.
  useEffect(() => {
    if (!categories.some((c) => c.id === categoryId)) setCategoryId("");
    if (type === "INCOME") setIsEssential(null);
  }, [type, categories]); // eslint-disable-line react-hooks/exhaustive-deps

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!categoryId) e.categoryId = "Selecciona una categoría.";
    if (!name.trim()) e.name = "El nombre es obligatorio.";
    if (name.length > NAME_MAX) e.name = `Máximo ${NAME_MAX} caracteres.`;
    if (amount <= 0) e.amount = "Ingresa un valor mayor que cero.";
    if (type === "EXPENSE" && isEssential === null) e.isEssential = "Indica si es esencial.";
    return e;
  }, [categoryId, name, amount, type, isEssential]);

  const submit = () => {
    setTouched(true);
    if (Object.keys(errors).length > 0) return;
    onSubmit({
      transaction_type: type,
      category_id: categoryId,
      name: name.trim(),
      default_amount: amount,
      frequency,
      is_essential: type === "EXPENSE" ? isEssential : null,
    });
  };

  const show = (key: string) => (touched ? errors[key] : undefined);

  return (
    <div className="card">
      <div className="card-title">
        <h2>{initial ? "Editar tipo" : "Nuevo tipo"}</h2>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="form-grid">
        <div className="field">
          <label>Tipo</label>
          <div className="segmented">
            {(["EXPENSE", "INCOME"] as TransactionType[]).map((t) => (
              <button
                key={t}
                type="button"
                className={type === t ? "active" : ""}
                onClick={() => setType(t)}
              >
                {transactionTypeLabels[t]}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label htmlFor="category">Categoría</label>
          <select id="category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">Selecciona…</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {categoryLabel(c.code)}
              </option>
            ))}
          </select>
          {show("categoryId") && <span className="field-error">{errors.categoryId}</span>}
        </div>

        <div className="field">
          <label htmlFor="name">Nombre / descripción</label>
          <input
            id="name"
            maxLength={NAME_MAX}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Netflix, Seguro auto…"
          />
          <span className="hint">
            {name.length}/{NAME_MAX}
          </span>
          {show("name") && <span className="field-error">{errors.name}</span>}
        </div>

        {type === "EXPENSE" && (
          <div className="field">
            <label>Clasificación</label>
            <div className="segmented">
              <button
                type="button"
                className={isEssential === true ? "active" : ""}
                onClick={() => setIsEssential(true)}
              >
                Esencial
              </button>
              <button
                type="button"
                className={isEssential === false ? "active" : ""}
                onClick={() => setIsEssential(false)}
              >
                No esencial
              </button>
            </div>
            {show("isEssential") && <span className="field-error">{errors.isEssential}</span>}
          </div>
        )}

        <div className="field">
          <label htmlFor="frequency">Periodicidad</label>
          <select
            id="frequency"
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
          <label htmlFor="amount">Valor por defecto</label>
          <CurrencyInput id="amount" value={amount} onChange={setAmount} />
          {show("amount") && <span className="field-error">{errors.amount}</span>}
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
    </div>
  );
}
