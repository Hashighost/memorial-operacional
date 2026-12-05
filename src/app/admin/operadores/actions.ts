"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { logAudit } from "@/lib/audit";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { compare, hash } from "bcryptjs";

export type OperatorResult = { ok: boolean; error?: string };

const toggleOperatorSchema = z.object({
  operatorId: z.string().min(1).max(64),
  active: z.boolean(),
});

const createOperatorSchema = z.object({
  name: z.string().trim().min(1).max(100),
  username: z.string().trim().min(3).max(64),
  password: z.string().min(6).max(128),
});

const deleteOperatorSchema = z.object({
  operatorId: z.string().min(1).max(64),
});

/**
 * Ativa ou desativa um operador. Apenas ADMIN pode executar.
 * Um operador desativado não consegue fazer login.
 */
export async function toggleOperatorActive(input: {
  operatorId: string;
  active: boolean;
}): Promise<OperatorResult> {
  const parsed = toggleOperatorSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Dados inválidos." };
  }

  const session = await auth();
  if (!session?.user) {
    return { ok: false, error: "Sessão expirada. Entre novamente." };
  }
  if (session.user.role !== "ADMIN") {
    return { ok: false, error: "Apenas administradores podem gerir operadores." };
  }

  const { operatorId, active } = parsed.data;

  const operator = await prisma.user.findUnique({
    where: { id: operatorId },
  });

  if (!operator) {
    return { ok: false, error: "Operador não encontrado." };
  }
  if (operator.role !== "OPERATOR") {
    return { ok: false, error: "O utilizador selecionado não é um operador." };
  }

  await prisma.user.update({
    where: { id: operatorId },
    data: { active },
  });

  await logAudit({
    userId: session.user.id,
    action: active ? "OPERATOR_ACTIVATE" : "OPERATOR_DEACTIVATE",
    entity: "User",
    entityId: operatorId,
    details: { username: operator.username, active },
  });

  revalidatePath("/admin/operadores");
  revalidatePath("/dashboard");

  return { ok: true };
}

/**
 * Cria um novo operador. Apenas ADMIN pode executar.
 */
export async function createOperator(input: {
  name: string;
  username: string;
  password: string;
}): Promise<OperatorResult> {
  const parsed = createOperatorSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Dados inválidos." };
  }

  const session = await auth();
  if (!session?.user) {
    return { ok: false, error: "Sessão expirada. Entre novamente." };
  }
  if (session.user.role !== "ADMIN") {
    return { ok: false, error: "Apenas administradores podem criar operadores." };
  }

  const { name, username, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) {
    return { ok: false, error: "Este nome de utilizador já está em uso." };
  }

  const passwordHash = await hash(password, 12);

  const operator = await prisma.user.create({
    data: {
      name,
      username,
      passwordHash,
      role: "OPERATOR",
      active: true,
    },
  });

  await logAudit({
    userId: session.user.id,
    action: "OPERATOR_CREATE",
    entity: "User",
    entityId: operator.id,
    details: { name, username },
  });

  revalidatePath("/admin/operadores");
  revalidatePath("/dashboard");

  return { ok: true };
}

/**
 * Elimina um operador. Apenas ADMIN pode executar.
 * Não permite apagar o próprio utilizador autenticado nem utilizadores ADMIN.
 */
export async function deleteOperator(input: {
  operatorId: string;
}): Promise<OperatorResult> {
  const parsed = deleteOperatorSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Dados inválidos." };
  }

  const session = await auth();
  if (!session?.user) {
    return { ok: false, error: "Sessão expirada. Entre novamente." };
  }
  if (session.user.role !== "ADMIN") {
    return { ok: false, error: "Apenas administradores podem eliminar operadores." };
  }

  const { operatorId } = parsed.data;

  if (operatorId === session.user.id) {
    return { ok: false, error: "Não pode eliminar o seu próprio utilizador." };
  }

  const operator = await prisma.user.findUnique({
    where: { id: operatorId },
  });

  if (!operator) {
    return { ok: false, error: "Operador não encontrado." };
  }
  if (operator.role !== "OPERATOR") {
    return { ok: false, error: "O utilizador selecionado não é um operador." };
  }

  await prisma.user.delete({
    where: { id: operatorId },
  });

  await logAudit({
    userId: session.user.id,
    action: "OPERATOR_DELETE",
    entity: "User",
    entityId: operatorId,
    details: { username: operator.username },
  });

  revalidatePath("/admin/operadores");
  revalidatePath("/dashboard");

  return { ok: true };
}
