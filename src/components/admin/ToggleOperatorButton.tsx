"use client";

import { useActionState, useState } from "react";
import { toggleOperatorActive, type OperatorResult } from "@/app/admin/operadores/actions";
import { Check, AlertTriangle, Loader2, Eye, EyeOff } from "lucide-react";

type ToggleOperatorButtonProps = {
  operatorId: string;
  active: boolean;
  username: string;
};

export function ToggleOperatorButton({
  operatorId,
  active,
  username,
}: ToggleOperatorButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-1">
      <button
        onClick={() => setOpen(true)}
        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
          active
            ? "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
            : "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
        }`}
      >
        {active ? (
          <>
            <EyeOff className="w-3 h-3 mr-1" /> Desactivar
          </>
        ) : (
          <>
            <Eye className="w-3 h-3 mr-1" /> Activar
          </>
        )}
      </button>

      {open && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-4 w-full max-w-xs z-50">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">
            {active ? "Desactivar operador" : "Activar operador"}
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            {active
              ? "O operador não poderá fazer login enquanto estiver desactivado."
              : "O operador voltará a ter acesso ao sistema."}
          </p>
          <ToggleActions operatorId={operatorId} active={active} onClose={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
}

function ToggleActions({
  operatorId,
  active,
  onClose,
}: {
  operatorId: string;
  active: boolean;
  onClose: () => void;
}) {
  const [state, formAction, isPending] = useActionState<
    OperatorResult | null,
    FormData
  >(toggleAction, null);

  async function toggleAction(
    _prev: OperatorResult | null,
    formData: FormData
  ): Promise<OperatorResult> {
    return toggleOperatorActive({
      operatorId,
      active: formData.get("active") === "true",
    });
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => {
          const fd = new FormData();
          fd.append("active", String(!active));
          formAction(fd);
        }}
        disabled={isPending}
        className={`w-full py-2.5 rounded-lg text-white font-medium transition-colors ${
          active
            ? "bg-rose-600 hover:bg-rose-700 disabled:opacity-60"
            : "bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60"
        }`}
      >
        {isPending ? (
          <Loader2 className="w-4 h-4 animate-spin mr-2" />
        ) : (
          active ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />
        )}
        {active ? "Desactivar" : "Activar"}
      </button>

      {state?.ok && (
        <div className="py-2 rounded-lg bg-green-50 border border-green-200 text-green-800 text-xs font-semibold text-center">
          Operador actualizado com sucesso.
        </div>
      )}

      {state?.error && (
        <div className="py-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold text-center">
          {state.error}
        </div>
      )}

      <button
        type="button"
        onClick={onClose}
        className="w-full py-2 rounded-lg text-sm text-slate-600 border border-slate-200 hover:bg-slate-100 transition-colors"
      >
        Cancelar
      </button>
    </div>
  );
}
