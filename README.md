# Washô

SaaS de gestão para lava-jatos. MVP com cadastro do lava-jato, equipe, clientes e veículos,
serviços e produtos, agenda, operação (kanban/boxes), check-in com fotos, financeiro, estoque,
configurações, link público para o cliente acompanhar a lavagem e portal público de agendamento.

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

Opcionalmente defina `VITE_APP_URL` (ex.: `https://webapp-washo.vercel.app`) para que os links
públicos compartilhados (portal de agendamento, acompanhamento e WhatsApp) usem o domínio publicado
em vez de `http://localhost:5173` durante o desenvolvimento local.

## Scripts

| Script | O que faz |
| --- | --- |
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | typecheck + build de produção |
| `npm test` | testes unitários (vitest) |
| `npm run lint` | ESLint (inclui as regras de camadas) |
| `npm run typecheck` | checagem de tipos com `tsc --noEmit` |
| `npm run tokens` | regenera `tokens.css` a partir de `tokens.json` do Design System |
| `npm run db:reset` | recria o banco local com as migrations |

## Link de acompanhamento

Cada agendamento gera um token aleatório de 256 bits. O cliente abre `/acompanhar/<token>` sem login
e vê o status da lavagem. O link expira 30 minutos depois de a lavagem ficar *Pronto*
(ou na hora, se o agendamento for cancelado). A página lê os dados só pela RPC
`acompanhar_lavagem`, que devolve status, horários, placa, modelo, serviço, nome e slug do lava-jato,
nunca dados pessoais do cliente.

## Portal público de agendamento

O dono configura o slug e o expediente em **Configurações**. O cliente abre `/agendar/<slug>`, escolhe
serviço (com setas de anterior/próximo), data e horário livre, informa nome, telefone, placa e modelo,
e envia uma solicitação. A equipe recebe a notificação no sino, analisa em **Agenda → Externos**,
aceita (o agendamento entra na agenda com o link de acompanhamento) ou recusa; após aceitar, envia a
confirmação e o link pelo WhatsApp em um clique. As RPCs públicas `portal_lava_jato`,
`portal_horarios_disponiveis` e `portal_agendar` não devolvem dados de clientes existentes, e a
capacidade considera agendamentos confirmados + solicitações pendentes para evitar conflito de
horários.

## Módulos

- **Painel:** Visão geral (com agendamento rápido), Operação (kanban com arraste livre e botão de
  WhatsApp com o link do veículo), Agenda (com aba de agendamentos externos do portal), Check-in,
  Clientes, Financeiro, Estoque (abas Estoque, Produtos e Serviços e preços), Equipe e Configurações.
- **Cliente sem login:** acompanhamento e agendamento pelo portal público.
- **Conta:** cadastro/login com recuperação de senha por e-mail (`/recuperar-senha` e
  `/redefinir-senha`).

## Ambiente de teste (temporário)

- App: https://webapp-washo.vercel.app (Vercel, time pessoal, região `gru1`)
- Banco: projeto Supabase `washo-test`, com as migrations de `supabase/migrations` aplicadas.
- Confirmação de e-mail **desligada** só neste ambiente (o SMTP embutido do Supabase envia no máximo 2 e-mails por hora).
  No projeto definitivo: ligar a confirmação, configurar SMTP próprio e trocar `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` na Vercel.
