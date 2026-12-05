import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Providers } from "@/components/providers";
import Link from "next/link";
import { LayoutDashboard, LogOut, ClipboardCheck, Users, Archive } from "lucide-react";

/**
 * Rotas administrativas implementadas até à fase 5.
 * As restantes (histórico, relatórios) entram no menu quando forem criadas (fase 6).
 */
const navItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/inspecoes", label: "Vistorias", icon: ClipboardCheck },
  { href: "/admin/operadores", label: "Operadores", icon: Users },
  { href: "/admin/historico", label: "Histórico", icon: Archive },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/operador");
  }

  return (
    <Providers>
      <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row">
        {/* Sidebar / barra horizontal no telemóvel */}
        <aside className="bg-slate-900 text-white shrink-0 md:w-64 md:flex md:flex-col">
          <div className="p-5 border-b border-slate-700 hidden md:block">
            <p className="text-xs text-slate-400 uppercase tracking-wider">
              Memorial
            </p>
            <p className="font-semibold text-sm mt-0.5">Gestão Operacional</p>
          </div>

          <nav className="flex md:flex-1 md:flex-col md:p-3 md:space-y-1 overflow-x-auto">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-4 py-3 md:py-2.5 rounded-none md:rounded-lg text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <item.icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-700 hidden md:block">
            <p className="text-xs text-slate-400 truncate">{session.user.name}</p>
            <p className="text-[10px] text-slate-500">Administrador</p>
            <form
              action={async () => {
                "use server";
                const { signOut } = await import("@/lib/auth");
                await signOut({ redirectTo: "/login" });
              }}
              className="mt-2"
            >
              <button
                type="submit"
                className="flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sair
              </button>
            </form>
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="bg-white border-b border-slate-200 px-4 md:px-6 py-4 sticky top-0 z-30 flex items-center justify-between gap-3">
            <h1 className="text-lg font-semibold text-slate-800">
              Painel Administrativo
            </h1>
            {/* Sair também disponível em telemóvel */}
            <form
              action={async () => {
                "use server";
                const { signOut } = await import("@/lib/auth");
                await signOut({ redirectTo: "/login" });
              }}
              className="md:hidden"
            >
              <button
                type="submit"
                className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 transition-colors"
                aria-label="Sair"
              >
                <LogOut className="w-4 h-4" />
                Sair
              </button>
            </form>
          </header>
          <main className="flex-1 p-4 md:p-6 overflow-auto">{children}</main>
        </div>
      </div>
    </Providers>
  );
}
