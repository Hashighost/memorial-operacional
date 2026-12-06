import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import {
  Users,
  ClipboardList,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";

export default async function AdminDashboardPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/login");
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    totalOperators,
    activeOperators,
    checklistsToday,
    completedToday,
    openOccurrences,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "OPERATOR" } }),
    prisma.user.count({ where: { role: "OPERATOR", active: true } }),
    prisma.checklistExecution.count({
      where: { date: today },
    }),
    prisma.checklistExecution.count({
      where: {
        date: today,
        status: {
          in: ["COMPLETED_BY_OPERATOR", "AWAITING_INSPECTION", "APPROVED"],
        },
      },
    }),
    prisma.occurrence.count({
      where: { status: { in: ["OPEN", "UNDER_REVIEW", "IN_RESOLUTION"] } },
    }),
  ]);

  // Progresso por operador hoje
  const operatorExecutions = await prisma.checklistExecution.findMany({
    where: { date: today },
    include: {
      operator: { select: { id: true, name: true, username: true } },
      procedureRecords: { select: { status: true } },
    },
  });

  const operatorProgress = operatorExecutions.map((e) => {
    const total = e.procedureRecords.length;
    const completed = e.procedureRecords.filter(
      (r) => r.status === "COMPLETED"
    ).length;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    return {
      executionId: e.id,
      operatorId: e.operator.id,
      name: e.operator.name,
      username: e.operator.username,
      total,
      completed,
      progress,
      status: e.status,
    };
  });

  const STATUS_COLOR: Record<string, { label: string; text: string; border: string; iconClass: string }> = {
    NOT_STARTED: { label: "Não iniciada", text: "text-slate-600", border: "border-slate-200", iconClass: "" },
    IN_PROGRESS: { label: "Em execução", text: "text-blue-600", border: "border-blue-200", iconClass: "" },
    COMPLETED_BY_OPERATOR: { label: "Concluída pelo operador", text: "text-green-600", border: "border-green-200", iconClass: "" },
    AWAITING_INSPECTION: { label: "Aguardando vistoria", text: "text-amber-600", border: "border-amber-200", iconClass: "" },
    APPROVED: { label: "Aprovada", text: "text-green-700", border: "border-green-200", iconClass: "" },
    NEEDS_CORRECTION: { label: "Correções solicitadas", text: "text-amber-700", border: "border-amber-200", iconClass: "" },
    WITH_OCCURRENCE: { label: "Com ocorrência", text: "text-red-600", border: "border-red-200", iconClass: "" },
  };

  const cards = [
    {
      label: "Operadores registados",
      value: totalOperators,
      icon: Users,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Operadores activos",
      value: activeOperators,
      icon: Users,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Checklists iniciadas hoje",
      value: checklistsToday,
      icon: ClipboardList,
      color: "bg-indigo-50 text-indigo-700",
    },
    {
      label: "Concluídas hoje",
      value: completedToday,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-700",
    },
    {
      label: "Pendentes de vistoria",
      value: checklistsToday - completedToday,
      icon: Clock,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Ocorrências abertas",
      value: openOccurrences,
      icon: AlertTriangle,
      color: "bg-red-50 text-red-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Dashboard</h2>
        <p className="text-sm text-slate-500 mt-1">
          Visão geral das operações do Memorial
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">{card.label}</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">
                  {card.value}
                </p>
              </div>
              <div className={`p-2.5 rounded-lg ${card.color}`}>
                <card.icon className="w-5 h-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h3 className="font-semibold text-slate-800 mb-2">
          Progresso dos operadores hoje
        </h3>
        <p className="text-sm text-slate-500 mb-4">
          Checklists iniciadas e seu estado de conclusão.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="text-xs text-slate-500 border-b border-slate-200">
                <th className="pb-3 font-semibold text-slate-900">Operador</th>
                <th className="pb-3 font-semibold text-slate-900 text-right">Progresso</th>
                <th className="pb-3 font-semibold text-slate-900 text-right">Concluídos</th>
                <th className="pb-3 font-semibold text-slate-900 text-right">Estado</th>
                <th className="pb-3 font-semibold text-slate-900 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {operatorProgress.map((row) => (
                <tr key={row.operatorId} className="hover:bg-slate-50">
                  <td className="py-3">
                    <Link
                      href={`/admin/historico/${row.executionId}`}
                      className="flex items-center gap-2"
                    >
                      <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                        <Users className="w-3.5 h-3.5 text-blue-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-slate-900 font-medium">{row.name}</p>
                        <p className="text-xs text-slate-500">
                          {row.username}
                        </p>
                      </div>
                    </Link>
                  </td>
                  <td className="py-3 text-right">
                    <div className="w-24 bg-slate-100 rounded-full overflow-hidden inline-block">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all duration-500"
                        style={{ width: `${row.progress}%` }}
                      />
                    </div>
                    <p className="text-sm font-bold text-slate-900 mt-1">
                      {row.progress}%
                    </p>
                  </td>
                  <td className="py-3 text-right">
                    <p className="text-sm font-medium text-slate-900">
                      {row.completed} / {row.total}
                    </p>
                  </td>
                  <td className="py-3 text-right">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium border ${STATUS_COLOR[row.status].border} ${STATUS_COLOR[row.status].text}`}
                    >
                      <span className={`w-3 h-3 shrink-0 ${STATUS_COLOR[row.status].iconClass}`} />
                      {STATUS_COLOR[row.status].label}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    {row.status === "AWAITING_INSPECTION" ? (
                      <Link
                        href={`/admin/inspecoes`}
                        className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                      >
                        Vistar <ChevronRight className="w-3 h-3 ml-1" />
                      </Link>
                    ) : (
                      <span className="text-sm text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
              {operatorProgress.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-500 text-sm">
                    Nenhuma checklist iniciada hoje.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
