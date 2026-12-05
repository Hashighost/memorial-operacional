"use client";

import { formatDateTime } from "@/lib/utils";
import { AlertCircle, CheckCircle2, Clock } from "lucide-react";

type OccurrenceItem = {
  id: string;
  description: string;
  equipment: string | null;
  status: string;
  createdAt: Date;
  area: { code: string; name: string } | null;
  execution: { date: Date; status: string } | null;
};

const STATUS_INFO: Record<string, { label: string; color: string; Icon: typeof Clock }> = {
  OPEN: { label: "Aberta", color: "text-amber-600", Icon: Clock },
  UNDER_REVIEW: { label: "Em análise", color: "text-blue-600", Icon: Clock },
  IN_RESOLUTION: { label: "Em resolução", color: "text-indigo-600", Icon: Clock },
  RESOLVED: { label: "Resolvida", color: "text-green-600", Icon: CheckCircle2 },
  CLOSED: { label: "Encerrada", color: "text-slate-600", Icon: CheckCircle2 },
};

export function OccurrenceList({ occurrences }: { occurrences: OccurrenceItem[] }) {
  if (occurrences.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-slate-500">Nenhuma ocorrência registada.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {occurrences.map((o) => {
        const info = STATUS_INFO[o.status] ?? STATUS_INFO.OPEN;
        return (
          <div
            key={o.id}
            className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 p-3 rounded-lg border border-slate-100 bg-slate-50"
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm text-slate-900">{o.description}</p>
              {o.equipment && (
                <p className="text-xs text-slate-500 mt-0.5">
                  Equipamento: {o.equipment}
                </p>
              )}
              <p className="text-xs text-slate-400 mt-1">
                {o.area ? `${o.area.code} — ${o.area.name}` : "Sem área"} ·
                {formatDateTime(o.createdAt)}
              </p>
            </div>
            <div className="text-right">
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium border ${info.color} border-[1px] ${info.color.replace("text-", "border-")}/20`}
              >
                <info.Icon className="w-3 h-3" />
                {info.label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
