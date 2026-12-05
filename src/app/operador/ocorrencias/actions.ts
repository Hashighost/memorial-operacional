"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { logAudit } from "@/lib/audit";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const occurrenceSchema = z.object({
  description: z.string().trim().min(1).max(1000),
  equipment: z.string().trim().max(200).optional().nullable(),
  areaId: z.string().min(1).optional().nullable(),
  executionId: z.string().min(1).optional().nullable(),
});

export type OccurrenceResult = { ok: boolean; error?: string };

/**
 * Regista uma nova ocorrência para o operador autenticado.
 * Pode estar vinculada a uma execução de checklist e/ou a uma área.
 */
export async function createOccurrence(input: {
  description: string;
  equipment?: string | null;
  areaId?: string | null;
  executionId?: string | null;
}): Promise<OccurrenceResult> {
  const parsed = occurrenceSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Dados inválidos." };
  }

  const session = await auth();
  if (!session?.user) {
    return { ok: false, error: "Sessão expirada. Entre novamente." };
  }

  const { description, equipment, areaId, executionId } = parsed.data;

  if (executionId) {
    const execution = await prisma.checklistExecution.findUnique({
      where: { id: executionId },
    });
    if (!execution) {
      return { ok: false, error: "Checklist não encontrada." };
    }
    if (execution.operatorId !== session.user.id) {
      return { ok: false, error: "Sem permissão para esta checklist." };
    }
  }

  if (areaId) {
    const area = await prisma.area.findUnique({ where: { id: areaId } });
    if (!area) {
      return { ok: false, error: "Área inválida." };
    }
  }

  const occurrence = await prisma.occurrence.create({
    data: {
      description,
      equipment: equipment ?? null,
      areaId: areaId ?? null,
      executionId: executionId ?? null,
      operatorId: session.user.id,
      status: "OPEN",
    },
  });

  await logAudit({
    userId: session.user.id,
    action: "OCCURRENCE_CREATE",
    entity: "Occurrence",
    entityId: occurrence.id,
    details: { description, equipment, areaId, executionId },
  });

  revalidatePath("/operador/ocorrencias");

  return { ok: true };
}
