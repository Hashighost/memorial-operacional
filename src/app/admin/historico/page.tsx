import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatDate, formatDateTime } from "@/lib/utils";
import Link from "next/link";
import { Clock, CheckCircle2, AlertCircle, Archive, Users } from "lucide-react";

const STATUS_LABEL: Record<string, { label: string; color: string }> = {
  NOT_STARTED: { label: "Não iniciada", color: "text-slate-500" },
  IN_PROGRESS: { label: "Em execução", color: "text-blue-600" },
  COMPLETED_BY_OPERATOR: { label: "Concluída pelo operador", color: "text-green-600" },
  AWAITING_INSPECTION: { label: "Aguardando vistoria", color: "text-amber-600" },
  APPROVED: { label: "Aprovada", color: "text-green-700" },
  NEEDS_CORRECTION: { label: "Correções solicitadas", color: "text-amber-700" },
  WITH_OCCURRENCE: { label: "Com ocorrência", color: "text-red-600" },
};

export default async function AdminHistoricoPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/operador");

  const executions = await prisma.checklistExecution.findMany({
    include: {
      operator: { select: { id: true, name: true, username: true } },
      _count: {
        select: { procedureRecords: true, occurrences: true },
      },
      procedureRecords: {
        select: { status: true },
      },
      inspections: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { date: "desc" },
  });

  const historico = executions.map((e) => {
    const total = e.procedureRecords.length;
    const completed = e.procedureRecords.filter(
      (r) => r.status === "COMPLETED"
    ).length;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    const statusInfo = STATUS_LABEL[e.status] ?? STATUS_LABEL.NOT_STARTED;
    return {
      id: e.id,
      date: e.date,
      status: e.status,
      progress,
      total,
      completed,
      occurrencesCount: e._count.occurrences,
      inspection: e.inspections[0],
      operatorName: e.operator.name,
      operatorUsername: e.operator.username,
      statusInfo,
    };
  });

  return (
    <div className="px-4 py-5 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-600" />
          Histórico geral de checklists
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Consulte todas as checklists executadas por todos os operadores.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
        {historico.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-slate-500">
              Nenhuma checklist registada ainda.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {historico.map((h) => (
              <div
                key={h.id}
                className="flex items-center justify-between gap-3 p-3 rounded-lg border border-slate-100 bg-slate-50 hover:bg-slate-100 transition-colors"
              >
                <Link
                  href={`/admin/historico/${h.id}`}
                  className="flex items-center gap-3 flex-1 min-w-0"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                    {h.status === "APPROVED" ? (
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                    ) : h.status === "NEEDS_CORRECTION" ? (
                      <AlertCircle className="w-4 h-4 text-amber-600" />
                    ) : (
                      <Clock className="w-4 h-4 text-slate-500" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900">
                      {formatDate(h.date)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {h.operatorName} ({h.operatorUsername}) ·
                      {h.completed} / {h.total} procedimentos ·
                      {h.progress}%
                    </p>
                  </div>
                </Link>
                <div className="text-right">
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-xs font-medium border ${h.statusInfo.color.replace("text-", "border-")}/20 ${h.statusInfo.color}`}
                  >
                    {h.statusInfo.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
