# Washô

SaaS de gestão para lava-jatos. MVP com cadastro do lava-jato, equipe, clientes e veículos,
serviços e produtos, agenda e link público para o cliente acompanhar a lavagem.

Stack: React 19 + Vite + TypeScript, TanStack Query, react-hook-form + zod, Supabase (Auth, Postgres, RLS).
Arquitetura e convenções: [docs/ARQUITETURA.md](docs/ARQUITETURA.md). Design System: [docs/design-system](docs/design-system).

## Rodando localmente

Pré-requisitos: Node 22+ e o Docker Desktop (o Supabase local roda em containers).

```bash
npm install
npm run db:start          # sobe o Supabase local e aplica supabase/migrations
cp .env.example .env      # preencha VITE_SUPABASE_ANON_KEY com a chave que o db:start imprimiu
npm run gen:types         # opcional: regenera src/shared/api/database.types.ts a partir do banco
npm run dev               # http://127.0.0.1:5173
```

## Scripts

| Script | O que faz |
| --- | --- |
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | typecheck + build de produção |
| `npm test` | testes unitários (vitest) |
| `npm run lint` | ESLint (inclui as regras de camadas) |
| `npm run tokens` | regenera `tokens.css` a partir de `tokens.json` do Design System |
| `npm run db:reset` | recria o banco local com as migrations |

## Link de acompanhamento

Cada agendamento gera um token aleatório de 256 bits. O cliente abre `/acompanhar/<token>` sem login
e vê o status da lavagem. O link expira 30 minutos depois de a lavagem ficar *Pronto*
(ou na hora, se o agendamento for cancelado). A página lê os dados só pela RPC
`acompanhar_lavagem`, que devolve status, horários, placa, modelo, serviço e nome do lava-jato,
nunca dados pessoais do cliente.

## Ambiente de teste (temporário)

- App: https://webapp-washo.vercel.app (Vercel, time pessoal, região `gru1`)
- Banco: projeto Supabase `washo-test`, com as migrations de `supabase/migrations` aplicadas.
- Confirmação de e-mail **desligada** só neste ambiente (o SMTP embutido do Supabase envia no máximo 2 e-mails por hora).
  No projeto definitivo: ligar a confirmação, configurar SMTP próprio e trocar `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` na Vercel.
