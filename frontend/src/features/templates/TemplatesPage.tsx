import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiErrorMessage } from "../../api/client";
import {
  createTemplate,
  deleteTemplate,
  fetchTemplates,
  updateTemplate,
} from "../../api/templates";
import type { Template, TemplateInput } from "../../domain/types";
import { useCategoryMap } from "../../hooks/useCategoryMap";
import { categoryColor } from "../../lib/colors";
import { formatConcept, formatCurrency } from "../../lib/format";
import { categoryLabel, frequencyLabels, transactionTypeLabels } from "../../i18n/es";
import { TemplateForm } from "./TemplateForm";

export function TemplatesPage() {
  const queryClient = useQueryClient();
  const { codeOf } = useCategoryMap();
  const [editing, setEditing] = useState<Template | null>(null);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const { data: templates = [], isLoading } = useQuery({
    queryKey: ["templates"],
    queryFn: () => fetchTemplates(),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["templates"] });

  const closeForm = () => {
    setCreating(false);
    setEditing(null);
    setFormError(null);
  };

  const saveMutation = useMutation({
    mutationFn: (input: TemplateInput) =>
      editing ? updateTemplate(editing.id, input) : createTemplate(input),
    onSuccess: () => {
      invalidate();
      closeForm();
    },
    onError: (e) => setFormError(apiErrorMessage(e)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteTemplate(id),
    onSuccess: invalidate,
  });

  const showForm = creating || editing !== null;

  return (
    <div>
      <div className="page-header spread">
        <div>
          <h1>Configurar tipos</h1>
          <p>Plantillas reutilizables de ingresos y egresos con su valor y periodicidad.</p>
        </div>
        {!showForm && (
          <button className="btn btn-primary" onClick={() => setCreating(true)}>
            + Nuevo tipo
          </button>
        )}
      </div>

      {showForm && (
        <TemplateForm
          initial={editing}
          submitting={saveMutation.isPending}
          error={formError}
          onSubmit={(input) => saveMutation.mutate(input)}
          onCancel={closeForm}
        />
      )}

      <div className="card" style={{ marginTop: showForm ? 18 : 0 }}>
        {isLoading ? (
          <p className="muted">Cargando…</p>
        ) : templates.length === 0 ? (
          <div className="empty">Aún no has creado ningún tipo. Crea el primero para empezar.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Tipo</th>
                <th>Categoría</th>
                <th>Clasificación</th>
                <th>Periodicidad</th>
                <th className="num">Valor por defecto</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {templates.map((t) => {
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
                    <td className="num">{formatCurrency(t.default_amount)}</td>
                    <td className="num">
                      <button className="btn btn-ghost btn-sm" onClick={() => setEditing(t)}>
                        Editar
                      </button>{" "}
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => {
                          if (confirm(`¿Eliminar el tipo "${t.name}"?`)) deleteMutation.mutate(t.id);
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
