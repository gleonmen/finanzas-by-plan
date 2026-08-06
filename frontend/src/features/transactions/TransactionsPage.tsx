import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiErrorMessage } from "../../api/client";
import {
  createTransaction,
  deleteTransaction,
  fetchTransactions,
  updateTransaction,
} from "../../api/transactions";
import { MONTHS } from "../../domain/enums";
import type { Transaction, TransactionInput } from "../../domain/types";
import { useCategoryMap } from "../../hooks/useCategoryMap";
import { categoryColor } from "../../lib/colors";
import { formatConcept, formatCurrency } from "../../lib/format";
import { categoryLabel, frequencyLabels, monthLabels, transactionTypeLabels } from "../../i18n/es";
import { TransactionForm } from "./TransactionForm";

const currentDate = new Date();
const currentYear = currentDate.getFullYear();
const YEARS = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];

export function TransactionsPage() {
  const queryClient = useQueryClient();
  const { codeOf } = useCategoryMap();
  const [year, setYear] = useState(currentYear);
  const [month, setMonth] = useState(currentDate.getMonth() + 1);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ["transactions", year, month],
    queryFn: () => fetchTransactions({ year, month }),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["transactions"] });

  const closeForm = () => {
    setCreating(false);
    setEditing(null);
    setFormError(null);
  };

  const saveMutation = useMutation({
    mutationFn: (input: TransactionInput) =>
      editing ? updateTransaction(editing.id, input) : createTransaction(input),
    onSuccess: () => {
      invalidate();
      closeForm();
    },
    onError: (e) => setFormError(apiErrorMessage(e)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteTransaction(id),
    onSuccess: invalidate,
  });

  const showForm = creating || editing !== null;
  const total = (type: "INCOME" | "EXPENSE") =>
    transactions
      .filter((t) => t.transaction_type === type)
      .reduce((acc, t) => acc + Number(t.amount), 0);

  return (
    <div>
      <div className="page-header spread">
        <div>
          <h1>Movimientos</h1>
          <p>Registra tus ingresos y egresos del mes.</p>
        </div>
        {!showForm && (
          <button className="btn btn-primary" onClick={() => setCreating(true)}>
            + Registrar movimiento
          </button>
        )}
      </div>

      {showForm && (
        <div style={{ marginBottom: 18 }}>
          <TransactionForm
            initial={editing}
            defaultYear={year}
            defaultMonth={month}
            submitting={saveMutation.isPending}
            error={formError}
            onSubmit={(input) => saveMutation.mutate(input)}
            onCancel={closeForm}
          />
        </div>
      )}

      <div className="filters">
        <div className="field">
          <label htmlFor="filter-month">Mes</label>
          <select id="filter-month" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
            {MONTHS.map((m) => (
              <option key={m} value={m}>
                {monthLabels[m]}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="filter-year">Año</label>
          <select id="filter-year" value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="stats" style={{ marginBottom: 18 }}>
        <div className="stat">
          <div className="stat-label">Ingresos del mes</div>
          <div className="stat-value income">{formatCurrency(total("INCOME"))}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Egresos del mes</div>
          <div className="stat-value expense">{formatCurrency(total("EXPENSE"))}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Balance</div>
          <div className="stat-value">{formatCurrency(total("INCOME") - total("EXPENSE"))}</div>
        </div>
      </div>

      <div className="card">
        {isLoading ? (
          <p className="muted">Cargando…</p>
        ) : transactions.length === 0 ? (
          <div className="empty">No hay movimientos en {monthLabels[month]} de {year}.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Tipo</th>
                <th>Categoría</th>
                <th>Clasificación</th>
                <th>Periodicidad</th>
                <th className="num">Valor</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => {
                const code = codeOf(t.category_id);
                return (
                  <tr key={t.id}>
                    <td>{formatConcept(t.name)}</td>
                    <td>
                      <span className={`badge badge-${t.transaction_type.toLowerCase()}`}>
                        {transactionTypeLabels[t.transaction_type]}
                      </span>
                    </td>
                    <td>
                      <span className="row" style={{ gap: 8 }}>
                        <span className="dot" style={{ background: categoryColor(code) }} />
                        {categoryLabel(code)}
                      </span>
                    </td>
                    <td>
                      {t.is_essential === null ? (
                        <span className="muted">—</span>
                      ) : t.is_essential ? (
                        <span className="badge badge-essential">Esencial</span>
                      ) : (
                        <span className="badge badge-non-essential">No esencial</span>
                      )}
                    </td>
                    <td>{frequencyLabels[t.frequency]}</td>
                    <td className="num">{formatCurrency(t.amount)}</td>
                    <td className="num">
                      <button className="btn btn-ghost btn-sm" onClick={() => setEditing(t)}>
                        Editar
                      </button>{" "}
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => {
                          if (confirm(`¿Eliminar "${t.name}"?`)) deleteMutation.mutate(t.id);
                        }}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
