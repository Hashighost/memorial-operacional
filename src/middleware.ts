import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth-config";

/**
 * Middleware apenas com a configuração edge-safe (sem Prisma/bcrypt).
 * A autenticação real (provider Credentials) vive em `src/lib/auth.ts`.
 */
const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;
  const role = req.auth?.user?.role;

  // As rotas de API devem sempre responder (o cliente espera JSON,
  // nunca um redirect HTML para /login ou /dashboard).
  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  // Página de login
  if (pathname.startsWith("/login")) {
    if (isLoggedIn) {
      return NextResponse.redirect(
        new URL(role === "ADMIN" ? "/admin/dashboard" : "/operador", req.url)
      );
    }
    return NextResponse.next();
  }

  // Não autenticado → login
  if (!isLoggedIn) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Protecção por perfil (rotas administrativas)
  if (pathname.startsWith("/admin") && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/operador", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|logo-memorial.png|manifest.json|sw.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
