"use client";

import { useEffect, useState, useTransition } from "react";
import { Check, Loader2 } from "lucide-react";
import { toggleProcedure } from "@/app/actions/checklist";

type ProcedureItem = {
  id: string;
  description: string;
  title: string | null;
  order: number;
  status: string;
  recordId?: string;
};

type Section = {
  section: string;
  procedures: ProcedureItem[];
};

export function ProcedureChecklist({
  executionId,
  sections,
  readOnly = false,
}: {
  executionId: string;
  sections: Section[];
  readOnly?: boolean;
}) {
  const [items, setItems] = useState(sections);
  const [isPending, startTransition] = useTransition();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Sincronizar quando o servidor envia novas secções
  // (ex.: navegação de volta para a página com dados já alterados)
  useEffect(() => {
    setItems(sections);
  }, [sections]);

  function handleToggle(procedureId: string, currentStatus: string) {
    if (isPending || readOnly) return;

    const newStatus = currentStatus === "COMPLETED" ? "PENDING" : "COMPLETED";
    setError(null);
    setPendingId(procedureId);

    // Actualização optimista
    setItems((prev) =>
      prev.map((sec) => ({
        ...sec,
        procedures: sec.procedures.map((p) =>
          p.id === procedureId ? { ...p, status: newStatus } : p
        ),
      }))
    );

    startTransition(async () => {
      try {
        const result = await toggleProcedure({
          executionId,
          procedureId,
          newStatus: newStatus as "PENDING" | "COMPLETED",
        });

        if (!result.ok) {
          throw new Error(result.error);
        }
      } catch (e) {
        // Reverter em caso de erro
        setItems((prev) =>
          prev.map((sec) => ({
            ...sec,
            procedures: sec.procedures.map((p) =>
              p.id === procedureId ? { ...p, status: currentStatus } : p
            ),
          }))
        );
        setError(
          e instanceof Error ? e.message : "Não foi possível guardar. Tente novamente."
        );
      } finally {
        setPendingId(null);
      }
    });
  }

  return (
    <div className="space-y-5">
      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {items.map((sec) => (
        <div key={sec.section}>
          {sec.section !== "Geral" && (
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 px-1">
              {sec.section}
              {sec.procedures[0]?.title && (
                <span className="normal-case font-medium text-slate-600">
                  {" "}
                  · {sec.procedures[0].title}
                </span>
              )}
            </h3>
          )}

          <div className="space-y-2">
            {sec.procedures.map((proc) => {
              const isDone = proc.status === "COMPLETED";
              const isLoading = pendingId === proc.id;
              return (
                <button
                  key={proc.id}
                  type="button"
                  aria-pressed={isDone}
                  disabled={readOnly}
                  onClick={() => handleToggle(proc.id, proc.status)}
                  className={`w-full text-left flex items-start gap-3 p-3.5 rounded-xl border transition-all active:scale-[0.99] disabled:cursor-default ${
                    isDone
                      ? "bg-green-50 border-green-200"
                      : "bg-white border-slate-200 hover:border-blue-300"
                  } ${isLoading ? "opacity-70" : ""}`}
                >
                  <div
                    className={`mt-0.5 w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isDone
                        ? "bg-green-500 border-green-500 text-white"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {isLoading ? (
                      <Loader2
                        className="w-4 h-4 animate-spin text-blue-600"
                        aria-label="A guardar"
                      />
                    ) : (
                      isDone && <Check className="w-4 h-4" strokeWidth={3} />
                    )}
                  </div>
                  <p
                    className={`text-sm leading-snug ${
                      isDone ? "text-green-900" : "text-slate-800"
                    }`}
                  >
                    {proc.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
