import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import { today, getOrCreateTodayExecution, calcProgress } from "@/lib/execution";
import { ClipboardList, CheckCircle2, Clock, AlertCircle, Archive } from "lucide-react";

export default async function OperadorHomePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  // Buscar ou criar execução do dia (à prova de concorrência)
  const execution = await getOrCreateTodayExecution(session.user.id);
  const day = today();

  const areas = await prisma.area.findMany({
    orderBy: { order: "asc" },
    include: {
      procedures: {
        orderBy: { order: "asc" },
      },
    },
  });

  const totalProcedures = areas.reduce((acc, a) => acc + a.procedures.length, 0);
  const completedCount = execution.procedureRecords.filter(
    (r) => r.status === "COMPLETED"
  ).length;
  const progress = calcProgress(execution.procedureRecords, totalProcedures);

  // Resumo por área para o overview
  const areasSummary = areas.map((area) => {
    const areaProcedureIds = area.procedures.map((p) => p.id);
    const areaCompleted = execution.procedureRecords.filter(
      (r) =>
        areaProcedureIds.includes(r.procedureId) &&
        r.status === "COMPLETED"
    ).length;
    const areaTotal = area.procedures.length;
    const areaProgress =
      areaTotal > 0 ? Math.round((areaCompleted / areaTotal) * 100) : 0;
    return {
      id: area.id,
      code: area.code,
      name: area.name,
      location: area.location,
      completed: areaCompleted,
      total: areaTotal,
      progress: areaProgress,
      isDone: areaProgress === 100,
    };
  });

  const areasDone = areasSummary.filter((a) => a.isDone).length;
  const areasPending = areasSummary.length - areasDone;

  return (
    <div className="px-4 py-5 space-y-5">
      {/* Saudação e data */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          Olá, {session.user.name.split(" ")[0]}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {formatDate(day)} · Checklist diária
        </p>
      </div>

      {/* Card de progresso geral */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-slate-600">Progresso do dia</span>
          <span className="text-2xl font-bold text-blue-800">{progress}%</span>
        </div>
        <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-slate-500">
          <span>{completedCount} concluídos</span>
          <span>{totalProcedures - completedCount} pendentes</span>
        </div>
      </div>

      {/* Estado da checklist */}
      <div className="flex items-center gap-2 text-sm">
        {execution.status === "NOT_STARTED" && (
          <>
            <Clock className="w-4 h-4 text-amber-500" />
            <span className="text-amber-700">Checklist ainda não iniciada</span>
          </>
        )}
        {execution.status === "IN_PROGRESS" && (
          <>
            <ClipboardList className="w-4 h-4 text-blue-600" />
            <span className="text-blue-700">Em execução</span>
          </>
        )}
        {(execution.status === "COMPLETED_BY_OPERATOR" ||
          execution.status === "AWAITING_INSPECTION" ||
          execution.status === "APPROVED") && (
          <>
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            <span className="text-green-700">Concluída · Aguarda vistoria</span>
          </>
        )}
        {execution.status === "NEEDS_CORRECTION" && (
          <>
            <AlertCircle className="w-4 h-4 text-amber-600" />
            <span className="text-amber-700">Correcções solicitadas</span>
          </>
        )}
      </div>

      {/* Resumo das áreas operacionais */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
            Áreas operacionais
          </h2>
          <span className="text-xs font-medium text-slate-500">
            {areasDone} concluída(s) · {areasPending} pendente(s)
          </span>
        </div>
        <div className="space-y-2">
          {areasSummary.map((area) => (
            <Link
              key={area.id}
              href={`/operador/checklist/${area.id}`}
              className="block"
            >
              <div
                className="flex items-center justify-between gap-3 p-2 rounded-lg border border-slate-100 bg-slate-50 hover:bg-blue-50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">
                    {area.code}
                  </span>
                  <p className="text-sm text-slate-800 font-medium min-w-0">
                    {area.name}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-700">
                    {area.progress}%
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {area.completed}/{area.total}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Botão de finalizar (quando tudo concluído) */}
      {progress === 100 &&
        execution.status !== "COMPLETED_BY_OPERATOR" &&
        execution.status !== "AWAITING_INSPECTION" &&
        execution.status !== "APPROVED" && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
            <FinalizeChecklistButton />
          </div>
        )}
    </div>
  );
}

function FinalizeChecklistButton() {
  return (
    <div className="pt-2">
      <p className="text-xs text-slate-500 mb-2">
        Todas as áreas concluídas? Finalize a checklist para envio à vistoria.
      </p>
      <div className="flex justify-end">
        <Link
          href="/operador/ocorrencias"
          className="flex items-center gap-1 px-3 py-2 rounded-lg bg-blue-800 hover:bg-blue-900 text-white text-sm font-medium transition-colors"
        >
          <Archive className="w-4 h-4" /> Ir para Ocorrências
        </Link>
      </div>
    </div>
  );
}
