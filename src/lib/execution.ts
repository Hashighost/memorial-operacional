import { prisma } from "@/lib/db";
import { startOfDay } from "date-fns";

/**
 * Data do checklist: meia-noite local do dia corrente.
 * Mantida em `Date` para coincidir com o campo `date` do schema.
 */
export function today(): Date {
  return startOfDay(new Date());
}

/**
 * Devolve a execução de checklist do dia para o operador, criando-a se
 * não existir. Em simultâneo (duas tabs abertas) pode haver corrida na
 * criação — nesse caso volta a ler o registo que a outra requisição criou.
 */
export async function getOrCreateTodayExecution(userId: string) {
  const date = today();

  const existing = await prisma.checklistExecution.findUnique({
    where: { operatorId_date: { operatorId: userId, date } },
    include: { procedureRecords: true },
  });

  if (existing) return existing;

  try {
    return await prisma.checklistExecution.create({
      data: {
        operatorId: userId,
        date,
        status: "NOT_STARTED",
        progress: 0,
      },
      include: { procedureRecords: true },
    });
  } catch (error) {
    // P2002 = outra requisição criou o registo primeiro
    if (
      error instanceof Error &&
      "code" in error &&
      (error as { code?: string }).code === "P2002"
    ) {
      const race = await prisma.checklistExecution.findUnique({
        where: { operatorId_date: { operatorId: userId, date } },
        include: { procedureRecords: true },
      });
      if (race) return race;
    }
    throw error;
  }
}

/** Percentagem de conclusão (0-100) de uma execução. */
export function calcProgress(
  records: { status: string }[],
  totalProcedures: number
): number {
  if (totalProcedures <= 0) return 0;
  const completed = records.filter((r) => r.status === "COMPLETED").length;
  return Math.round((completed / totalProcedures) * 100);
}
