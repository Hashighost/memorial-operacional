import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { OccurrenceForm } from "@/components/operador/OccurrenceForm";
import { OccurrenceList } from "@/components/operador/OccurrenceList";
import { AlertTriangle, Plus } from "lucide-react";

export default async function OccurrencesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const occurrences = await prisma.occurrence.findMany({
    where: { operatorId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  // Carregar áreas relacionadas para exibir contexto na lista
  const areaIds = [
    ...new Set(occurrences.map((o) => o.areaId).filter(Boolean)),
  ] as string[];
  const areas =
    areaIds.length > 0
      ? await prisma.area.findMany({
          where: { id: { in: areaIds } },
          select: { id: true, code: true, name: true },
        })
      : [];

  const areaMap = new Map(areas.map((a) => [a.id, { code: a.code, name: a.name }]));

  const items = occurrences.map((o) => ({
    id: o.id,
    description: o.description,
    equipment: o.equipment,
    status: o.status,
    createdAt: o.createdAt,
    area: o.areaId ? (areaMap.get(o.areaId) ?? null) : null,
    execution: null,
  }));

  const allAreas = await prisma.area.findMany({
    orderBy: { order: "asc" },
  });

  return (
    <div className="px-4 py-5 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-500" />
          Ocorrências
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Registe e acompanhe as ocorrências encontradas durante as rotinas
          operacionais.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-700">
              Nova ocorrência
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Descreva uma anomalia encontrada nas verificações.
            </p>
          </div>
          <OccurrenceForm areas={allAreas} />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
        <h2 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4 text-slate-500" />
          Minhas ocorrências
        </h2>
        <OccurrenceList occurrences={items} />
      </div>
    </div>
  );
}
