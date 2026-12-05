# Memorial – Sistema de Gestão Operacional

Sistema web profissional para gestão, execução, acompanhamento e fiscalização das rotinas de abertura e verificação dos equipamentos das salas de exposição do **Memorial das Vítimas dos Conflitos Políticos**.

## Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS
- Prisma ORM + **PostgreSQL** (Neon / Supabase / qualquer PostgreSQL compatível)
- Auth.js (NextAuth v5)
- Lucide Icons
- jsPDF (relatórios)

## Estrutura principal

```
src/
├── app/
│   ├── (auth)/login          → Autenticação (/login)
│   ├── (admin)/dashboard     → Painel administrativo (/dashboard)
│   ├── operador/              → Painel mobile-first do operador (/operador)
│   ├── api/                   → Rotas de API
│   ├── error.tsx              → Página de erro global
│   └── not-found.tsx          → 404
├── components/
├── lib/
└── ...
prisma/
├── schema.prisma
└── seed.ts                   → Áreas + procedimentos exactos do PDF
```

## Credenciais iniciais (após seed)

| Perfil    | Username   | Password              |
|-----------|------------|-----------------------|
| Admin     | `admin`    | `Admin@Memorial2026`  |
| Operador  | `operador1`| `Operador@2026`       |

**Alterar imediatamente em produção.**

## Como arrancar (desenvolvimento)

1. Copiar `.env.example` para `.env` e preencher com a sua `DATABASE_URL` do PostgreSQL (Neon, Supabase, etc.) e um `AUTH_SECRET` gerado com `openssl rand -base64 32`.
2. `npm install`
3. `npx prisma db push`
4. `npm run db:seed`
5. `npm run dev`

Validar que compila para produção: `npm run build`.

## Fases de desenvolvimento

1. ✅ Análise + arquitectura + schema + seed dos procedimentos
2. ✅ Layouts + identidade visual + login funcional
3. ✅ Autenticação + protecção de rotas (gestão de operadores)
4. ✅ Execução de checklists + entrega para vistoria + ocorrências
5. ✅ Dashboard admin + vistorias + gestão de operadores
6. ✅ Histórico + relatórios PDF
7. ✅ Testes mobile + PWA + produção

## Segurança

- Login com limite de 5 tentativas por 15 minutos (força bruta).
- Todas as rotas verificadas no middleware **e** no layout de cada área **e**
  nas server actions (verificação em profundidade).
- As server actions validam os dados com `zod` antes de tocar na base de dados.
- Todas as alterações a procedimentos/checklists ficam em `audit_logs`.
- Cabeçalhos de segurança (`X-Frame-Options`, `nosniff`, `Referrer-Policy`,
  `Permissions-Policy`) definidos em `next.config.ts`.
- **Alterar as credenciais do seed antes de qualquer deploy.**

## Fonte dos procedimentos

Todos os procedimentos foram extraídos **integralmente** do documento  
`CHECKLIST DE PROCEDIMENTOS OPERACIONAIS` fornecido pela instituição.  
Nenhum passo foi inventado ou omitido.

## Deploy no Vercel (grátis, sem VM)

Este projeto está configurado para PostgreSQL. Para fazer deploy no Vercel:

1. Crie um banco PostgreSQL grátis no [Neon](https://neon.tech) ou [Supabase](https://supabase.com).
2. Copie a `DATABASE_URL` fornecida pelo provedor.
3. Conecte seu repositório GitHub ao [Vercel](https://vercel.com).
4. Adicione as variáveis de ambiente no painel do Vercel:
   - `DATABASE_URL` = sua string de conexão PostgreSQL
   - `AUTH_SECRET` = gere com `openssl rand -base64 32`
   - `AUTH_URL` = `https://seu-projeto.vercel.app`
   - `NODE_ENV` = `production`
5. O Vercel faz o deploy automático a cada `git push`.

Antes do primeiro deploy, rode localmente:
```bash
npx prisma db push
npm run db:seed
```

Isso cria as tabelas e popula os dados iniciais no banco PostgreSQL.
"# memorial-operacional" 
