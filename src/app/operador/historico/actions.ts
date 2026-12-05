"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate, formatDateTime } from "@/lib/utils";

/**
 * Gera um relatório PDF da execução de checklist e devolve como data URL
 * (base64) para o cliente abrir/downloadar.
 */
export async function generateChecklistPdf(executionId: string): Promise<string> {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Sessão expirada.");
  }

  const execution = await prisma.checklistExecution.findUnique({
    where: { id: executionId },
    include: {
      operator: { select: { name: true, username: true } },
      procedureRecords: {
        include: { procedure: { select: { title: true, description: true, order: true, areaId: true } } },
        orderBy: [{ procedure: { order: "asc" } }],
      },
      occurrences: true,
      inspections: {
        take: 1,
        include: { admin: { select: { name: true } } },
      },
    },
  });

  if (!execution) {
    throw new Error("Checklist não encontrada.");
  }

  if (
    session.user.role !== "ADMIN" &&
    execution.operatorId !== session.user.id
  ) {
    throw new Error("Sem permissão para visualizar esta checklist.");
  }

  // jsPDF é importado dinamicamente para evitar problemas de bundle no servidor
  const { default: jsPDF } = await import("jspdf");
  const doc = new jsPDF();

  const title = "Relatório de Checklist Operacional";
  const subtitle = "Memorial das Vítimas dos Conflitos Políticos";

  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(title, 20, 20);

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text(subtitle, 20, 30);

  let y = 45;

  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Dados da execução", 20, y);
  y += 8;

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  const infoLines = [
    `Operador: ${execution.operator.name} (${execution.operator.username})`,
    `Data: ${formatDate(execution.date)}`,
    `Estado: ${execution.status}`,
    `Progresso: ${Math.round(
      (execution.procedureRecords.filter((r) => r.status === "COMPLETED").length /
        Math.max(execution.procedureRecords.length, 1)) *
        100
    )}%`,
    `Iniciada em: ${formatDateTime(execution.startedAt)}`,
    execution.completedAt
      ? `Concluída em: ${formatDateTime(execution.completedAt)}`
      : "Concluída em: —",
  ];
  for (const line of infoLines) {
    doc.text(line, 20, y);
    y += 6;
  }

  y += 6;
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Procedimentos", 20, y);
  y += 6;

  doc.setFontSize(9);
  const statusLabel: Record<string, string> = {
    PENDING: "Pendente",
    COMPLETED: "Concluído",
    SKIPPED: "Ignorado",
    FAILED: "Falhou",
  };
  for (const r of execution.procedureRecords) {
    const area = r.procedure.areaId ?? "—";
    const label = statusLabel[r.status] ?? r.status;
    const line = `• [${area}] ${r.procedure.description} — ${label}`;
    doc.text(line, 22, y);
    y += 5;
    if (y > 280) {
      doc.addPage();
      y = 20;
    }
  }

  y += 6;
  if (execution.occurrences.length > 0) {
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Ocorrências", 20, y);
    y += 6;

    doc.setFontSize(9);
    for (const o of execution.occurrences) {
      const line = `• ${o.description} (${o.equipment ?? "sem equipamento"}) — ${o.status}`;
      doc.text(line, 22, y);
      y += 5;
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
    }
  }

  if (execution.inspections[0]) {
    y += 6;
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Vistoria", 20, y);
    y += 6;
    doc.setFontSize(9);
    const insp = execution.inspections[0];
    doc.text(`Resultado: ${insp.result}`, 22, y);
    y += 5;
    doc.text(`Por: ${insp.admin?.name ?? "—"}`, 22, y);
    y += 5;
    doc.text(`Data: ${formatDateTime(insp.createdAt)}`, 22, y);
    y += 5;
    if (insp.observations) {
      doc.text(`Observações: ${insp.observations}`, 22, y);
      y += 5;
    }
  }

  const pdfBase64 = doc.output("datauristring");
  return pdfBase64;
}
