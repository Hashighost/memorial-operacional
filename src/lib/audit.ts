import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";

type AuditEntry = {
  userId?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  details?: Prisma.InputJsonValue;
};

/**
 * Regista uma entrada na tabela de auditoria.
 * Nunca deve impedir a operação principal: os erros são só registados em consola.
 */
export async function logAudit(entry: AuditEntry): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: entry.userId ?? null,
        action: entry.action,
        entity: entry.entity,
        entityId: entry.entityId ?? null,
        details: entry.details ?? undefined,
      },
    });
  } catch (error) {
    console.error("[audit] Falha ao registar auditoria:", error);
  }
}
