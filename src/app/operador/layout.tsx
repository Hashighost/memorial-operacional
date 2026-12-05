import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Providers } from "@/components/providers";
import Link from "next/link";
import { LogOut, ClipboardList, Home, AlertTriangle, Archive } from "lucide-react";

export default async function OperadorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <Providers>
      <div className="min-h-screen bg-slate-50 flex flex-col">
        {/* Header mobile-first */}
        <header className="bg-blue-900 text-white sticky top-0 z-40 shadow-md">
          <div className="px-4 py-3 flex items-center justify-between">
            <div>
              <p className="text-xs text-blue-200">Operador</p>
              <p className="font-semibold text-sm truncate max-w-[180px]">
                {session.user.name}
              </p>
            </div>
            <form
              action={async () => {
                "use server";
                const { signOut } = await import("@/lib/auth");
                await signOut({ redirectTo: "/login" });
              }}
            >
              <button
                type="submit"
                className="p-2 rounded-lg hover:bg-blue-800 transition-colors"
                aria-label="Sair"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </form>
          </div>
        </header>

        {/* Conteúdo */}
        <main className="flex-1 pb-20">{children}</main>

        {/* Bottom navigation mobile */}
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 safe-area-pb z-40">
          <div className="flex justify-around py-2">
            <Link
              href="/operador"
              className="flex flex-col items-center gap-0.5 px-4 py-1 text-blue-800"
            >
              <Home className="w-5 h-5" />
              <span className="text-[10px] font-medium">Início</span>
            </Link>
            <Link
              href="/operador#areas"
              className="flex flex-col items-center gap-0.5 px-4 py-1 text-slate-500"
            >
              <ClipboardList className="w-5 h-5" />
              <span className="text-[10px] font-medium">Checklist</span>
            </Link>
            <Link
              href="/operador/ocorrencias"
              className="flex flex-col items-center gap-0.5 px-4 py-1 text-slate-500"
            >
              <AlertTriangle className="w-5 h-5" />
              <span className="text-[10px] font-medium">Ocorrências</span>
            </Link>
            <Link
              href="/operador/historico"
              className="flex flex-col items-center gap-0.5 px-4 py-1 text-slate-500"
            >
              <Archive className="w-5 h-5" />
              <span className="text-[10px] font-medium">Histórico</span>
            </Link>
          </div>
        </nav>
      </div>
    </Providers>
  );
}
