# Pull Request

> Escreva este pull request em **português**. Código, comandos e identificadores permanecem como
> estão. Marque os itens que se aplicam; para o que não se aplica, escreva `(n/a)` e o motivo ao
> lado. PR com checklist incompleto não é revisado.
>
> Antes de abrir: leia [`CONTRIBUTING.md`](../CONTRIBUTING.md),
> [`GOVERNANCE.md`](../GOVERNANCE.md), [`docs/ARQUITETURA.md`](../docs/ARQUITETURA.md),
> [`docs/HANDOFF.md`](../docs/HANDOFF.md) e [`docs/design-system/README.md`](../docs/design-system/README.md).

## Resumo

Descreva a mudança e o problema ou funcionalidade que ela resolve.

---

## Tipo de mudança

- [ ] Funcionalidade (`feature`)
- [ ] Correção de bug (`bug`)
- [ ] Endurecimento ou correção de segurança (`security`)
- [ ] Privacidade / LGPD (`privacy`)
- [ ] Refatoração sem mudança de comportamento (`refactor`)
- [ ] Documentação (`documentation`)
- [ ] Testes e QA (`test`)
- [ ] Design, Design System, responsividade ou acessibilidade (`design`, `accessibility`)
- [ ] Banco de dados, migração, RLS ou RPC (`database`)
- [ ] Infraestrutura, CI/CD ou governança (`ci/cd`, `governance`)
- [ ] Atualização de dependência (`dependencies`)
- [ ] Mudança incompatível (`breaking-change`)

## Escopo

- Features/rotas afetadas (ex.: `agendamentos`, `/agenda`):
- Papéis afetados (`dono`, `funcionario`, cliente no link público, sem login):
- Issue relacionada:
- Decisão de produto afetada (ver `docs/HANDOFF.md`):
- Mudança incompatível? Se sim, descreva o caminho de migração:

---

## Checklist de arquitetura (Feature-Based + Clean Architecture)

Referência: [`docs/ARQUITETURA.md`](../docs/ARQUITETURA.md).

- [ ] O código novo está em `src/features/<feature>/{domain,services,hooks,components,pages}` ou,
      se for reutilizável por mais de uma feature e não tiver regra de negócio, em `src/shared/`.
- [ ] `domain/` é TypeScript puro: tipos, schemas zod e regras. **Não** importa React, React Router,
      TanStack Query, Supabase, hooks nem UI.
- [ ] `services/` é repositório: expõe uma **interface** e uma **implementação Supabase**. É o
      **único** lugar que toca o banco. Não importa UI.
- [ ] `hooks/` são casos de uso: orquestram TanStack Query (chaves, cache, invalidação) consumindo o
      repositório. Não chamam `supabase` direto.
- [ ] `components/` só exibem e emitem eventos; não fazem I/O.
- [ ] `pages/` são finas: compõem componentes e hooks da feature (`export default`, carregadas com
      `lazy` em `src/app/routes/Rotas.tsx`).
- [ ] Dependências apontam só para dentro (`pages → components/hooks → services → domain`).
- [ ] `src/shared/**` não importa de `src/features/**` nem de `src/app/**`.
- [ ] Uma feature não importa de outra feature. Única exceção existente: `convites` usa
      `autenticacao` (domain e hooks de cadastro). Não crie novas exceções sem discutir no PR.
- [ ] Toda consulta filtra por `lava_jato_id` (via `useLavaJatoId()`), além da RLS.
- [ ] Campos vazios de formulário viram `null` no banco (função `xParaBanco` no `domain`).
- [ ] Sem `any` novo; tipos derivados de `src/shared/api/database.types.ts`.
- [ ] Nenhuma regra do ESLint foi desligada (`eslint-disable`) sem justificativa escrita no PR.

## Checklist de SOLID (ênfase em SRP)

- [ ] **SRP:** cada módulo/componente/hook tem **um único motivo para mudar** (repositório só acessa
      dados, hook só orquestra cache, componente só exibe, domínio só decide).
- [ ] Nenhum arquivo novo mistura responsabilidades (ex.: componente que formata, valida e grava).
      Arquivos que cresceram demais foram divididos.
- [ ] **OCP:** comportamento novo entra por extensão (novo caso no domínio, nova função), sem
      espalhar `if` por várias camadas.
- [ ] **LSP/ISP:** interfaces de repositório são pequenas e específicas; a implementação cumpre o
      contrato inteiro (inclusive erros).
- [ ] **DIP:** hooks dependem da interface do repositório, não de detalhes do Supabase.
- [ ] Sem abstração especulativa: nenhuma camada, factory ou genérico sem uso real.
- [ ] Sem código morto, `console.log` esquecido ou TODO sem issue.

## Checklist de organização e nomes

- [ ] Pastas de feature, arquivos, componentes, funções e variáveis de negócio em **português**
      (`PaginaAgenda`, `useClientes`, `clientesRepositorio`, `GavetaServico`).
- [ ] Pastas técnicas do `shared/` mantêm o nome atual (`api`, `ui`, `hooks`, `utils`, `contexts`,
      `design-system`).
- [ ] Tabelas e colunas novas em português, `snake_case`, tabelas no plural.
- [ ] Imports com o alias `@/` e `import type` para tipos (`consistent-type-imports`).
- [ ] Textos da interface em pt-BR, diretos e atômicos (`Cancelar`, não `Cancelar agendamento`).

## Checklist de Design System e UI

Referência: [`docs/design-system/README.md`](../docs/design-system/README.md).

- [ ] Estilo só com classes `ws-*` (Design System) e `app-*` (layout do shell) e tokens `var(--…)`.
- [ ] Nenhuma cor, raio, sombra, espaço ou tamanho de fonte literal (`#fff`, `12px`, `rgb(…)`) em
      código novo.
- [ ] Nenhum `style={{…}}` novo sem necessidade justificada no PR (ex.: valor dinâmico de gráfico,
      grade ou barra de progresso); quando possível, usa tokens `var(--…)`.
- [ ] Ícones só pelo componente `Icone` (`src/shared/ui/Icone.tsx`, Material Icons do MUI). Ícone
      novo foi registrado lá, não importado direto na tela.
- [ ] Reaproveita os componentes de `src/shared/ui` (`Botao`, `Campo*`, `Gaveta`,
      `DialogoConfirmacao`, `Tabela`, `EstadoVazio`, `MenuDeAcoes`, `StatusBadge`, `Placa`…) em vez
      de markup solto.
- [ ] Detalhe e edição abrem em **gaveta** (`Gaveta`), não em modal. Uma ação primária por tela.
- [ ] Status sempre com os 5 nomes (Aguardando, Em lavagem, Finalização, Pronto, Cancelado), com
      texto além da cor. Placa em mono maiúsculo. Dinheiro `R$ 1.280,00` com `tabular-nums`.
- [ ] `bundle.css` e `bundle.js` do Design System **não** foram editados à mão (a fonte é o artefato
      do DS; ver `docs/HANDOFF.md`). `tokens.css` só muda via `npm run tokens`, e
      `docs/design-system/tokens.json` e `src/shared/design-system/tokens.json` continuam iguais.
- [ ] Estados de carregamento, vazio, erro e sem permissão estão tratados.
- [ ] Revisado nos temas **claro e escuro**.

## Checklist de acessibilidade

- [ ] Tudo funciona só com teclado (Tab, Shift+Tab, Enter, Espaço, Esc) e a ordem de foco é lógica.
- [ ] Foco visível em todos os elementos interativos.
- [ ] Gaveta, diálogo e menus prendem o foco, fecham com Esc e devolvem o foco a quem abriu.
- [ ] Todo campo tem rótulo; botão só com ícone tem nome acessível (`aria-label`).
- [ ] `aria-*` corretos (`aria-expanded`, `aria-current`, `aria-live` para mensagens assíncronas).
- [ ] Contraste AA (4.5:1 texto, 3:1 componentes) nos dois temas.
- [ ] Animações respeitam `prefers-reduced-motion`.
- [ ] Alvos de toque de pelo menos 44 px nas telas do pátio.

## Checklist de responsividade

- [ ] Testado em **≤600 px** (celular), **≤900 px** (tablet do pátio) e desktop (≥1280 px).
- [ ] Sem rolagem horizontal, texto cortado ou sobreposição em nenhuma largura.

## Checklist de segurança e LGPD

- [ ] Nenhum segredo, token, senha, chave `service_role` ou token pessoal do Supabase no diff, no
      bundle, em logs ou em capturas. O front usa só `VITE_SUPABASE_URL` e
      `VITE_SUPABASE_ANON_KEY`.
- [ ] Toda tabela nova tem RLS por `lava_jato_id` e grants mínimos por coluna quando cabe.
- [ ] A autorização é aplicada no banco (RLS/RPC), não só escondendo botão na UI. O papel
      `funcionario` continua restrito à operação do pátio.
- [ ] Funções `security definer` têm `set search_path = ''`, validam `auth.uid()` e posse do
      lava-jato, e têm `grant execute` só para o papel necessário.
- [ ] Tokens públicos (acompanhamento, convite) continuam aleatórios, com expiração, e o link
      público não devolve dado pessoal do cliente.
- [ ] Dados pessoais coletados são o mínimo necessário e não aparecem em logs, erros ou toasts.
- [ ] Se um dado pessoal novo foi coletado, finalidade, base legal e retenção estão definidas em
      `PRIVACY.md` (e revisão jurídica registrada no `docs/HANDOFF.md` quando mudar o escopo).
- [ ] Mensagens de erro não vazam detalhes internos do banco.
- [ ] Headers de `vercel.json` (CSP etc.) continuam válidos.
- [ ] **Mudança em autenticação, convite, permissão/papel, RLS ou dado pessoal:** revisão de
      segurança pedida e registrada neste PR.

## Checklist de banco de dados (se aplicável)

- [ ] Mudança de schema em **nova** migração `supabase/migrations/<timestamp>_<descricao>.sql`.
      Nenhuma migração já aplicada foi editada.
- [ ] Teste SQL em `supabase/tests/` cobrindo RLS/permissões da mudança, rodado localmente após
      `npm run db:reset`.
- [ ] `src/shared/api/database.types.ts` regenerado com `npm run gen:types`.
- [ ] A migração é aditiva ou tem plano de rollback descrito abaixo.

## Como foi testado?

- [ ] **Tipos:** `npm run typecheck`
- [ ] **Lint:** `npm run lint` (sem erros)
- [ ] **Testes unitários:** `npm test` (regras novas de `domain` têm teste com Vitest)
- [ ] **Build:** `npm run build`
- [ ] **Banco:** `npm run db:reset` + `psql … -f supabase/tests/<arquivo>.sql`
- [ ] **Manual:** fluxo percorrido no navegador como dono e como funcionário (e no link público
      quando aplicável)

Descreva as validações e como reproduzi-las localmente:

## Checklist de documentação e commits

- [ ] Commits em Conventional Commits **em português** (`feat(agenda): adiciona filtro por status`).
- [ ] `CHANGELOG.md` atualizado na seção `[Não lançado]`.
- [ ] Documentos afetados atualizados (`README.md`, `docs/ARQUITETURA.md`, `docs/HANDOFF.md`,
      `docs/design-system/`, `SECURITY.md`, `PRIVACY.md`, `GOVERNANCE.md`, `AGENTS.md`).
- [ ] Pendências e decisões de produto afetadas registradas em `docs/HANDOFF.md`.
- [ ] `.env.example` atualizado se uma variável nova foi necessária.

## Evidências

Cole saída de terminal e resultados de testes. **Para mudança visual, anexe capturas antes/depois em
claro e escuro, e em celular e desktop.** Oculte dados pessoais e placas reais.

## Plano de rollback

Como reverter a mudança. Para migrações: se é aditiva, se precisa de backup e como restaurar.

## Notas para revisão

Pontos específicos em que a revisão deve focar.
