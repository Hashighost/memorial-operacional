"use client";

import { useActionState, useState } from "react";
import { deleteOperator, type OperatorResult } from "@/app/admin/operadores/actions";
import { Trash2, Loader2 } from "lucide-react";

type DeleteOperatorButtonProps = {
  operatorId: string;
  username: string;
};

export function DeleteOperatorButton({
  operatorId,
  username,
}: DeleteOperatorButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-1">
      <button
        onClick={() => setOpen(true)}
        className="px-2.5 py-1.5 rounded-lg text-xs text-rose-600 hover:bg-rose-50 transition-colors"
        aria-label={`Eliminar operador ${username}`}
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>

      {open && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-4 w-full max-w-xs z-50">
          <h3 className="text-sm font-semibold text-slate-900 mb-1">
            Eliminar operador
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Tem a certeza que deseja eliminar o operador{" "}
            <strong>{username}</strong>? Esta ação não pode ser desfeita.
          </p>
          <DeleteActions operatorId={operatorId} onClose={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
}

function DeleteActions({
  operatorId,
  onClose,
}: {
  operatorId: string;
  onClose: () => void;
}) {
  const [state, formAction, isPending] = useActionState<
    OperatorResult | null,
    FormData
  >(deleteOperatorAction, null);

  async function deleteAction(
    _prev: OperatorResult | null,
    formData: FormData
  ): Promise<OperatorResult> {
    return deleteOperator({ operatorId });
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => {
          const fd = new FormData();
          formAction(fd);
        }}
        disabled={isPending}
        className="w-full py-2.5 rounded-lg text-white font-medium bg-rose-600 hover:bg-rose-700 disabled:opacity-60 transition-colors"
      >
        {isPending ? (
          <Loader2 className="w-4 h-4 animate-spin mr-2" />
        ) : (
          <Trash2 className="w-4 h-4 mr-2" />
        )}
        Eliminar
      </button>

      {state?.ok && (
        <div className="py-2 rounded-lg bg-green-50 border border-green-200 text-green-800 text-xs font-semibold text-center">
          Operador eliminado com sucesso.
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

async function deleteOperatorAction(
  _prev: OperatorResult | null,
  _formData: FormData
): Promise<OperatorResult> {
  throw new Error("This should not be called directly");
}
