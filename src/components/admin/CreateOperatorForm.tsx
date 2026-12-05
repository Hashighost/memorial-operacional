"use client";

import { useActionState, useState } from "react";
import { createOperator, type OperatorResult } from "@/app/admin/operadores/actions";

export function CreateOperatorForm() {
  const [state, formAction, isPending] = useActionState<
    OperatorResult | null,
    FormData
  >(createOperatorAction, null);
  const [open, setOpen] = useState(false);

  if (state?.ok) {
    return (
      <div
        role="status"
        className="w-full py-3 rounded-xl bg-green-50 border border-green-200 text-green-800 text-sm font-semibold text-center mb-4"
      >
        Operador criado com sucesso.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <button
        onClick={() => setOpen(true)}
        className="w-full md:w-auto flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 hover:bg-slate-50 transition-colors"
      >
        <span className="text-blue-600">+</span> Criar novo operador
      </button>

      {open && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">
            Novo operador
          </h3>
          <form action={formAction} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nome completo *
              </label>
              <input
                name="name"
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                placeholder="Ex: Técnico Operacional 2"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nome de utilizador *
              </label>
              <input
                name="username"
                required
                autoComplete="username"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                placeholder="Ex: operador2"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Palavra-passe *
              </label>
              <input
                name="password"
                type="password"
                required
                minLength={6}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                placeholder="••••••••"
              />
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
                {isPending ? "A criar…" : "Criar operador"}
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

async function createOperatorAction(
  _prev: OperatorResult | null,
  formData: FormData
): Promise<OperatorResult> {
  return createOperator({
    name: (formData.get("name") as string) ?? "",
    username: (formData.get("username") as string) ?? "",
    password: (formData.get("password") as string) ?? "",
  });
}
