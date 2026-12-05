import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatDate, formatDateTime } from "@/lib/utils";
import Link from "next/link";
import { Check, AlertCircle, FileText, Printer } from "lucide-react";
import { generateChecklistPdf } from "@/app/operador/historico/actions";

export default async function HistoricoDetalhePage({
  params,
}: {
  params: Promise<{ executionId: string }>;
}) {
  const { executionId } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const execution = await prisma.checklistExecution.findUnique({
    where: { id: executionId },
    include: {
      operator: { select: { id: true, name: true, username: true } },
      procedureRecords: {
        include: { procedure: { select: { id: true, title: true, description: true, order: true, areaId: true } } },
        orderBy: [{ procedure: { order: "asc" } }],
      },
      occurrences: {
        orderBy: { createdAt: "desc" },
      },
      inspections: {
        orderBy: { createdAt: "desc" },
        take: 1,
        include: { admin: { select: { name: true, username: true } } },
      },
    },
  });

  if (!execution) {
    redirect("/operador/historico");
  }

  // Garantir que o operador só vê as suas próprias checklists
  if (session.user.role !== "ADMIN" && execution.operatorId !== session.user.id) {
    redirect("/operador/historico");
  }

  const total = execution.procedureRecords.length;
  const completed = execution.procedureRecords.filter(
    (r) => r.status === "COMPLETED"
  ).length;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  const statusLabel: Record<string, string> = {
    NOT_STARTED: "Não iniciada",
    IN_PROGRESS: "Em execução",
    COMPLETED_BY_OPERATOR: "Concluída pelo operador",
    AWAITING_INSPECTION: "Aguardando vistoria",
    APPROVED: "Aprovada",
    NEEDS_CORRECTION: "Correções solicitadas",
    WITH_OCCURRENCE: "Com ocorrência",
  };

  return (
    <div className="px-4 py-5 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Detalhes da checklist
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {formatDate(execution.date)} ·
            {execution.operator.name} ({execution.operator.username})
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            onClick={() => generateChecklistPdf(executionId)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-800 hover:bg-blue-900 text-white text-sm font-medium transition-colors"
          >
            <FileText className="w-4 h-4" /> Exportar PDF
          </button>
          <Link
            href="/operador/historico"
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            <Printer className="w-4 h-4" /> Voltar
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
          <p className="text-xs text-slate-500 uppercase tracking-wide">Progresso</p>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-3xl font-bold text-slate-900">{progress}%</span>
            <span className="text-sm text-slate-500">concluído</span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden mt-3">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {completed} / {total} procedimentos
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
          <p className="text-xs text-slate-500 uppercase tracking-wide">Estado</p>
          <p className="text-sm font-medium text-slate-900 mt-2">
            {statusLabel[execution.status] ?? execution.status}
          </p>
          {execution.inspections[0] && (
            <div className="mt-3 p-2 rounded-lg bg-slate-50 border border-slate-100">
              <p className="text-xs text-slate-500 uppercase tracking-wide">Vistoria</p>
              <p className="text-sm text-slate-900 font-medium">
                {execution.inspections[0].result}
              </p>
              {execution.inspections[0].observations && (
                <p className="text-xs text-slate-600 mt-1">
                  {execution.inspections[0].observations}
                </p>
              )}
              <p className="text-xs text-slate-500 mt-1">
                Por {execution.inspections[0].admin?.name ?? "—"} ·
                {formatDateTime(execution.inspections[0].createdAt)}
              </p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
          <p className="text-xs text-slate-500 uppercase tracking-wide">Ocorrências</p>
          <p className="text-sm font-medium text-slate-900 mt-2">
            {execution.occurrences.length}
          </p>
          <p className="text-xs text-slate-500">
            {execution.occurrences.filter((o) => o.status === "OPEN").length} aberta(s)
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
        <h2 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
          <FileText className="w-4 h-4 text-slate-500" />
          Procedimentos
        </h2>
        <div className="space-y-2">
          {execution.procedureRecords.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-4">
              Nenhum procedimento registado.
            </p>
          ) : (
            execution.procedureRecords.map((r) => {
              const isDone = r.status === "COMPLETED";
              return (
                <div
                  key={r.id}
                  className={`flex items-center gap-3 p-2 rounded-lg border ${
                    isDone
                      ? "bg-green-50 border-green-200"
                      : "bg-white border-slate-200"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isDone
                        ? "bg-green-500 border-green-500 text-white"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {isDone ? (
                      <Check className="w-2.5 h-2.5" strokeWidth={3} />
                    ) : (
                      r.status === "FAILED" ? (
                        <AlertCircle className="w-2.5 h-2.5 text-red-600" />
                      ) : null
                    )}
                  </div>
                  <p className="text-sm text-slate-800 flex-1 min-w-0">
                    {r.procedure.description}
                  </p>
                  <span className="text-xs text-slate-400">
                    {r.status}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
