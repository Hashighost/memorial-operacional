"use client";

import { useActionState } from "react";
import { Loader2, Send } from "lucide-react";
import { finalizeChecklist, type FinalizeResult } from "@/app/actions/checklist";

export function FinalizeChecklistButton() {
  const [state, formAction, isPending] = useActionState<
    FinalizeResult | null,
    FormData
  >(finalizeChecklist, null);

  if (state?.ok) {
    return (
      <div
        role="status"
        className="w-full py-3.5 rounded-xl bg-green-50 border border-green-200 text-green-800 text-sm font-semibold text-center"
      >
        Checklist entregue · Aguarda vistoria
      </div>
    );
  }

  return (
    <form action={formAction} className="pt-2 space-y-2">
      <button
        type="submit"
        disabled={isPending}
        className="w-full py-3.5 rounded-xl bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-semibold text-sm shadow-sm inline-flex items-center justify-center gap-2 transition-colors"
      >
        {isPending ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> A entregar...
          </>
        ) : (
          <>
            <Send className="w-4 h-4" /> Finalizar checklist do dia
          </>
        )}
      </button>

      {state?.error && (
        <p role="alert" className="text-sm text-red-600 text-center">
          {state.error}
        </p>
      )}
    </form>
  );
}
