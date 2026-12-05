import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";
import { InspectChecklistButton } from "@/components/admin/InspectChecklistButton";
import { Clock, CheckCircle2, AlertCircle, ChevronRight } from "lucide-react";

const STATUS_LABEL: Record<string, { label: string; color: string }> = {
  AWAITING_INSPECTION: { label: "Aguardando vistoria", color: "text-amber-700" },
  APPROVED: { label: "Aprovada", color: "text-green-700" },
  NEEDS_CORRECTION: { label: "Correções solicitadas", color: "text-amber-600" },
};

export default async function InspectionsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/operador");

  const pending = await prisma.checklistExecution.findMany({
    where: { status: "AWAITING_INSPECTION" },
    include: {
      operator: { select: { id: true, name: true, username: true } },
      inspections: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { date: "asc" },
  });

  const inspected = await prisma.checklistExecution.findMany({
    where: {
      status: { in: ["APPROVED", "NEEDS_CORRECTION"] },
    },
    include: {
      operator: { select: { id: true, name: true, username: true } },
      inspections: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { verifiedAt: "desc" },
    take: 20,
  });

  return (
    <div className="px-4 py-5 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-blue-600" />
          Vistorias
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Revise as checklists entregues pelos operadores e aprove, rejeite ou
          solicite correcções.
        </p>
      </div>

      {pending.length > 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">
            Pendentes de vistoria
          </h2>
          <div className="space-y-3">
            {pending.map((e) => (
              <div
                key={e.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg border border-amber-100 bg-amber-50"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900">
                    {e.operator.name} ({e.operator.username})
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {formatDateTime(e.date)} ·
                    <span className={`text-xs font-medium ${STATUS_LABEL[e.status].color}`}>
                      {STATUS_LABEL[e.status].label}
                    </span>
                  </p>
                </div>
                <div className="flex gap-2">
                  <InspectChecklistButton executionId={e.id} />
                  <button
                    className="px-3 py-1.5 rounded-lg text-xs text-slate-600 border border-slate-200 hover:bg-slate-100 transition-colors"
                  >
                    Ver detalhes <ChevronRight className="w-3 h-3 ml-1" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 text-center">
          <p className="text-sm text-slate-500">
            Não há checklists aguardando vistoria no momento.
          </p>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
        <h2 className="text-sm font-semibold text-slate-700 mb-4">
          Vistorias recentes
        </h2>
        <div className="space-y-3">
          {inspected.length > 0 ? (
            inspected.map((e) => {
              const insp = e.inspections[0];
              const statusInfo =
                STATUS_LABEL[e.status] ??
                STATUS_LABEL.APPROVED;
              return (
                <div
                  key={e.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg border border-slate-100 bg-slate-50"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900">
                      {e.operator.name} ({e.operator.username})
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {formatDateTime(e.date)} ·
                      <span className={`text-xs font-medium ${statusInfo.color}`}>
                        {statusInfo.label}
                      </span>
                    </p>
                    {insp?.observations && (
                      <p className="text-xs text-slate-600 mt-1">
                        Observação: {insp.observations}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-sm text-slate-500">
              Nenhuma vistoria registada ainda.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
