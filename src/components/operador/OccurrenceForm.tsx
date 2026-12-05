"use client";

import { useActionState, useState } from "react";
import { createOccurrence, type OccurrenceResult } from "@/app/operador/ocorrencias/actions";
import type { Area } from "@prisma/client";

type OccurrenceFormProps = {
  areas: Area[];
};

export function OccurrenceForm({ areas }: OccurrenceFormProps) {
  async function occurrenceAction(
    _prevState: OccurrenceResult | null,
    formData: FormData
  ): Promise<OccurrenceResult> {
    return createOccurrence({
      description: (formData.get("description") as string) ?? "",
      equipment: (formData.get("equipment") as string) || null,
      areaId: (formData.get("areaId") as string) || null,
      executionId: (formData.get("executionId") as string) || null,
    });
  }

  const [state, formAction, isPending] = useActionState<
    OccurrenceResult | null,
    FormData
  >(occurrenceAction, null);
  const [open, setOpen] = useState(false);

  if (state?.ok) {
    return (
      <div
        role="status"
        className="w-full py-3 rounded-xl bg-green-50 border border-green-200 text-green-800 text-sm font-semibold text-center"
      >
        Ocorrência registada com sucesso.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <button
        onClick={() => setOpen(true)}
        className="w-full md:w-auto flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 hover:bg-slate-50 transition-colors"
      >
        <span className="text-amber-500">+</span> Reportar ocorrência
      </button>

      {open && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <form action={formAction} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Descrição *
              </label>
              <textarea
                name="description"
                rows={3}
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                placeholder="Ex: Prisma 4 não acende…"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Equipamento
              </label>
              <input
                name="equipment"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                placeholder="Ex: Display 55 polegadas"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Área
              </label>
              <select
                name="areaId"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              >
                <option value="">Selecione uma área</option>
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.code} — {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end sm:justify-between">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-4 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="px-4 py-2 rounded-lg bg-blue-800 hover:bg-blue-900 disabled:opacity-60 text-white text-sm font-medium transition-colors"
              >
                {isPending ? "A registar…" : "Registar"}
              </button>
            </div>

            {state?.error && (
              <p role="alert" className="text-sm text-red-600 mt-2">
                {state.error}
              </p>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
