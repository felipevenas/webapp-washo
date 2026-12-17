# Instruções para agentes de IA

## Antes de mudar código

- Leia `README.md`, `docs/ARQUITETURA.md`, `docs/HANDOFF.md` e
  `docs/design-system/README.md`.
- Leia a seção **Pendências** e **Decisões de produto** do `docs/HANDOFF.md` e não reabra decisões já
  tomadas sem pedido explícito do dono.
- Preserve a convenção de nomes: pastas/arquivos/domínio/banco em português; pastas técnicas de
  `src/shared` como estão (`api`, `ui`, `hooks`, `utils`, `contexts`, `design-system`).
- Nunca coloque segredo em `VITE_*`, código, testes, issues, capturas ou logs.
- Trate toda linha de negócio como isolada por `lava_jato_id`; além da RLS, toda consulta do front
  filtra por esse campo via `useLavaJatoId()`.
- Não crie repositório remoto, não altere visibilidade e não mude configurações do GitHub sem pedido
  explícito do dono. O repositório já é público para leitura e proprietário.

## Regras de arquitetura

- `src/shared/**` não importa `@/features/*` nem `@/app/*`.
- `features/*/domain` é TypeScript puro: sem React, React Router, TanStack, Supabase, UI ou hooks.
- `features/*/services` é o único lugar que toca o banco e não importa UI.
- `features/*/hooks` orquestram TanStack Query consumindo o repositório; não chamam `supabase` direto.
- Componentes só exibem; páginas são finas e carregadas com `lazy` em `src/app/routes/Rotas.tsx`.
- Uma feature não importa outra. Única exceção: `convites` usa `autenticacao` (domain e hooks de
  cadastro).
- Páginas → components/hooks → services → domain.
- Não desligue regras do ESLint sem justificativa escrita no PR. Não introduza `any`.

## Regras de banco

- Migrações são forward-only; crie uma nova em `supabase/migrations/<timestamp>_<descricao>.sql` e
  nunca edite migração já aplicada.
- Toda tabela nova tem RLS por `lava_jato_id`, chaves estrangeiras compostas com `lava_jato_id`,
  grants explícitos e mínimos e índices para as consultas esperadas.
- Funções `security definer` usam `set search_path = ''`, validam `auth.uid()` e posse do lava-jato e
  revogam execução de `public`/`anon` antes do grant mínimo.
- `anon` só pode executar `acompanhar_lavagem` e `ver_convite`.
- O Washô não usa `service_role` em lugar nenhum. Não a adicione ao código, à Vercel ou a scripts.
- Papel `funcionario` continua restrito à operação do pátio: lê o lava-jato, cria/edita clientes,
  veículos e agendamentos; não exclui nada nem escreve em catálogo, equipe ou lava-jato. Preço e
  duração de agendamento são copiados do serviço (trigger `proteger_preco_do_funcionario`).
- Testes SQL ficam em `supabase/tests/`, rodam numa transação desfeita no fim e devem cobrir RLS,
  grants, isolamento entre lava-jatos, papéis e links públicos.
- Depois de mudar o schema, rode `npm run gen:types` para atualizar
  `src/shared/api/database.types.ts`.

## Design System e UI

- Use somente classes `ws-*` (Design System), `app-*` (layout do shell) e tokens `var(--…)`.
- Não use cor, raio, sombra, espaço ou fonte literal em código novo; evite `style={{…}}` novo salvo
  valor dinâmico justificado (gráfico, grade, barra).
- Reaproveite `src/shared/ui` (`Botao`, `Campo*`, `Gaveta`, `DialogoConfirmacao`, `Tabela`,
  `EstadoVazio`, `MenuDeAcoes`, `StatusBadge`, `Placa`, `Icone` etc.). Ícones só pelo `Icone`.
- Detalhe e edição abrem em gaveta, não em modal. Uma ação primária por tela.
- Status sempre com os cinco nomes (Aguardando, Em lavagem, Finalização, Pronto, Cancelado), com texto
  além da cor. Placa em mono maiúsculo. Dinheiro `R$ 1.280,00` com `tabular-nums`.
- `bundle.css` e `bundle.js` do Design System não são editados à mão. `tokens.css` é gerado por
  `npm run tokens` a partir de `src/shared/design-system/tokens.json`; a cópia do artefato fica em
  `docs/design-system/`. Mantenha `docs/design-system/tokens.json` e
  `src/shared/design-system/tokens.json` sincronizados.
- Marca `washô.` e cor de ação `aqua` são provisórias; não as altere sem decisão de produto.
- Carregamento, vazio, erro e sem permissão devem estar tratados; revise temas claro/escuro,
  responsividade (≤600 px, ≤900 px, ≥1280 px), teclado, foco, AA e `prefers-reduced-motion`.
- Alvos de toque de 44 px nas telas do pátio.

## Segurança e privacidade

- Não registre CPF, nome, telefone, e-mail, placa real, tokens ou senhas em logs, erros ou toasts.
- O link público de acompanhamento não devolve dado pessoal do cliente. O convite guarda só o hash do
  token; token inválido/expirado/usado responde igual.
- Headers de `vercel.json` (CSP etc.) devem continuar válidos; `style-src 'unsafe-inline'` é
  necessário hoje pelo MUI/emotion.
- Mudança em autenticação, convite, permissão/papel, RLS, Storage, dados pessoais, segredos, CI,
  headers ou integrações exige revisão de segurança/privacidade antes de ser declarada pronta.
- Nunca use dados reais de clientes em desenvolvimento, testes, issues ou capturas. O repositório é
  público para leitura.
- Vulnerabilidades são reportadas em privado conforme `SECURITY.md`.

## Pull requests

- Use sempre `.github/pull_request_template.md`.
- Escreva assuntos/corpos de commit, títulos, descrições, checklists e respostas de revisão em
  português. Código, comandos e identificadores permanecem como estão; a UI é pt-BR.
- Rode antes de abrir o PR:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

- Para mudança de banco, rode também `npm run db:reset` e os testes SQL de `supabase/tests/` (o CI
  roda todos os arquivos no job de banco).
- Inclua evidências (saída de comandos, testes, capturas redigidas) e plano de rollback.
- Atualize `CHANGELOG.md` na seção `[Não lançado]` e os documentos afetados (`README.md`,
  `docs/ARQUITETURA.md`, `docs/HANDOFF.md`, `docs/design-system/`, `SECURITY.md`, `PRIVACY.md`,
  `GOVERNANCE.md`, `AGENTS.md`).
- O script `npm run test:e2e` ainda não tem configuração do Playwright nem specs; não presuma que ele
  funcione. Ao mudar fluxo crítico, registre a validação manual nas evidências e verifique o
  `docs/HANDOFF.md`.

## Definition of Done

O comportamento atende ao requisito e às decisões do `docs/HANDOFF.md`; lint sem erros, typecheck,
testes e build verdes; regras novas testadas; estados de carregamento/vazio/erro/sem permissão
tratados; acessibilidade, responsividade e temas revisados; segurança/privacidade revisadas; docs,
`CHANGELOG.md` e template de PR atualizados.
