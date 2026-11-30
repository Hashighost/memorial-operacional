"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { logAudit } from "@/lib/audit";
import { getOrCreateTodayExecution, calcProgress } from "@/lib/execution";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const procedureStatusSchema = z.enum([
  "PENDING",
  "COMPLETED",
  "SKIPPED",
  "FAILED",
]);

const toggleSchema = z.object({
  executionId: z.string().min(1).max(64),
  procedureId: z.string().min(1).max(64),
  newStatus: procedureStatusSchema,
});

/** Estados em que o checklist já foi entregue e não pode ser alterado. */
const LOCKED_STATUSES = ["COMPLETED_BY_OPERATOR", "AWAITING_INSPECTION", "APPROVED"];

export type ToggleResult = { ok: boolean; error?: string };

export async function toggleProcedure(input: {
  executionId: string;
  procedureId: string;
  newStatus: z.infer<typeof procedureStatusSchema>;
}): Promise<ToggleResult> {
  const parsed = toggleSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Dados inválidos." };
  }

  const session = await auth();
  if (!session?.user) {
    return { ok: false, error: "Sessão expirada. Entre novamente." };
  }

  const { executionId, procedureId, newStatus } = parsed.data;

  const execution = await prisma.checklistExecution.findUnique({
    where: { id: executionId },
  });

  if (!execution) {
    return { ok: false, error: "Checklist não encontrada." };
  }

  if (
    execution.operatorId !== session.user.id &&
    session.user.role !== "ADMIN"
  ) {
    return { ok: false, error: "Sem permissão para alterar esta checklist." };
  }

  if (LOCKED_STATUSES.includes(execution.status)) {
    return { ok: false, error: "Checklist já entregue. Aguarda vistoria." };
  }

  // O procedimento tem de existir e pertencer a uma área
  const procedure = await prisma.procedure.findUnique({
    where: { id: procedureId },
    select: { id: true, areaId: true },
  });

  if (!procedure) {
    return { ok: false, error: "Procedimento inválido." };
  }

  const previous = await prisma.procedureRecord.findUnique({
    where: { executionId_procedureId: { executionId, procedureId } },
  });

  await prisma.procedureRecord.upsert({
    where: {
      executionId_procedureId: { executionId, procedureId },
    },
    update: {
      status: newStatus,
      completedAt: newStatus === "COMPLETED" ? new Date() : null,
    },
    create: {
      executionId,
      procedureId,
      status: newStatus,
      completedAt: newStatus === "COMPLETED" ? new Date() : null,
    },
  });

  // Recalcular progresso sobre todos os procedimentos das áreas
  const [allRecords, totalProcedures] = await Promise.all([
    prisma.procedureRecord.findMany({
      where: { executionId },
      select: { status: true },
    }),
    prisma.procedure.count(),
  ]);

  const progress = calcProgress(allRecords, totalProcedures);

  let status = execution.status;
  if (status === "NOT_STARTED" && allRecords.some((r) => r.status === "COMPLETED")) {
    status = "IN_PROGRESS";
  }

  await prisma.checklistExecution.update({
    where: { id: executionId },
    data: {
      progress,
      status,
      startedAt: execution.startedAt ?? new Date(),
    },
  });

  await logAudit({
    userId: session.user.id,
    action: "PROCEDURE_TOGGLE",
    entity: "ProcedureRecord",
    entityId: procedureId,
    details: { from: previous?.status ?? "NONE", to: newStatus, executionId },
  });

  revalidatePath("/operador");
  revalidatePath(`/operador/checklist/${procedure.areaId}`);

  return { ok: true };
}

export type FinalizeResult = { ok: boolean; error?: string };

/**
 * Entrega o checklist do dia para vistoria (fase 4).
 * Só é permitido com todos os procedimentos concluídos.
 */
export async function finalizeChecklist(
  _prevState: FinalizeResult | null,
  _formData: FormData
): Promise<FinalizeResult> {
  const session = await auth();
  if (!session?.user) {
    return { ok: false, error: "Sessão expirada. Entre novamente." };
  }

  const execution = await getOrCreateTodayExecution(session.user.id);

  if (LOCKED_STATUSES.includes(execution.status)) {
    return { ok: false, error: "Checklist já foi entregue." };
  }

  const [allRecords, totalProcedures] = await Promise.all([
    prisma.procedureRecord.findMany({
      where: { executionId: execution.id },
      select: { status: true },
    }),
    prisma.procedure.count(),
  ]);

  const progress = calcProgress(allRecords, totalProcedures);

  if (progress < 100) {
    return {
      ok: false,
      error: `Ainda faltam procedimentos por concluir (${progress}%).`,
    };
  }

  await prisma.checklistExecution.update({
    where: { id: execution.id },
    data: {
      status: "AWAITING_INSPECTION",
      progress: 100,
      completedAt: new Date(),
      startedAt: execution.startedAt ?? new Date(),
    },
  });

  await logAudit({
    userId: session.user.id,
    action: "CHECKLIST_SUBMIT",
    entity: "ChecklistExecution",
    entityId: execution.id,
    details: { progress },
  });

  revalidatePath("/operador");
  revalidatePath("/dashboard");

  return { ok: true };
}
