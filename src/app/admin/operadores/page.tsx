import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { ToggleOperatorButton } from "@/components/admin/ToggleOperatorButton";
import { CreateOperatorForm } from "@/components/admin/CreateOperatorForm";
import { DeleteOperatorButton } from "@/components/admin/DeleteOperatorButton";
import { Users } from "lucide-react";

export default async function OperatorsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/operador");

  const operators = await prisma.user.findMany({
    where: { role: "OPERATOR" },
    orderBy: [{ active: "desc" }, { name: "asc" }],
    include: {
      _count: {
        select: { checklists: true },
      },
    },
  });

  return (
    <div className="px-4 py-5 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            Gestão de operadores
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Crie, ative, desative ou elimine operadores do sistema.
          </p>
        </div>
      </div>

      {/* Formulário de criação */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
        <CreateOperatorForm />
      </div>

      {/* Lista de operadores */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
        <h2 className="text-sm font-semibold text-slate-700 mb-4">
          Operadores registados
        </h2>
        {operators.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-4">
            Nenhum operador cadastrado.
          </p>
        ) : (
          <div className="space-y-3">
            {operators.map((op) => (
              <div
                key={op.id}
                className="flex items-center justify-between gap-3 p-3 rounded-lg border border-slate-100 bg-slate-50"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <Users className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900">
                      {op.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {op.username} · {op.active ? "Activo" : "Inactivo"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <ToggleOperatorButton
                    operatorId={op.id}
                    active={op.active}
                    username={op.username}
                  />
                  <DeleteOperatorButton operatorId={op.id} username={op.username} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
        <h2 className="text-sm font-semibold text-slate-700 mb-4">
          Resumo
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 rounded-xl bg-slate-50">
            <p className="text-xs text-slate-500 uppercase tracking-wide">Total</p>
            <p className="text-xl font-bold text-slate-900">
              {operators.length}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50">
            <p className="text-xs text-emerald-500 uppercase tracking-wide">
              Activos
            </p>
            <p className="text-xl font-bold text-emerald-700">
              {operators.filter((o) => o.active).length}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
