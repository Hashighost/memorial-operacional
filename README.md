# Memorial – Sistema de Gestão Operacional

Sistema web profissional para gestão, execução, acompanhamento e fiscalização das rotinas de abertura e verificação dos equipamentos das salas de exposição do **Memorial das Vítimas dos Conflitos Políticos**.

## Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS
- Prisma ORM + **SQLite** (em produção pode ser trocado para PostgreSQL alterando `provider` no `prisma/schema.prisma` e `DATABASE_URL`)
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

1. Copiar `.env.example` para `.env` (o `DATABASE_URL` já aponta para o SQLite local).
2. `npm install`
3. `npx prisma db push`
4. `npm run db:seed`
5. `npm run dev`

Validar que compila para produção: `npm run build`.

## Fases de desenvolvimento

1. ✅ Análise + arquitectura + schema + seed dos procedimentos
2. ✅ Layouts + identidade visual + login funcional
3. 🔶 Autenticação + protecção de rotas (gestão de operadores por fazer)
4. 🔶 Execução de checklists + entrega para vistoria (ocorrências por fazer)
5. ⬜ Dashboard admin + vistorias
6. ⬜ Histórico + relatórios PDF
7. ⬜ Testes mobile + PWA + produção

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
