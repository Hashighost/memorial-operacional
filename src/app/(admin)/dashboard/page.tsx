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
} from "lucide-react";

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
          Acompanhamento em tempo real
        </h3>
        <p className="text-sm text-slate-500">
          A tabela de progresso dos operadores e as vistorias serão
          implementadas na próxima fase.
        </p>
      </div>
    </div>
  );
}
