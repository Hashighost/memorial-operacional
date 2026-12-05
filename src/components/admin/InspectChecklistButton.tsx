"use client";

import { useActionState, useState } from "react";
import { inspectChecklist, type InspectionResult } from "@/app/admin/inspecoes/actions";
import { Check, AlertCircle, Loader2 } from "lucide-react";

type InspectChecklistButtonProps = {
  executionId: string;
};

export function InspectChecklistButton({ executionId }: InspectChecklistButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-2">
      <button
        onClick={() => setOpen(true)}
        className="w-full px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors"
      >
        Vistar checklist
      </button>

      {open && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-4 w-full max-w-xs z-50">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">
            Resultado da vistoria
          </h3>
          <InspectionActions executionId={executionId} onClose={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
}

function InspectionActions({
  executionId,
  onClose,
}: {
  executionId: string;
  onClose: () => void;
}) {
  const [state, formAction, isPending] = useActionState<
    InspectionResult | null,
    FormData
  >(inspectAction, null);

  async function inspectAction(
    _prev: InspectionResult | null,
    formData: FormData
  ): Promise<InspectionResult> {
    return inspectChecklist({
      executionId,
      result: (formData.get("result") as string) as
        | "APPROVED"
        | "REJECTED"
        | "NEEDS_CORRECTION",
      observations: (formData.get("observations") as string) || null,
    });
  }

  const actions: {
    label: string;
    value: "APPROVED" | "REJECTED" | "NEEDS_CORRECTION";
    color: string;
    hover: string;
    icon: typeof Check | typeof AlertCircle;
  }[] = [
    {
      label: "Aprovar",
      value: "APPROVED",
      color: "bg-emerald-50 text-emerald-700 border-emerald-200",
      hover: "hover:bg-emerald-100",
      icon: Check,
    },
    {
      label: "Rejeitar",
      value: "REJECTED",
      color: "bg-rose-50 text-rose-700 border-rose-200",
      hover: "hover:bg-rose-100",
      icon: AlertCircle,
    },
    {
      label: "Solicitar correcção",
      value: "NEEDS_CORRECTION",
      color: "bg-amber-50 text-amber-700 border-amber-200",
      hover: "hover:bg-amber-100",
      icon: AlertCircle,
    },
  ];

  return (
    <div className="space-y-2">
      {actions.map((a) => (
        <button
          key={a.value}
          type="button"
          onClick={() => {
            const fd = new FormData();
            fd.append("result", a.value);
            formAction(fd);
          }}
          disabled={isPending}
          className={`w-full py-2 rounded-lg text-sm font-medium border transition-colors ${a.color} ${a.hover} disabled:opacity-60`}
        >
          {isPending ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <a.icon className="w-4 h-4 mr-2" />
          )}
          {a.label}
        </button>
      ))}

      {state?.ok && (
        <div className="py-2 rounded-lg bg-green-50 border border-green-200 text-green-800 text-xs font-semibold text-center">
          Vistoria registada com sucesso.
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
