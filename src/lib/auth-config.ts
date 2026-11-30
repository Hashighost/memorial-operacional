import type { NextAuthConfig } from "next-auth";
import type { JWT } from "@auth/core/jwt";
import type { Role } from "@prisma/client";

/**
 * Configuração do Auth.js partilhada entre:
 *  - middleware (Edge Runtime → NÃO pode importar Prisma/bcrypt)
 *  - route handler `/api/auth/[...nextauth]` (Node Runtime, com o provider Credentials)
 *
 * Os tipos do JWT são augmentados em `@auth/core/jwt` (o módulo que o
 * `next-auth/jwt` re-exporta) para que `token.id/role/username` fiquem tipados.
 */
declare module "next-auth" {
  interface User {
    role: Role;
    username: string;
  }
  interface Session {
    user: {
      id: string;
      name: string;
      username: string;
      role: Role;
    };
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: Role;
    username: string;
  }
}

/** Token JWT com os campos do utilizador (após o augment acima). */
export type AuthToken = JWT;

export const authConfig: NextAuthConfig = {
  // O middleware só decodifica a sessão; o provider fica em `auth.ts`.
  providers: [],
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 12 * 60 * 60, // 12 horas
  },
  trustHost: true,
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id!;
        token.role = user.role;
        token.username = user.username;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.username = token.username;
      }
      return session;
    },
  },
};
