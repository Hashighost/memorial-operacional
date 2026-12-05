"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { logAudit } from "@/lib/audit";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const inspectionResultSchema = z.enum(["APPROVED", "REJECTED", "NEEDS_CORRECTION"]);

export type InspectionResult = { ok: boolean; error?: string };

/**
 * Realiza a vistoria de uma execução de checklist pendente.
 * Apenas ADMIN pode vistoriar, e só execuções com status AWAITING_INSPECTION.
 */
export async function inspectChecklist(input: {
  executionId: string;
  result: z.infer<typeof inspectionResultSchema>;
  observations?: string | null;
}): Promise<InspectionResult> {
  const parsed = z
    .object({
      executionId: z.string().min(1).max(64),
      result: inspectionResultSchema,
      observations: z.string().max(2000).optional().nullable(),
    })
    .safeParse(input);

  if (!parsed.success) {
    return { ok: false, error: "Dados inválidos." };
  }

  const session = await auth();
  if (!session?.user) {
    return { ok: false, error: "Sessão expirada. Entre novamente." };
  }
  if (session.user.role !== "ADMIN") {
    return { ok: false, error: "Apenas administradores podem vistoriar." };
  }

  const { executionId, result, observations } = parsed.data;

  const execution = await prisma.checklistExecution.findUnique({
    where: { id: executionId },
    include: { operator: true },
  });

  if (!execution) {
    return { ok: false, error: "Checklist não encontrada." };
  }

  if (execution.status !== "AWAITING_INSPECTION") {
    return { ok: false, error: "Checklist não está aguardando vistoria." };
  }

  // Calcular o próximo status do checklist com base no resultado da vistoria
  let nextStatus: "APPROVED" | "NEEDS_CORRECTION" = "APPROVED";
  if (result === "REJECTED") nextStatus = "NEEDS_CORRECTION";
  if (result === "NEEDS_CORRECTION") nextStatus = "NEEDS_CORRECTION";

  await prisma.$transaction([
    prisma.inspection.create({
      data: {
        executionId,
        adminId: session.user.id,
        result,
        observations: observations ?? null,
      },
    }),
    prisma.checklistExecution.update({
      where: { id: executionId },
      data: {
        status: nextStatus,
        verifiedAt: new Date(),
        verifierId: session.user.id,
      },
    }),
  ]);

  await logAudit({
    userId: session.user.id,
    action: "INSPECTION_PERFORMED",
    entity: "Inspection",
    entityId: executionId,
    details: { result, observations, operatorId: execution.operatorId },
  });

  revalidatePath("/dashboard");
  revalidatePath("/admin/inspecoes");

  return { ok: true };
}
