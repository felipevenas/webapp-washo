# Instruções para agentes de IA

Este arquivo consolida as regras de `CONTRIBUTING.md`, `GOVERNANCE.md`, `SECURITY.md`,
`PRIVACY.md` e `CODE_OF_CONDUCT.md`. Em caso de dúvida, prevalecem os documentos originais.

## Escopo do repositório

- O Washô é software proprietário (ver `LICENSE`) em repositório público apenas para leitura.
  Contribuições são limitadas ao mantenedor e a pessoas autorizadas; não aceite PRs externos.
- Não crie repositório remoto, não altere visibilidade e não mude configurações do GitHub sem pedido
  explícito do dono.
- Para segurança ou privacidade, não abra issue pública: siga `SECURITY.md`.
- Mudanças significativas de arquitetura, banco ou produto devem ser discutidas em issue ou PR antes
  da implementação.
- Dúvidas: issue interna com a label `question` ou fale com o mantenedor; nunca abra issue pública
  para vulnerabilidade, dado pessoal ou assunto confidencial.

## Antes de mudar código

- Leia `README.md`, `docs/ARQUITETURA.md`, `docs/HANDOFF.md` e
  `docs/design-system/README.md`.
- Leia a seção **Pendências** e **Decisões de produto** do `docs/HANDOFF.md` e não reabra decisões já
  tomadas sem pedido explícito do dono.
- Preserve a convenção de nomes: pastas/arquivos/domínio/banco em português; pastas técnicas de
  `src/shared` como estão (`api`, `ui`, `hooks`, `utils`, `contexts`, `design-system`).
- Tabelas e colunas em português, `snake_case`, tabelas no plural. Textos da interface e documentação
  em pt-BR, diretos e atômicos.
- Nunca coloque segredo em `VITE_*`, código, testes, issues, capturas ou logs.
- Trate toda linha de negócio como isolada por `lava_jato_id`; além da RLS, toda consulta do front
  filtra por esse campo via `useLavaJatoId()`.

## Ambiente de desenvolvimento

- Node.js 22+ e npm 10+ (versão em `.nvmrc`), Supabase CLI (devDependency) e Docker Desktop.
- Configure `.env.local` (recomendado; `.env` também é aceito e ambos são ignorados) com os valores
  públicos impressos por `npm run db:start`, usando apenas `VITE_SUPABASE_URL` e
  `VITE_SUPABASE_ANON_KEY`.
- Comandos principais: `npm run db:start` (sobe o Supabase local e aplica migrações + seed),
  `npm run gen:types` (regenera `src/shared/api/database.types.ts`), `npm run dev`
  (`http://127.0.0.1:5173`) e `npm run tokens`.
- O seed é vazio de propósito: o lava-jato nasce pelo onboarding do próprio usuário
  (`criar_lava_jato`). No ambiente local a confirmação de e-mail fica desligada; em produção deve
  ficar ligada com SMTP próprio.
- Nunca use dados reais de clientes em desenvolvimento, testes, issues ou capturas.

## Branches e commits

- Crie sempre a branch a partir da `main`, com descrição curta em português e kebab-case:
  `feat/`, `fix/`, `docs/`, `refactor/`, `test/`, `chore/`, `security/`, `db/`, `ci/`
  (ex.: `feat/convite-equipe`).
- Use Conventional Commits em português: `feat(agenda): adiciona filtro por status`,
  `fix(convites): evita reutilização do link de convite`, `docs: atualiza handoff e governança`,
  `security: revoga execução anônima de função interna`, `ci: adiciona matriz de Node no workflow`.
- Mantenha commits focados: não misture refatoração, formatação e mudança de comportamento no mesmo
  commit quando for possível evitar.
- Escreva assuntos/corpos de commit, títulos, descrições, checklists e respostas de revisão em
  português. Código, comandos e identificadores permanecem como estão; a UI é pt-BR.

## Regras de arquitetura

- `src/shared/**` não importa `@/features/*` nem `@/app/*`.
- `features/*/domain` é TypeScript puro: sem React, React Router, TanStack, Supabase, UI ou hooks.
- `features/*/services` é o único lugar que toca o banco e não importa UI.
- `features/*/hooks` orquestram TanStack Query consumindo o repositório; não chamam `supabase` direto.
- Componentes só exibem e emitem eventos; páginas são finas e carregadas com `lazy` em
  `src/app/routes/Rotas.tsx`.
- Uma feature não importa outra. Única exceção: `convites` usa `autenticacao` (domain e hooks de
  cadastro).
- Páginas → components/hooks → services → domain.
- Regras de negócio ficam em `domain/` como funções puras, com schemas zod e testes.
- Formulários usam `react-hook-form` + `zod`; campos vazios viram `null` no banco pelas funções
  `xParaBanco` do domain.
- TypeScript estrito; derive tipos de `src/shared/api/database.types.ts`; não introduza `any`.
- Imports usam o alias `@/` e `import type` para tipos (`consistent-type-imports`).
- Não desligue regras do ESLint (`eslint-disable`) sem justificativa escrita no PR.
- Uma responsabilidade por arquivo (SRP): repositório só acessa dados, hook só orquestra cache,
  componente só exibe, domínio só decide.

## Regras de banco

- Migrações são forward-only; crie uma nova em `supabase/migrations/<timestamp>_<descricao>.sql` e
  nunca edite migração já aplicada.
- Toda tabela nova tem RLS por `lava_jato_id` (`lava_jato_id = (select public.meu_lava_jato_id())`),
  chaves estrangeiras compostas com `lava_jato_id`, grants explícitos e mínimos (por papel e por
  coluna quando couber) e índices para as consultas esperadas.
- Funções `security definer` usam `set search_path = ''`, validam `auth.uid()` e posse do lava-jato e
  revogam execução de `public`/`anon` antes do grant mínimo.
- `anon` só pode executar `acompanhar_lavagem`, `ver_convite`, `portal_lava_jato`,
  `portal_horarios_disponiveis` e `portal_agendar`.
- O bucket `checkin-fotos` é privado (sem leitura anônima); o caminho começa pelo `lava_jato_id` e as
  policies de `storage.objects` restringem upload/leitura à equipe do próprio lava-jato.
- Confirmação de check-in, movimentação de estoque e portal usam RPCs `security definer` com
  `set search_path = ''`, validação de `auth.uid()`/papel/tenant e grants mínimos. Escrita direta nas
  tabelas de check-in/financeiro/estoque/movimentos não é concedida a `authenticated` quando a regra
  é da RPC.
- O Washô não usa `service_role` em lugar nenhum. Não a adicione ao código, à Vercel, a logs ou a
  scripts.
- Papel `funcionario` continua restrito à operação do pátio: lê o lava-jato, cria/edita clientes,
  veículos e agendamentos; não exclui nada nem escreve em catálogo, equipe ou lava-jato. Preço e
  duração de agendamento são copiados do serviço (trigger `proteger_preco_do_funcionario`).
- Testes SQL ficam em `supabase/tests/`, rodam numa transação desfeita no fim (falha = exceção
  `FALHOU: ...`) e devem cobrir RLS, grants, isolamento entre lava-jatos, papéis e links públicos.
- Rode `npm run db:reset` antes dos testes SQL e, depois de mudar o schema, rode `npm run gen:types`
  para atualizar `src/shared/api/database.types.ts`.

## Design System e UI

- Use somente classes `ws-*` (Design System), `app-*` (layout do shell) e tokens `var(--…)`.
- Não use cor, raio, sombra, espaço ou tamanho de fonte literal em código novo; evite `style={{…}}`
  novo salvo valor dinâmico justificado (gráfico, grade, barra de progresso), usando tokens quando
  possível.
- Reaproveite `src/shared/ui` (`Botao`, `Campo*`, `Gaveta`, `DialogoConfirmacao`, `Tabela`,
  `EstadoVazio`, `MenuDeAcoes`, `StatusBadge`, `Placa`, `Icone` etc.). Ícones só pelo componente
  `Icone` (`src/shared/ui/Icone.tsx`); ícone novo é registrado lá, não importado direto na tela.
- Detalhe e edição abrem em gaveta (`Gaveta`), não em modal. Uma ação primária por tela.
- Status sempre com os cinco nomes (Aguardando, Em lavagem, Finalização, Pronto, Cancelado), com
  texto além da cor. Placa em mono maiúsculo. Dinheiro `R$ 1.280,00` com `tabular-nums`.
- `bundle.css` e `bundle.js` do Design System não são editados à mão. `tokens.css` é gerado por
  `npm run tokens` a partir de `src/shared/design-system/tokens.json`; a cópia do artefato fica em
  `docs/design-system/`. Mantenha `docs/design-system/tokens.json` e
  `src/shared/design-system/tokens.json` sincronizados (hoje são idênticos).
- Marca `washô.` e cor de ação `aqua` são provisórias; não as altere sem decisão de produto.
- Carregamento, vazio, erro e sem permissão devem estar tratados; revise temas claro/escuro,
  responsividade (≤600 px, ≤900 px, ≥1280 px), teclado, foco, AA e `prefers-reduced-motion`.
- Alvos de toque de 44 px nas telas do pátio.

## Acessibilidade

- Tudo funciona só com teclado (Tab, Shift+Tab, Enter, Espaço, Esc) com ordem de foco lógica e foco
  visível em todos os elementos interativos.
- Gaveta, diálogo e menus prendem o foco, fecham com Esc e devolvem o foco a quem abriu.
- Todo campo tem rótulo; botão só com ícone tem nome acessível (`aria-label`).
- Use `aria-*` corretos (`aria-expanded`, `aria-current`, `aria-live` para mensagens assíncronas).
- Contraste AA (4.5:1 texto, 3:1 componentes) nos dois temas e animações respeitando
  `prefers-reduced-motion`.
- Ao mudar formulários ou fluxos, teste também com zoom em 200%.

## Testes e portões de qualidade

- Regra nova de `domain` exige teste unitário com Vitest.
- Fluxo alterado exige teste de componente/integração quando aplicável e validação manual no
  navegador registrada nas evidências do PR.
- Teste estados de carregamento, vazio, erro, sem permissão e link expirado.
- Antes de abrir o PR, rode:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

- Para mudança de banco, rode também `npm run db:reset` e todos os arquivos de teste SQL de
  `supabase/tests/` (o CI roda todos no job de banco), por exemplo:

```bash
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -v ON_ERROR_STOP=1 -f supabase/tests/contas_da_equipe.sql
```

- O script `npm run test:e2e` ainda não tem configuração do Playwright nem specs no repositório; não
  presuma que ele funcione. Ao mudar fluxo crítico, faça a validação manual e verifique o
  `docs/HANDOFF.md`.

## Documentação

Documentação faz parte da Definition of Done. Atualize os documentos afetados:

| Mudança                                  | Documentos                                                        |
| ---------------------------------------- | ----------------------------------------------------------------- |
| Comportamento ou fluxo visível           | `README.md`, `CHANGELOG.md`                                       |
| Estrutura, camadas ou rotas              | `docs/ARQUITETURA.md`                                             |
| Banco, RLS, grants ou RPC                | migração + `docs/ARQUITETURA.md`, `SECURITY.md` quando mudar controle |
| Segurança                                | `SECURITY.md`                                                     |
| Dado pessoal, retenção ou LGPD           | `PRIVACY.md`                                                      |
| Design System ou componente              | `docs/design-system/`                                             |
| Pendência, decisão de produto ou handoff | `docs/HANDOFF.md`                                                 |
| Governança, templates ou processo        | `GOVERNANCE.md`, `CONTRIBUTING.md`, `AGENTS.md`                   |
| Variável de ambiente                     | `.env.example`                                                    |
| Qualquer mudança relevante               | `CHANGELOG.md` em `[Não lançado]`                                 |

- Atualize `CHANGELOG.md` na seção `[Não lançado]`, na subseção certa (`Adicionado`, `Alterado`,
  `Corrigido`, `Removido`, `Segurança`).
- Decisões arquiteturais significativas devem ser registradas em issue/PR e refletidas em
  `docs/ARQUITETURA.md` e/ou `docs/HANDOFF.md`. Quando o projeto adotar ADRs, elas ficarão em
  `docs/adr/`.

## Segurança e privacidade

- Nunca versione segredos, tokens, senhas, chaves `service_role`, `.env` ou capturas não redigidas.
- Nunca coloque segredo em variável `VITE_*`: o front usa somente `VITE_SUPABASE_URL` e
  `VITE_SUPABASE_ANON_KEY`.
- Não registre CPF, nome, telefone, e-mail, placa real, tokens ou senhas em logs, erros ou toasts.
- Nunca use dados pessoais de produção em desenvolvimento, testes, issues ou capturas. O repositório
  é público para leitura.
- O link público de acompanhamento não devolve dado pessoal do cliente. O convite guarda só o hash do
  token no banco; token inválido/expirado/usado responde igual.
- Headers de `vercel.json` (CSP etc.) devem continuar válidos; `style-src 'unsafe-inline'` segue
  necessário para estilos dinâmicos do Design System (variáveis CSS de progresso/posição). O front
  não usa mais MUI/Emotion (ícones de traço próprios em `Icone`).
- Mudança em autenticação, convite, permissão/papel, RLS, Storage, dados pessoais, segredos, CI,
  headers ou integrações exige revisão de segurança/privacidade registrada no PR antes de ser
  declarada pronta.
- Vulnerabilidades são reportadas em privado conforme `SECURITY.md`.

## Processo de pull request

- Use sempre `.github/pull_request_template.md`, preenchendo tipo de mudança, escopo, evidências,
  checklist de segurança/privacidade e plano de rollback.
- Fluxo: branch a partir de `main` → implementação com testes e documentação → portões de qualidade
  locais → PR com template → revisão do mantenedor → responder comentários e manter a branch
  atualizada → merge somente com CI verde e aprovação registrada (ver exceção do mantenedor solo em
  `GOVERNANCE.md`).
- Mudanças sensíveis (autenticação, convite, permissão/papel, RLS, dados pessoais, segredos,
  CI/deploy ou migração destrutiva) exigem segunda revisão.
- Prefira PRs pequenos e revisáveis; separe refatoração de mudança de comportamento e atualização de
  dependência de trabalho de feature. Em mudanças grandes, explique a sequência e considere PRs
  empilhados.
- Revisões devem cobrir correção, segurança, privacidade, acessibilidade, testes, arquitetura e
  documentação, não só estilo; comentários em português com motivo ou sugestão concreta; idealmente
  em até 2 dias úteis.

## Definition of Done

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
