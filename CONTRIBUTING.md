# Como contribuir

O **Washô** é um repositório **público para leitura**, mas o software é **proprietário** (ver
[`LICENSE`](LICENSE)). Contribuições são limitadas ao mantenedor e a pessoas autorizadas com acesso
de escrita. Pull requests externos não são aceitos.

Ao contribuir, você concorda em seguir este guia, [`GOVERNANCE.md`](GOVERNANCE.md),
[`SECURITY.md`](SECURITY.md), [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md),
[`PRIVACY.md`](PRIVACY.md) e as instruções de [`AGENTS.md`](AGENTS.md).

> **Regra de ouro:** nunca versione dado de cliente, dado pessoal ou segredo. A leitura é protegida
> pela RLS por `lava_jato_id`; o front usa somente a chave anon e nunca a `service_role`. Se uma
> mudança enfraquecer qualquer uma dessas fronteiras, pare e peça revisão de segurança/privacidade.

## 1. Antes de começar

- Leia [`README.md`](README.md), [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md),
  [`docs/HANDOFF.md`](docs/HANDOFF.md) e [`docs/design-system/README.md`](docs/design-system/README.md).
- Confira as pendências e decisões de produto já registradas no `docs/HANDOFF.md` antes de propor
  algo que já foi decidido.
- Para segurança ou privacidade, **não abra issue pública**; siga [`SECURITY.md`](SECURITY.md).
- Mudanças significativas de arquitetura, banco ou produto devem ser discutidas em issue ou PR antes
  da implementação.

## 2. Ambiente de desenvolvimento

### 2.1 Pré-requisitos

- Node.js 22+ e npm 10+ (a versão local está em `.nvmrc`).
- Supabase CLI (já vem como devDependency; use via `npm run ...` ou `npx supabase`).
- Docker Desktop para rodar o Supabase local.
- Acesso ao repositório no GitHub e, quando necessário, ao projeto Supabase de teste.

### 2.2 Preparação

```bash
git clone https://github.com/felipevenas/webapp-washo.git
cd webapp-washo
npm install
cp .env.example .env.local
```

Preencha `.env.local` com os valores públicos do Supabase local (`VITE_SUPABASE_URL` e
`VITE_SUPABASE_ANON_KEY`) impressos por `npm run db:start`. O arquivo `.env` também é aceito pelo
Vite, mas `.env.local` é o recomendado. Ambos estão no `.gitignore`.

```bash
npm run db:start   # sobe o Supabase local e aplica supabase/migrations + seed
npm run gen:types  # opcional: regenera src/shared/api/database.types.ts
npm run dev        # http://127.0.0.1:5173
```

O seed é vazio de propósito: o lava-jato nasce pelo onboarding do próprio usuário
(`criar_lava_jato`). No ambiente local a confirmação de e-mail fica desligada pela configuração do
Supabase local; em produção ela deve estar ligada com SMTP próprio (ver `docs/HANDOFF.md`).

## 3. Branches e commits

### 3.1 Branches

Crie sempre a branch a partir da `main`:

- `feat/<descricao-curta>`
- `fix/<descricao-curta>`
- `docs/<descricao-curta>`
- `refactor/<descricao-curta>`
- `test/<descricao-curta>`
- `chore/<descricao-curta>`
- `security/<descricao-curta>`
- `db/<descricao-curta>`
- `ci/<descricao-curta>`

Descrições de branch em português, curtas e em kebab-case (ex.: `feat/convite-equipe`).

### 3.2 Commits

Use **Conventional Commits em português**:

```text
feat(agenda): adiciona filtro por status
fix(convites): evita reutilização do link de convite
docs: atualiza handoff e governança
refactor(visao-geral): isola cálculo de indicadores
test: cobre expiração do link de acompanhamento
chore: atualiza dependências
security: revoga execução anônima de função interna
ci: adiciona matriz de Node no workflow
```

Assuntos e corpos de commit são escritos em português. Mantenha commits focados: não misture
refatoração, formatação e mudança de comportamento no mesmo commit quando for possível evitar.

## 4. Padrões de código

### 4.1 Idioma e nomes

- Pastas de feature, arquivos, componentes, funções e variáveis de negócio: **português**
  (`PaginaAgenda`, `useClientes`, `clientesRepositorio`, `GavetaServico`).
- Pastas técnicas de `shared/` mantêm o nome atual (`api`, `ui`, `hooks`, `utils`, `contexts`,
  `design-system`).
- Tabelas e colunas: **português**, `snake_case`, tabelas no plural.
- Textos da interface e documentação: **pt-BR**, diretos e atômicos.
- Commits, branches, títulos, descrições e revisões de PR: **português**.

### 4.2 TypeScript e React

- TypeScript estrito; evite `any` e derive tipos do banco a partir de
  `src/shared/api/database.types.ts`.
- Regras de negócio ficam em `domain/` como funções puras, com schemas zod e testes.
- Todo acesso ao banco fica em `services/` (repositório com interface + implementação Supabase);
  componentes e páginas não chamam `supabase` diretamente.
- Casos de uso e cache ficam em `hooks/`, com TanStack Query (chaves, invalidação, estados de
  carregamento/erro).
- Componentes só exibem e emitem eventos; não fazem I/O.
- Páginas em `pages/` são finas e carregadas com `lazy` em `src/app/routes/Rotas.tsx`.
- Formulários usam `react-hook-form` + `zod`; campos vazios viram `null` no banco pelas funções
  `xParaBanco` do `domain`.
- Imports usam o alias `@/` e `import type` para tipos (`consistent-type-imports`).
- Não desligue regras do ESLint (`eslint-disable`) sem justificativa escrita no PR.

### 4.3 Fronteiras de arquitetura

As regras de [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md) são obrigatórias e parte delas é imposta
pelo ESLint:

- `src/shared/**` não importa de `src/features/**` nem de `src/app/**`.
- `features/*/domain` é TypeScript puro: não importa React, React Router, TanStack Query, Supabase,
  hooks nem UI.
- `features/*/services` não importa UI (componentes, páginas ou `shared/components`).
- `features/*/hooks` orquestram o repositório; não importam UI e não chamam `supabase` direto.
- Uma feature não importa de outra. Única exceção existente: `convites` usa `autenticacao` (domain e
  hooks de cadastro). Novas exceções precisam ser discutidas no PR.
- Toda consulta filtra por `lava_jato_id` via `useLavaJatoId()`, além da RLS.
- Uma responsabilidade por arquivo (SRP): repositório só acessa dados, hook só orquestra cache,
  componente só exibe, domínio só decide.

### 4.4 Design System e UI

Siga [`docs/design-system/README.md`](docs/design-system/README.md):

- Estilo só com classes `ws-*` (Design System) e `app-*` (layout do shell) e tokens `var(--…)`. Sem
  cor, raio, sombra, espaço ou tamanho de fonte literal em código novo.
- Evite `style={{…}}` novo; quando o valor for dinâmico (gráfico, grade, barra de progresso),
  justifique no PR e use tokens quando possível.
- Ícones somente pelo componente `Icone` (`src/shared/ui/Icone.tsx`), com o conjunto de traço do
  Design System (1,8 px, `currentColor`), sem MUI/Emotion. Ícone novo é registrado lá, não importado
  direto na tela.
- Reaproveite os componentes de `src/shared/ui` (`Botao`, `Campo*`, `Gaveta`,
  `DialogoConfirmacao`, `Tabela`, `EstadoVazio`, `MenuDeAcoes`, `StatusBadge`, `Placa`, `Icone`…).
- Detalhe e edição abrem em **gaveta** (`Gaveta`), não em modal. Uma ação primária por tela.
- Status sempre com os 5 nomes (Aguardando, Em lavagem, Finalização, Pronto, Cancelado), com texto
  além da cor. Placa em mono maiúsculo. Dinheiro `R$ 1.280,00` com `tabular-nums`.
- `bundle.css` e `bundle.js` do Design System não são editados à mão; `tokens.css` só muda via
  `npm run tokens` a partir de `src/shared/design-system/tokens.json`. A cópia do artefato fica em
  `docs/design-system/`; mantenha `docs/design-system/tokens.json` e
  `src/shared/design-system/tokens.json` iguais (hoje são idênticos).
- A marca `washô.` e a cor de ação `aqua` são provisórias (ver `docs/HANDOFF.md`).
- Trate estados de carregamento, vazio, erro e sem permissão; revise claro/escuro e responsividade
  (≤600 px, ≤900 px e ≥1280 px).

### 4.5 Acessibilidade

- Tudo funciona só com teclado (Tab, Shift+Tab, Enter, Espaço, Esc) com ordem de foco lógica.
- Foco visível em todos os elementos interativos.
- Gaveta, diálogo e menus prendem o foco, fecham com Esc e devolvem o foco a quem abriu.
- Todo campo tem rótulo; botão só com ícone tem nome acessível (`aria-label`).
- `aria-*` corretos (`aria-expanded`, `aria-current`, `aria-live` para mensagens assíncronas).
- Contraste AA (4.5:1 texto, 3:1 componentes) nos dois temas.
- Animações respeitam `prefers-reduced-motion`.
- Alvos de toque de pelo menos 44 px nas telas do pátio.
- Ao mudar formulários ou fluxos, teste também com zoom em 200%.

### 4.6 Banco de dados e RPCs

- Mudança de schema sempre em **nova** migração
  `supabase/migrations/<timestamp>_<descricao>.sql`. Nunca edite migração já aplicada.
- Toda tabela de negócio tem `lava_jato_id` com RLS (`lava_jato_id = (select
public.meu_lava_jato_id())`) e chaves estrangeiras compostas com `lava_jato_id`.
- `anon` só executa as RPCs públicas necessárias (`acompanhar_lavagem`, `ver_convite`,
  `portal_lava_jato`, `portal_horarios_disponiveis` e `portal_agendar`).
- Funções `security definer` usam `set search_path = ''`, validam `auth.uid()` e posse do
  lava-jato, e têm `revoke execute` de `public`/`anon` seguido de `grant execute` só para o papel
  necessário.
- O papel `funcionario` continua restrito à operação do pátio: lê o lava-jato, cria e edita
  clientes, veículos e agendamentos; não exclui nada nem escreve em serviços, produtos, equipe ou
  lava-jato. Preço e duração de agendamento vêm do serviço (trigger
  `proteger_preco_do_funcionario`).
- A `service_role` **não é usada** pelo Washô. Nunca a coloque no front, na Vercel, em logs ou no
  repositório.
- Check-in/fotos: bucket privado `checkin-fotos`, policies por `lava_jato_id` via
  `storage.foldername(name)`, RPC `confirmar_checkin` atômica (checklist + fotos + status
  `em_lavagem`); nunca expor URL pública nem PII em path/log.
- Financeiro/estoque: RLS e grants só para `dono`; estoque alterado apenas pela RPC
  `registrar_movimento_estoque`; receita automática idempotente ao ficar `pronto`.
- Portal público: `portal_lava_jato`, `portal_horarios_disponiveis` e `portal_agendar` não devolvem
  nome, telefone, e-mail ou histórico de clientes existentes; capacidade limitada por boxes ativos e
  lock por horário para evitar overbooking.
- Crie índices para as consultas esperadas e atualize `src/shared/api/database.types.ts` com
  `npm run gen:types`.
- Cubra RLS/permissões com teste SQL em `supabase/tests/` (transação desfeita no fim; falha =
  exceção `FALHOU: ...`). Rode `npm run db:reset` antes.

## 5. Testes e portões de qualidade

- Regra nova de `domain` exige teste unitário com Vitest.
- Fluxo alterado exige teste de componente/integração quando aplicável e validação manual.
- Teste estados de carregamento, vazio, erro, sem permissão e link expirado.
- Não use dados reais de clientes em testes, issues, capturas ou logs.

Antes de abrir um PR, rode:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Para mudanças de banco, rode também:

```bash
npm run db:reset
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -v ON_ERROR_STOP=1 -f supabase/tests/contas_da_equipe.sql
```

> O script `npm run test:e2e` ainda não tem configuração do Playwright nem specs no repositório
> (pendência registrada em `docs/HANDOFF.md`). Quando o fluxo mudar, faça a validação manual no
> navegador e registre nas evidências do PR.

## 6. Documentação

Documentação faz parte da Definition of Done. Atualize os documentos afetados:

| Mudança                                  | Documentos                                                            |
| ---------------------------------------- | --------------------------------------------------------------------- |
| Comportamento ou fluxo visível           | `README.md`, `CHANGELOG.md`                                           |
| Estrutura, camadas ou rotas              | `docs/ARQUITETURA.md`                                                 |
| Banco, RLS, grants ou RPC                | migração + `docs/ARQUITETURA.md`, `SECURITY.md` quando mudar controle |
| Segurança                                | `SECURITY.md`                                                         |
| Dado pessoal, retenção ou LGPD           | `PRIVACY.md`                                                          |
| Design System ou componente              | `docs/design-system/`                                                 |
| Pendência, decisão de produto ou handoff | `docs/HANDOFF.md`                                                     |
| Governança, templates ou processo        | `GOVERNANCE.md`, `CONTRIBUTING.md`, `AGENTS.md`                       |
| Variável de ambiente                     | `.env.example`                                                        |
| Qualquer mudança relevante               | `CHANGELOG.md` em `[Não lançado]`                                     |

Decisões arquiteturais significativas devem ser registradas em issue/PR e refletidas em
`docs/ARQUITETURA.md` e/ou `docs/HANDOFF.md`. Quando o projeto adotar ADRs, elas ficarão em
`docs/adr/`.

## 7. Processo de pull request

Títulos, descrições, checklists e respostas de revisão são escritos em **português**.

1. Crie a branch a partir de `main`.
2. Implemente a mudança com testes e documentação.
3. Rode os portões de qualidade localmente.
4. Abra o PR usando o template oficial (`.github/pull_request_template.md`).
5. Preencha tipo de mudança, escopo, evidências, checklist de segurança/privacidade e plano de
   rollback.
6. Peça revisão ao mantenedor. Mudanças sensíveis (autenticação, convite, permissão/papel, RLS,
   dados pessoais, segredos, CI/deploy ou migração destrutiva) exigem segunda revisão.
7. Responda aos comentários e mantenha a branch atualizada.
8. Faça merge somente com CI verde e aprovação registrada (ver exceção do mantenedor solo em
   [`GOVERNANCE.md`](GOVERNANCE.md)).

### 7.1 Tamanho do PR

- Prefira PRs pequenos e revisáveis.
- Separe refatoração de mudança de comportamento.
- Separe atualização de dependência de trabalho de feature.
- Em mudanças grandes, explique a sequência e considere PRs empilhados.

### 7.2 Revisão

- Revisões devem ser feitas assim que possível, idealmente em até 2 dias úteis.
- Revise correção, segurança, privacidade, acessibilidade, testes, arquitetura e documentação, não
  só estilo.
- Comentários de revisão são em português e devem indicar o motivo ou uma sugestão concreta.

## 8. Regras de segurança e privacidade

- Nunca versione segredos, tokens, senhas, chaves `service_role`, `.env` ou capturas não redigidas.
- Nunca coloque segredo em variável `VITE_*`: o front usa somente `VITE_SUPABASE_URL` e
  `VITE_SUPABASE_ANON_KEY`.
- Não registre em log nome, telefone, e-mail, placa real, token ou senha de cliente.
- Não use dados pessoais de produção em desenvolvimento, testes, issues ou screenshots.
- O link público de acompanhamento nunca devolve dado pessoal do cliente; o link de convite só
  guarda o hash do token no banco.
- Mudança em autenticação, convite, permissão/papel, RLS, dados pessoais, headers/CSP ou
  integrações exige revisão de segurança/privacidade registrada no PR.
- Reporte vulnerabilidades em privado conforme [`SECURITY.md`](SECURITY.md).

## 9. Definition of Done

Uma contribuição está concluída quando:

- o comportamento atende ao requisito aceito e às decisões registradas no `docs/HANDOFF.md`;
- lint (sem erros), typecheck, testes e build estão verdes;
- regras novas de domínio têm teste e mudanças de banco têm teste SQL;
- estados de carregamento, vazio, erro, sem permissão e link expirado são tratados;
- claro/escuro, responsividade e acessibilidade foram revisados;
- checklists de segurança e privacidade foram revisados;
- documentação afetada e `CHANGELOG.md` foram atualizados;
- o template de PR foi preenchido com evidências e plano de rollback;
- o registro de release foi atualizado quando aplicável.

## 10. Dúvidas

Abra uma issue interna com a label `question` ou fale diretamente com o mantenedor. Não abra issue
pública para vulnerabilidade, dado pessoal ou assunto confidencial.
