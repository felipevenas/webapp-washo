# Changelog

Todas as mudanças relevantes do Washô ficam registradas aqui. O formato segue o
[Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o
[Versionamento Semântico](https://semver.org/lang/pt-BR/). Versões abaixo de `1.0.0` são
pré-produção.

Cada PR adiciona sua entrada em `[Não lançado]`, na seção certa (`Adicionado`, `Alterado`,
`Corrigido`, `Removido`, `Segurança`). No lançamento, a seção vira uma versão com data.

## [Não lançado]

### Adicionado

- Governança do repositório: `README.md` reescrito, `CONTRIBUTING.md`, `GOVERNANCE.md`,
  `SECURITY.md`, `PRIVACY.md`, `CODE_OF_CONDUCT.md`, `AGENTS.md`, `LICENSE`, `.gitattributes`,
  `.env.example` e `.github/` (CODEOWNERS, Dependabot, templates de PR e de issue, workflows de CI,
  auto-merge do Dependabot e labels).
- `docs/HANDOFF.md` com o estado do projeto, decisões de produto e pendências para quem assume.
- **Design System aplicado:** ícones de traço próprios em `Icone` (MUI/Emotion removidos), componentes
  `NivelDeAgua`, `TanqueDeAgua`, `VeiculoCard`, `ItemDeChecklist`, `KpiCard` reutilizável, `CampoPlaca`
  com pré-visualização, sidebar com os 9 módulos/ondas/badges/recolher, barra inferior mobile.
- **Operação:** kanban Aguardando → Em lavagem → Finalização → Pronto com arraste/menu acessível de um
  passo, visão de boxes com `WaterTank`, contador na sidebar.
- **Check-in:** checklist de entrada, avarias com observação/foto, fotos de entrada em bucket privado
  (`checkin-fotos`) e RPC `confirmar_checkin` que coloca o veículo em `Em lavagem`.
- **Financeiro:** lançamentos, metas mensais, KPIs, `WaterLevel` de meta e receita automática ao ficar
  `Pronto`; **Estoque:** saldo/mínimo e RPC atômica `registrar_movimento_estoque`.
- **Configurações:** dados do lava-jato, slug público, expediente semanal, boxes e conta; catálogo
  acessível pelo módulo.
- **Portal público de agendamento** (`/agendar/:slug`): serviço, data, horário livre, dados mínimos e
  link de acompanhamento; RPCs públicas `portal_lava_jato`, `portal_horarios_disponiveis` e
  `portal_agendar`.
- **Visão geral:** 4 KPIs do dia (faturamento, veículos atendidos, ticket médio, boxes ocupados),
  gráfico de linha `aqua`/`foam`, tanques por box e DataTable de últimos atendimentos.
- **Agenda:** visão Dia/Semana, horários livres clicáveis e bloco com veículo · box; CTA de próxima
  lavagem no WashTracker.
- Migrações `20261219000001`–`20261219000007` e teste SQL `supabase/tests/sistema_completo.sql`.

### Alterado

- `AGENTS.md` consolidado com as regras de contribuição do `CONTRIBUTING.md` (escopo do repositório,
  ambiente, branches e commits, acessibilidade, testes, documentação, segurança, processo de PR e
  Definition of Done) para orientar agentes de IA.
- `AGENTS.md`, `CONTRIBUTING.md`, `SECURITY.md`, `PRIVACY.md`, `docs/HANDOFF.md`, `docs/ARQUITETURA.md`
  e `README.md` atualizados para o novo escopo, RPCs públicas, Storage de check-in e remoção de
  MUI/Emotion.
- Configurações Vite/Vitest passam a usar `import.meta.dirname`; bundle principal reduzido de ~725 kB
  para ~650 kB com a remoção de MUI/Emotion.
- Barra superior simplificada para exibir somente busca global, avisos e alternância de tema; no
  mobile, o menu completo fica no item “Mais” da barra inferior. Corrigida a responsividade de
  tabelas, abas, segmentados, formulários e Configurações em 360 px.

### Segurança

- Novas RPCs públicas mínimas (`portal_lava_jato`, `portal_horarios_disponiveis`, `portal_agendar`)
  concedidas a `anon`/`authenticated`, sem PII de clientes existentes, com lock por horário/capacidade
  de boxes; bucket `checkin-fotos` privado com policies por `lava_jato_id`; financeiro/estoque
  restritos ao dono; `estoque_atual` sem grant de update direto.
- Revisão formal das novas RPCs públicas/Storage/check-in/financeiro/estoque ainda pendente e
  registrada em `docs/HANDOFF.md`; nenhuma migração nova foi aplicada no ambiente de teste.

## [0.1.0] - 2026-12-16

Primeira versão do MVP. O front está publicado no ambiente de teste; a migração das contas da
equipe (`20261218000001_contas_da_equipe.sql`) ainda **não** foi aplicada lá (ver
[`docs/HANDOFF.md`](docs/HANDOFF.md)).

### Adicionado

- **Autenticação e onboarding:** cadastro e entrada por e-mail e senha (Supabase Auth com PKCE),
  tela dividida com painel de marca, redirecionamento seguro pós-login (`?redirect=`) e criação do
  lava-jato (nome, telefone, cidade) pela RPC `criar_lava_jato`.
- **Visão geral** (só dono): indicadores do período (hoje, 7 e 30 dias) com comparação ao período
  anterior, retrato do pátio agora, faturamento (conta só agendamentos com status **Pronto**),
  tempo médio de lavagem, gráfico de barras e listas em barras. Contadores de destaque no topo e contadores
  simples no restante.
- **Agenda:** visão de dia e grade semanal, gaveta de detalhe e de formulário, fluxo de status
  Aguardando → Em lavagem → Finalização → Pronto (ou Cancelado), ação principal de avançar etapa e
  ações secundárias (editar, cancelar) em menu, avisos do dia e preço/duração copiados do serviço.
- **Link público de acompanhamento** (`/acompanhar/:token`): token aleatório de 256 bits por
  agendamento, lido só pela RPC `acompanhar_lavagem`, sem dados pessoais do cliente; expira 30
  minutos depois de o status virar Pronto (ou na hora, se cancelado). Botão de envio pelo WhatsApp
  via link `wa.me` com o telefone do cliente e a mensagem pronta, sem integração.
- **Clientes e veículos:** cadastro de clientes, veículos por cliente com placa Mercosul ou antiga
  normalizada e exibida em mono maiúsculo.
- **Serviços e produtos:** catálogo de serviços (categorias básico, premium e detalhamento, preço e
  duração), catálogo de produtos e vínculo de produtos usados por serviço.
- **Equipe:** cadastro de funcionários (nome, cargo, telefone, ativo) e **contas da equipe** por
  link de convite de uso único válido por 72 horas (só o hash SHA-256 do token fica no banco).
  Papéis `dono` (tudo no próprio lava-jato) e `funcionario` (operação do pátio: lê o lava-jato, cria
  e edita clientes, veículos e agendamentos; não exclui nada nem mexe em serviços, produtos e
  equipe). Desativar o funcionário corta o acesso na próxima requisição; o dono pode remover o
  acesso. Rota pública `/convite/:token` para aceitar o convite.
- **Busca global** na barra superior: clientes por nome e telefone e veículos por placa parcial.
- **Navegação:** sidebar sólida com borda curva (no estilo da gaveta), itens por papel (o
  funcionário vê só Agenda e Clientes) e barra superior com busca, sino do dia e conta.
- **Tema claro e escuro** com alternador de um botão só (sol/lua).
- **Design System Washô** (`ws-*`, tokens em `tokens.json` → `tokens.css`) e ícones Material do MUI
  centralizados no componente `Icone`. Favicon com a gota da marca.
- **Banco:** RLS multi-tenant em todas as tabelas por `lava_jato_id`, chaves estrangeiras compostas
  com `lava_jato_id`, grants explícitos (nada para `anon` além das RPCs públicas) e teste SQL das
  contas da equipe em `supabase/tests/`.
- **Deploy:** Vercel (região `gru1`) com CSP, HSTS, `X-Frame-Options`, `Referrer-Policy` e
  `Permissions-Policy`; `/acompanhar/*` com `no-referrer` e `noindex`.

### Corrigido

- `acompanhar_lavagem` reescrita (migração `20261217000001`) e grants explícitos por papel
  (migração `20261217000002`).

[Não lançado]: https://github.com/felipevenas/webapp-washo/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/felipevenas/webapp-washo/releases/tag/v0.1.0
