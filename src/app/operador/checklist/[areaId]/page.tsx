import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getOrCreateTodayExecution } from "@/lib/execution";
import { ProcedureChecklist } from "@/components/operador/ProcedureChecklist";

export default async function AreaChecklistPage({
  params,
}: {
  params: Promise<{ areaId: string }>;
}) {
  const { areaId } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const area = await prisma.area.findUnique({
    where: { id: areaId },
    include: {
      procedures: {
        orderBy: { order: "asc" },
      },
    },
  });

  if (!area) notFound();

  // Buscar ou criar execução do dia (à prova de concorrência)
  let execution = await getOrCreateTodayExecution(session.user.id);

  // Garantir que existem records para todos os procedimentos desta área
  const existingIds = new Set(
    execution.procedureRecords.map((r) => r.procedureId)
  );
  const missing = area.procedures.filter((p) => !existingIds.has(p.id));

  if (missing.length > 0) {
    await prisma.procedureRecord.createMany({
      data: missing.map((p) => ({
        executionId: execution.id,
        procedureId: p.id,
        status: "PENDING",
      })),
    });

    // Recarregar
    execution = await getOrCreateTodayExecution(session.user.id);
  }

  const recordsMap = new Map(
    execution.procedureRecords.map((r) => [r.procedureId, r])
  );

  const isLocked = [
    "COMPLETED_BY_OPERATOR",
    "AWAITING_INSPECTION",
    "APPROVED",
  ].includes(execution.status);

  // Agrupar procedimentos por secção
  const sections = new Map<string, typeof area.procedures>();
  for (const proc of area.procedures) {
    const key = proc.section || "Geral";
    if (!sections.has(key)) sections.set(key, []);
    sections.get(key)!.push(proc);
  }

  return (
    <div className="px-4 py-4 space-y-4">
      {/* Header da área */}
      <div className="flex items-start gap-3">
        <Link
          href="/operador"
          className="mt-1 p-2 -ml-2 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">
              {area.code}
            </span>
          </div>
          <h1 className="font-bold text-slate-900 text-base leading-snug mt-1">
            {area.name}
          </h1>
          {area.location && (
            <p className="text-xs text-slate-500 mt-0.5">{area.location}</p>
          )}
        </div>
      </div>

      {area.notes && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5 text-xs text-amber-800">
          <strong>Nota:</strong> {area.notes}
        </div>
      )}

      {/* Aviso quando já entregue (só leitura) */}
      {isLocked && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-3 py-2.5 text-xs text-blue-800">
          Checklist entregue e a aguardar vistoria. Os procedimentos já não
          podem ser alterados.
        </div>
      )}

      {/* Procedimentos por secção */}
      <ProcedureChecklist
        executionId={execution.id}
        readOnly={isLocked}
        sections={Array.from(sections.entries()).map(([section, procs]) => ({
          section,
          procedures: procs.map((p) => ({
            id: p.id,
            description: p.description,
            title: p.title,
            order: p.order,
            status: recordsMap.get(p.id)?.status || "PENDING",
            recordId: recordsMap.get(p.id)?.id,
          })),
        }))}
      />
    </div>
  );
}
