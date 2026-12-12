# aula-cursodev

Projeto de aula do Curso.dev.

## Stack

- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Testes

- Toda rota (página ou rota de API) precisa de um teste E2E em `tests/`, espelhando o caminho da rota (ex.: `app/api/v1/status/route.ts` → `tests/api/v1/status/get.test.ts`).
- O teste E2E acessa o servidor de verdade via `fetch` (URL obtida com `inject("baseUrl")`) e o banco de verdade. Não use mocks do servidor nem do banco.
- Antes de rodar os testes, suba o banco com `npm run services:up`. O `tests/global-setup.ts` carrega o `.env.development`, espera o Postgres responder e inicia o `next start`.
