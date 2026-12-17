# Handoff — Washô

**Atualizado em:** 2026-12-17 · **Versão do produto:** `0.1.0` (MVP, pré-produção)

Este é o documento principal para quem assume o projeto. Ele registra o estado atual, as decisões de
produto já tomadas, as pendências e os pontos que ainda precisam de decisão. Leia junto com
[`../README.md`](../README.md), [`ARQUITETURA.md`](ARQUITETURA.md) e
[`design-system/README.md`](design-system/README.md).

## Resumo executivo

- O MVP `0.1.0` está implementado e publicado em um **ambiente temporário de teste**:
  - Front: https://webapp-washo.vercel.app (Vercel, time pessoal, região `gru1`).
  - Banco: projeto Supabase `washo-test`.
- O front cobre autenticação, onboarding do lava-jato, visão geral (4 KPIs do dia, linha de
  faturamento, tanques por box, últimos atendimentos), operação (kanban e boxes), agenda com visão
  dia/semana e horários livres, check-in com checklist/fotos, clientes/veículos, catálogo, financeiro,
  estoque, equipe com convites, configurações (slug, expediente, boxes, catálogo, conta), busca global,
  link público de acompanhamento e portal público de agendamento `/agendar/:slug`.
- Em **2026-12-17**, por pedido explícito do dono, o escopo foi ampliado para implementar todas as
  funções e telas do Design System que estavam fora do MVP: Operação, Check-in, Financeiro, Estoque,
  Configurações e Portal – Agendar, além dos ícones de traço próprios (MUI/Emotion removidos).
- O repositório de governança foi completado: `CONTRIBUTING.md`, `GOVERNANCE.md`,
  `CODE_OF_CONDUCT.md`, `PRIVACY.md`, `AGENTS.md`, este `HANDOFF.md`, template de PR revisado e CI
  com matriz de Node.
- **Portões locais em 2026-12-17:** `npm run lint` sem erros (7 avisos de `react-refresh`),
  `npm run typecheck` OK, `npm test` com 153 testes em 28 arquivos, `npm run build` OK (chunk principal
  ~650 kB).
- **Validação de banco em 2026-12-17:** as migrações `20261218000001` e `20261219000001`–`20261219000007`
  estão aplicadas no projeto de teste `fsepnxmzztduaacxscbu`; os testes SQL `contas_da_equipe.sql` e
  `sistema_completo.sql` passaram via API de gerenciamento do Supabase (o Docker local continua
  indisponível nesta máquina).
- O `.env.local` local (ignorado pelo Git) usa a URL/chave anon públicas do ambiente de teste; sem ele
  o front cai no placeholder `placeholder.supabase.co` e falha login/cadastro.

## Onde está cada coisa

| Item              | Onde está                                                                                                                                                                                |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Repositório       | `https://github.com/felipevenas/webapp-washo` (público para leitura, proprietário)                                                                                                       |
| App de teste      | `https://webapp-washo.vercel.app`                                                                                                                                                        |
| Supabase de teste | projeto `washo-test`                                                                                                                                                                     |
| Vercel            | time pessoal, região `gru1`                                                                                                                                                              |
| Migrações         | `20261216000001`–`20261220000002` (esquema inicial, grants, contas da equipe, configurações/boxes, operação, check-in, financeiro, estoque, acompanhamento com slug, portal público, agendamento rápido e agendamentos externos) |
| Testes SQL        | `supabase/tests/contas_da_equipe.sql` e `supabase/tests/sistema_completo.sql`                                                                                                                                                                                          |
| Design System     | artefato/cópia em `docs/design-system/`; runtime em `src/shared/design-system/`                                                                                                          |
| Scripts           | `package.json` (Node 22+; `.nvmrc` fixa 22 para local/Vercel)                                                                                                                            |

O seed (`supabase/seed.sql`) é vazio de propósito: o lava-jato nasce pelo onboarding do próprio
usuário via RPC `criar_lava_jato`.

## Decisões de produto (já tomadas)

Não reabra estes pontos sem pedido explícito do product owner; se mudar, registre a decisão aqui e
atualize o código, os testes e os documentos afetados.

### Escopo e papéis

- **MVP foca na gestão do lava-jato:** onboarding, visão geral, agenda, clientes/veículos, catálogo
  de serviços e produtos, equipe/convite, busca global e acompanhamento público da lavagem.
- **Escopo atual (atualizado em 2026-12-17 por pedido do dono):** além do MVP original, inclui
  Operação (kanban/boxes), Check-in com fotos, Financeiro, Estoque, Configurações e Portal público de
  agendamento. **Continuam fora:** cobrança/planos/gateway de pagamento, múltiplas unidades por dono
  (1 conta dona = 1 lava-jato), integrações via API/webhooks, API de WhatsApp, analytics/rastreamento,
  aplicativo nativo e rotina automatizada de retenção/exportação LGPD.
- **Módulos e papéis:** `dono` vê tudo. `funcionario` vê Operação, Agenda, Check-in e Clientes; lê
  lava-jato/catálogo; não acessa Visão geral, Financeiro, Estoque, Equipe, Configurações nem exclui
  nada. As telas do dono usam `RotaDoDono` e a autorização real continua no banco (RLS, grants e RPCs).
- **Configurações:** slug único do lava-jato (link `/agendar/:slug`), intervalo da agenda (15–240
  min), expediente semanal (padrão seg–sáb 08:00–18:00, domingo fechado) e boxes (4 padrão no
  onboarding, renomeáveis/desativáveis). O catálogo de produtos e serviços fica nas abas da tela
  **Estoque** (`/estoque`: Estoque, Produtos e Serviços e preços); a rota `/servicos` continua
  existindo como atalho legado para o catálogo.
- **Operação:** `agendamentos.box_id` opcional; dois atendimentos ativos (`em_lavagem`/`finalizacao`)
  não ocupam o mesmo box; box inativo não recebe novos atendimentos; no quadro, o card pode ser
  arrastado para qualquer outra coluna (inclusive voltar etapa) e o menu acessível lista todas as
  outras colunas; no desktop as 4 colunas cabem na tela sem scroll horizontal e no mobile/tablet há
  botões de coluna anterior/próxima; cada card tem botão de WhatsApp que abre a conversa com o
  cliente e o link público de acompanhamento do veículo; visão “Boxes” usa um `WaterTank` por box
  ativo.
- **Check-in:** 4 itens de checklist (Pintura e riscos, Vidros e retrovisores, Rodas e pneus, Objetos
  pessoais) + fotos de entrada (1–6) e foto/observação em avaria; conclusão atômica via
  `confirmar_checkin` coloca o veículo em `em_lavagem`; fotos no bucket privado `checkin-fotos`
  (caminho começa pelo `lava_jato_id`).
- **Financeiro:** lançamentos manuais (receita/despesa, pago/pendente), meta mensal e receita
  automática pendente quando o agendamento fica `pronto` (idempotente por `agendamento_id`); só dono.
- **Estoque:** saldo/mínimo por produto; cadastro de produto com estoque inicial e mínimo; CRUD de
  produtos e de serviços/preços nas abas da tela Estoque; movimentos `entrada`/`saida`/`ajuste` via
  RPC `registrar_movimento_estoque` (atômica, bloqueia saldo negativo); `estoque_atual` não tem
  grant de update direto; só dono.
- **Agendamento rápido (Visão geral):** botão na Visão geral abre gaveta que salva cliente (sem
  e-mail), veículo e agendamento de uma vez pela RPC `agendar_rapido`; reutiliza cliente pelo
  telefone e veículo pela placa no mesmo lava-jato, copia preço/duração do serviço e aceita dono ou
  funcionário. O serviço escolhido determina o valor real do agendamento.
- **Autenticação e recuperação de senha:** telas de cadastro/login em cartão único com banner de
  marca animado (gota flutuando, bolhas, onda e brilho no CTA), responsivo em mobile/tablet/desktop;
  no modo escuro o banner fica escuro e o painel do formulário fica claro (fundo `#f5f7fa` e campos
  brancos) para dar contraste; cadastro pede nome do lava-jato, nome, WhatsApp, e-mail, senha e
  aceite dos termos, cria o lava-jato automaticamente quando a sessão já existe e leva ao painel;
  login tem “Esqueci minha senha” com link por e-mail e redefinição em `/redefinir-senha`; ao entrar,
  o dono cai na Visão geral (funcionário cai na Agenda por permissão).
- **Modo escuro e sidebar:** a sidebar fica clara (fundo `#f5f7fa`, texto azul profundo) para se
  diferenciar do conteúdo escuro, mantendo a borda direita arredondada do Design System; as ondas do
  rodapé são animadas, o recolher/expandir tem transição suave de largura/colunas/rótulos e tudo
  respeita `prefers-reduced-motion`.
- **Portal público e agendamentos externos:** `/agendar/:slug` sem login; RPCs `portal_lava_jato`,
  `portal_horarios_disponiveis` e `portal_agendar` executáveis por `anon` (além de
  `acompanhar_lavagem` e `ver_convite`), sem devolver PII de clientes existentes. O portal escolhe
  serviço por setas (sem segmentado cortado) e cria uma **solicitação pendente** em
  `solicitacoes_agendamento`; a disponibilidade considera agendamentos confirmados + solicitações
  pendentes, com lock por dia do lava-jato, e o aceite revalida a capacidade antes de criar o
  agendamento real. A equipe recebe a notificação no sino, analisa na aba **Externos** da Agenda,
  aceita (vai para a agenda com o link do cliente) ou recusa; após aceitar, a tela oferece o botão
  “Enviar confirmação no WhatsApp” com mensagem pronta e link de acompanhamento. O domínio público
  dos links compartilhados vem de `VITE_APP_URL` (fallback: origem atual), evitando `localhost`.
  `acompanhar_lavagem` devolve `lava_jato_slug` para o CTA “Agendar próxima lavagem”.
- **Agenda:** visão Dia/Semana; horários livres clicáveis (08–18) abrem novo agendamento com data/hora;
  bloco mostra serviço em negrito e “veículo · box”.
- **Design System:** ícones de traço próprios em `Icone` (sem MUI/Emotion); `WaterLevel`, `WaterTank`,
  `VehicleCard`, `ChecklistItem`, `KpiCard` reutilizável; AgendaGrid/OperationBoard/Sidebar/WashTracker
  usam classes `ws-*` do bundle. Sidebar com 9 módulos na ordem oficial, ondas, badge de fila, modo
  recolhido 72 px e barra inferior mobile.
- **Uma conta dona = um lava-jato** (`lava_jatos.dono_id` é único). Quem já é dono ou membro de uma
  equipe não cria outro lava-jato próprio; para entrar em uma equipe, use outra conta.
- **Papéis são apenas `dono` e `funcionario`:**
  - `dono`: tudo no próprio lava-jato, incluindo visão geral, catálogo, equipe e convites.
  - `funcionario`: operação do pátio — lê o lava-jato e serviços, cria e edita clientes, veículos e
    agendamentos; **não** exclui nada e **não** escreve em serviços, produtos, equipe nem no
    lava-jato. A UI esconde telas (`RotaDoDono`), mas a autorização real está no banco (RLS, grants e
    trigger).
- **Funcionário inativo perde o acesso na próxima requisição.** Remover o acesso desvincula a conta
  (`usuario_id = null`) e mantém o cadastro do funcionário; a pessoa desvinculada pode aceitar um novo
  convite depois.
- **Valor do agendamento é congelado no momento do agendamento:** preço e duração são copiados do
  serviço. Para o funcionário, o trigger `proteger_preco_do_funcionario` força os valores do serviço
  no insert e no update enquanto o serviço não mudar; o dono pode editar livremente.

### Convites de equipe

- Gerado pelo dono para um funcionário **ativo e sem conta vinculada**.
- Token de 32 bytes aleatórios em base64url (43 caracteres); o banco guarda **apenas o hash SHA-256**.
- Vale por **72 horas**, é de **uso único** e gerar outro convite invalida os pendentes do mesmo
  funcionário. Desativar o funcionário ou remover o acesso também apaga convites pendentes.
- A tela pública `/convite/:token` mostra somente nome do lava-jato e nome do funcionário; token
  inválido, expirado ou usado recebe a mesma resposta `{ valido: false }`.
- Para aceitar, a pessoa precisa estar autenticada; o aceite é serializado por usuário e rejeita quem
  já é dono ou já pertence a outra equipe.
- O dono pode gerar link e enviar por WhatsApp manualmente (link `wa.me` com mensagem pronta).

### Fluxo da lavagem e link público

- Status oficiais: **Aguardando, Em lavagem, Finalização, Pronto, Cancelado** (sempre com texto além
  da cor).
- Ação primária avança exatamente uma etapa: Aguardando → Em lavagem → Finalização → Pronto.
  Cancelamento é permitido enquanto não estiver Pronto/Cancelado. Na gaveta de detalhes a ação
  primária avança uma etapa; no quadro da Operação o card pode ser arrastado para qualquer outra
  coluna (inclusive voltar etapa), com o menu acessível oferecendo os mesmos destinos.
- Datas de cada etapa (`em_lavagem_em`, `finalizacao_em`, `pronto_em`, `cancelado_em`) e o token de
  acompanhamento são controlados pelo banco (trigger `registrar_mudanca_de_status`), nunca aceitos da
  API.
- Cada agendamento tem token aleatório de 256 bits (dois UUID v4 concatenados, 64 hex) e link
  `/acompanhar/:token`. O cliente vê somente status, horários, placa, modelo, serviço e nome do
  lava-jato pela RPC `acompanhar_lavagem`; **nunca** nome, telefone, e-mail ou observações do cliente.
- O link expira **30 minutos após ficar Pronto** e **na hora se for Cancelado**. Se o agendamento sair
  de Pronto/Cancelado, o token é rotacionado e o link antigo deixa de valer.
- Envio do link ao cliente é manual via `wa.me` (montado no navegador); não há API do WhatsApp.

### Plataforma, dados e segurança

- **Multi-tenant por `lava_jato_id`:** RLS em todas as tabelas de negócio, chaves estrangeiras
  compostas com `lava_jato_id`, grants explícitos e mínimos. O front ainda filtra por `lava_jato_id`
  como defesa em profundidade.
- **`anon` só executa `acompanhar_lavagem` e `ver_convite`.** Funções `security definer` usam
  `set search_path = ''`, validam `auth.uid()` e posse do lava-jato.
- **O Washô não usa `service_role`.** O front usa somente `VITE_SUPABASE_URL` e
  `VITE_SUPABASE_ANON_KEY`; a chave anon é pública por natureza e a RLS é a fronteira de dados.
- **Sem Edge Functions, sem billing/planos, sem analytics/rastreamento.** O tema visual fica no
  `localStorage` do navegador; não há cookies de rastreamento.
- Autenticação com Supabase Auth e PKCE; `?redirect=` pós-login é validado por `destinoSeguro` (só
  caminhos internos).
- Cabeçalhos de segurança em `vercel.json`: CSP restrita, HSTS, `X-Content-Type-Options`,
  `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`; `/acompanhar/*` e `/convite/*`
  usam `no-referrer` e `noindex`.
- **Ambiente de teste é temporário:** confirmação de e-mail está desligada **somente** no
  `washo-test`; em produção é obrigatório ligar confirmação, configurar SMTP próprio e trocar as
  variáveis na Vercel. Não use dados de clientes reais nesse ambiente.

### Nomes, dinheiro e Design System

- Features, arquivos, funções e banco em português; pastas técnicas de `shared/` mantêm os nomes
  atuais (`api`, `ui`, `hooks`, `utils`, `contexts`, `design-system`).
- Dinheiro em centavos (`integer`) no banco; exibição `R$ 1.280,00` com `tabular-nums`. Placas são
  normalizadas em maiúsculas sem hífen (Mercosul ou antiga) e exibidas em mono maiúsculo.
- **Design System:** classes `ws-*` e `app-*`, tokens `var(--…)`; ícones só pelo componente `Icone`
  (traço do Design System, sem MUI/Emotion); detalhe/edição em gaveta; uma ação primária por tela.
- **Marca e paleta são provisórias:** `washô.` depende de pesquisa/registro e a cor de ação `aqua`
  (`#5BC0F8`) é provisória até a paleta definitiva (trocando os tokens, sem mexer nos componentes).

### Governança

- O repositório é **público para leitura** e o software é **proprietário** (`LICENSE`). Contribuições
  externas não são aceitas; escrita por convite.
- Commits, branches, PRs, checklists e documentação em português; Conventional Commits.
- Mudança em autenticação, convite, permissão/papel, RLS, dados pessoais, segredos, CI, headers ou
  integrações exige revisão de segurança/privacidade antes de ser declarada pronta.
- Enquanto houver um único mantenedor, a proteção da `main` exige PR e CI verde, sem aprovação
  obrigatória (autorrevisão registrada no template). Com o segundo desenvolvedor, exigir 1 aprovação +
  CODEOWNERS.

## Pendências

### P0 — antes de uso real (hoje à noite)

0. **Resolvido em 2026-12-17:** as migrações `20261219000001`–`20261219000007`,
   `20261220000001_agendamento_rapido.sql` e `20261220000002_agendamentos_externos.sql` foram
   aplicadas no projeto de teste e os testes SQL `contas_da_equipe.sql` + `sistema_completo.sql`
   passaram via API de gerenciamento. No CI/local com Docker, continue rodando `npm run db:reset` e
   os testes SQL. **Não** versione nem cole tokens de acesso nos arquivos; use variável de ambiente
   local.
1. **Resolvido em 2026-12-17:** a migração `20261218000001_contas_da_equipe.sql` já consta aplicada
   no `washo-test`. Falta validar manualmente no link publicado o fluxo de convite/aceite/remoção.
2. **Validar o teste SQL de contas da equipe.** Rode `npm run db:reset` e o teste
   `supabase/tests/contas_da_equipe.sql` (localmente com Docker ou aguardando o job de banco do CI).
   Confirme que o CI fica verde na primeira execução no GitHub.
3. **Montar o ambiente de produção definitivo.** Hoje só existe o ambiente temporário de teste.
   Pendente: criar projeto Supabase definitivo, aplicar todas as migrações em ordem, **ligar a
   confirmação de e-mail**, configurar SMTP próprio, trocar `VITE_SUPABASE_URL` e
   `VITE_SUPABASE_ANON_KEY` na Vercel de produção, definir domínio e remover o aviso de "ambiente de
   teste (temporário)" do `README.md`. Decidir se os dados do `washo-test` serão migrados ou
   descartados.
4. **Concluir a revisão de segurança das contas da equipe** (seção
   [`Revisão de segurança`](#revisão-de-segurança)). É pré-requisito para declarar o fluxo de equipe
   pronto, conforme a regra do time.
5. **Conferir a configuração do GitHub após o push inicial:** branch protection da `main` com PR
   obrigatório e checks `Qualidade (Node 22.x)`, `Qualidade (Node 24.x)` e
   `Banco (migrações + testes SQL)`; Dependabot alerts/security updates; secret scanning e push
   protection; Private Vulnerability Reporting; auto-merge habilitado (para o workflow do Dependabot);
   rodar `labels.yml` (dispara no push que altera o próprio arquivo na `main`) e conferir as labels.
   Depois convidar o segundo desenvolvedor com acesso de escrita — **falta o usuário do GitHub dele** —
   e, quando ele entrar, adicioná-lo ao `CODEOWNERS` e passar a exigir 1 aprovação.
6. **Fechar a parte jurídica/LGPD.** `PRIVACY.md` é um resumo operacional pendente de revisão
   jurídica: definir controlador/operador nos contratos com lava-jatos, bases legais, prazos de
   retenção, responsável/contato de privacidade, procedimento de resposta a incidentes e fluxo de
   atendimento a titulares. Hoje **não existe** exportação/exclusão automatizada de titular nem
   exclusão de conta/lava-jato pela UI.
7. **Revisar `LICENSE` x visibilidade pública.** O repositório será público para leitura, mas a
   licença atual fala em acesso restrito a pessoas autorizadas. Confirmar com orientação jurídica se o
   texto deve ser ajustado para "source-available/proprietário" sem conceder direito de uso. Até
   então, vale o aviso de que o código é visível, mas não open source.

### P1 — qualidade, operação e produto (próximas sprints)

- **E2E ainda não funciona:** o `package.json` tem `npm run test:e2e` (`playwright test`), mas não há
  `playwright.config.ts` nem specs em `tests/` (só `tests/setup.ts`). Criar configuração + fluxos
  críticos (login, onboarding, agenda/status, link público, convite) ou remover o script até estar
  pronto. Não há etapa de E2E no CI.
- **Avisos de lint (7):** `react-refresh/only-export-components` em `SessaoContext.tsx`,
  `TemaContext.tsx`, `ToastContext.tsx` e `StatusBadge.tsx`. Separar exports ou ajustar configuração
  de forma consciente; o CI falha apenas com erros, não avisos.
- **Avisos de build:** `__dirname` em `vite.config.ts`/`vitest.config.ts` foi trocado por
  `import.meta.dirname` (aviso do Vite 8 resolvido). O chunk principal ficou em ~650 kB minificado
  após remover MUI/Emotion; avaliar code-splitting adicional.
- **Documentação e README:** a tabela de scripts do `README.md` não lista `typecheck`, `db:start`,
  `db:stop`, `gen:types`, `format` e `test:e2e`; o `README.md` manda copiar `.env.example` para
  `.env`, enquanto o `.env.example` recomenda `.env.local` (ambos funcionam e são ignorados). Unificar
  quando mexer no README.
- **Cobertura SQL:** `contas_da_equipe.sql` cobre contas/convites e `sistema_completo.sql` cobre
  configurações/boxes, operação, check-in, financeiro, estoque e portal público. Faltam testes SQL
  específicos para RLS/grants do esquema inicial, expiração/rotação do link de acompanhamento,
  `ver_convite` e triggers de preço/status. Adicionar na mesma convenção (`begin; ... rollback;` e
  `FALHOU:`). Os novos testes ainda não foram executados localmente (sem Docker).
- **Abuso e limites:** não há rate limit próprio nas RPCs públicas/login além dos limites do
  Supabase; a entropia dos tokens é a defesa atual contra enumeração. Avaliar rate limiting/captcha
  para rotas públicas e autenticação.
- **CSP:** `style-src 'unsafe-inline'` segue necessário para estilos dinâmicos do Design System
  (variáveis CSS de nível/posição). Avaliar no futuro nonce/hash ou outra estratégia.
- **Acessibilidade e responsividade:** fazer auditoria manual com teclado, leitor de tela, zoom 200%,
  temas claro/escuro e larguras reais do pátio (celular/tablet/desktop); ainda não há axe/E2E
  automatizado.
- **Operação:** não há monitoramento/error tracking, política formal de backup/restauração, ambiente
  de staging nem registro de releases no GitHub além do `CHANGELOG.md`. Definir antes de escalar
  clientes reais.
- **Drift de tipos:** CI não verifica se `src/shared/api/database.types.ts` está atualizado em
  relação às migrações. Rodar `npm run gen:types` após cada migração e considerar um check no CI.
- **Funcionalidades do Design System construídas em 2026-12-17:** Operação, Check-in, Financeiro,
  Estoque, Configurações e Portal público de agendamento estão implementados no código e com
  migrações/testes SQL aplicados no ambiente de teste; falta registrar a revisão de segurança das
  novas RPCs públicas/Storage. Em 2026-12-17 foram adicionados também o agendamento rápido
  (`agendar_rapido`), o catálogo dentro de Estoque, a nova autenticação com recuperação de senha e
  os ajustes de modo escuro/sidebar. A revisão manual de acessibilidade (teclado/zoom 200%) segue
  recomendada.

### P2 — decisões em aberto (precisam de dono)

| Tema                     | Estado hoje                                                            | Decisão necessária                                                                             |
| ------------------------ | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Marca e paleta           | `washô.` e `aqua #5BC0F8` provisórias                                  | Pesquisa/registro da marca e paleta definitiva; trocar tokens e regenerar `tokens.css`         |
| Preço, planos e cobrança | Nada implementado                                                      | Definir modelo comercial (trial, planos, meio de pagamento) antes de cobrar                    |
| Agendamento pelo cliente | Só o lava-jato agenda; cliente só acompanha por link                   | Decidir se haverá portal público de agendamento e horários disponíveis                         |
| Notificações             | WhatsApp manual via `wa.me`; sem e-mail transacional próprio           | Decidir se haverá API de WhatsApp/e-mail/SMS, lembretes e templates                            |
| Múltiplas unidades       | 1 dono : 1 lava-jato                                                   | Decidir se o produto atenderá redes/múltiplas unidades e como migrar o modelo                  |
| Papéis e permissões      | Só `dono` e `funcionario`                                              | Avaliar `gerente`/permissões por módulo se clientes pedirem                                    |
| LGPD e jurídico          | Resumo em `PRIVACY.md`; sem retenção definida, DPO ou fluxo de titular | Revisão jurídica, prazos, contrato de operador, contato de privacidade e termos de uso         |
| Conta e exclusão         | Sem UI de exclusão/exportação de conta ou lava-jato                    | Definir ciclo de vida (excluir conta, anonimizar, exportar dados) e implementar                |
| Observabilidade e backup | Nenhum APM/Sentry; backup segue padrão do Supabase                     | Definir backup/restauração, monitoramento de erros e SLA                                       |
| Licença e visibilidade   | Repositório público + licença proprietária                             | Revisar texto da licença e política de contribuição com assessoria jurídica                    |
| Segundo desenvolvedor    | Acesso pendente                                                        | Informar usuário do GitHub, conceder escrita, atualizar CODEOWNERS e proteção para 1 aprovação |

## Revisão de segurança

**Status em 2026-12-16: não concluída.** O `SECURITY.md` registra que a revisão das contas da equipe
estava em andamento; nenhum achado formal foi registrado ainda. Esta seção é o lugar combinado para
registrar achados, com data, severidade, correção e issue/PR. Mudanças futuras em autenticação,
convite, permissão/papel, RLS, grants, dados pessoais, segredos, CI, headers ou integrações devem
passar por revisão antes de serem declaradas prontas.

Controles já observados no código (a confirmar formalmente, incluindo execução dos testes SQL):

- RLS habilitada em todas as tabelas de negócio; `lava_jato_id` em todas; FKs compostas impedem
  cruzar tenants; grants explícitos por papel/coluna; `anon` só executa `acompanhar_lavagem` e
  `ver_convite`.
- Funções `security definer` com `set search_path = ''`, checagem de `auth.uid()`/posse do lava-jato
  e `revoke execute` de `public`/`anon`; grants só para o papel necessário.
- `convites_funcionario` não expõe `token_hash` para `authenticated`; convite é hash SHA-256, uso
  único, 72 h, invalidado ao gerar novo/desativar/remover acesso; `ver_convite` responde igual para
  inválido/expirado/usado.
- `acompanhar_lavagem` devolve só status, horários, placa, modelo, serviço e nome do lava-jato; token
  de 256 bits; expiração em 30 min após Pronto ou imediato no cancelamento; token rotacionado ao sair
  de Pronto/Cancelado.
- Trigger `proteger_preco_do_funcionario` impede funcionário de falsear preço/duração; token e datas
  de etapa são sobrescritos pelo banco.
- Front usa só chave anon; `service_role` não aparece na aplicação; headers de segurança em
  `vercel.json`; `npm audit --omit=dev --audit-level=high` sem vulnerabilidades na data.
- `.env`, `.env.local` e `.vercel` são ignorados pelo Git; `.env.example` contém só placeholders.

Checklist pendente para fechar a revisão:

- [ ] Rodar os testes SQL (incluindo os casos de RLS, grants, convite, preço e isolamento) no CI e
      revisar se cobrem todos os caminhos de `anon`/`authenticated`/`funcionario`.
- [ ] Revisar manualmente todas as policies e grants das quatro migrações, incluindo `perfis`,
      `lava_jatos` e `servico_produtos`, e conferir `alter default privileges`.
- [ ] Revisar as RPCs `security definer` e triggers (`criar_lava_jato`, `meu_papel`,
      `meu_lava_jato_id`, `acompanhar_lavagem`, `gerar_convite_funcionario`, `ver_convite`,
      `aceitar_convite`, `remover_acesso_funcionario`, `registrar_mudanca_de_status`,
      `proteger_preco_do_funcionario`, `invalidar_convites_ao_desativar`) quanto a autorização,
      `search_path`, erros e vazamento de informação.
- [ ] Testar abuso dos links públicos (token inválido/antigo/expirado/cancelado, enumeração,
      `Referrer-Policy`/`noindex`, ausência de PII na resposta e em logs).
- [ ] Testar troca de papel/tenant: funcionário tentando excluir, editar catálogo/equipe/lava-jato,
      gravar `usuario_id`, ler outro lava-jato, e funcionário desativado/removido.
- [ ] Verificar headers/CSP em produção, configuração de confirmação de e-mail e SMTP, e ausência de
      segredos no bundle e no repositório.
- [ ] Revisar as novas RPCs públicas `portal_lava_jato`, `portal_horarios_disponiveis` e
      `portal_agendar` (validação, overbooking, respostas sem PII, anon) e as policies do Storage
      `checkin-fotos` (prefixo por lava_jato_id, sem leitura anônima, MIME/tamanho).
- [ ] Revisar `confirmar_checkin`, `registrar_movimento_estoque`, `agendar_rapido`,
      `aceitar_solicitacao_externa`, `recusar_solicitacao_externa`, a tabela
      `solicitacoes_agendamento`, triggers de receita automática e grants por coluna de
      `produtos`/`lava_jatos`/`boxes`/`expedientes`.
- [ ] Revisar o fluxo de recuperação de senha (`resetPasswordForEmail`/`updateUser`), a allowlist de
      redirect `/redefinir-senha` e a política de senha no Supabase Auth.
- [ ] Definir rate limit/captcha do portal público antes de volume real de clientes.
- [ ] Avaliar rate limiting/captcha e o risco aceito de `style-src 'unsafe-inline'` (agora só para
      estilos dinâmicos do DS; MUI/Emotion foram removidos).
- [ ] Registrar aqui os achados e decisões (aceitos/corrigidos) com data e responsável.

## Como rodar e validar

Pré-requisitos: Node 22+ (`.nvmrc` = 22), npm, Docker Desktop e Supabase CLI (devDependency 3.6.0).

```bash
npm install
npm run db:start          # Supabase local; imprime VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
cp .env.example .env.local
# preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no .env.local
npm run dev               # http://127.0.0.1:5173
```

Portões de qualidade:

```bash
npm run lint              # 0 erros hoje; 7 avisos conhecidos (P1)
npm run typecheck
npm test                  # 153 testes / 28 arquivos em 2026-12-17
npm run build
npm audit --omit=dev --audit-level=high
```

Banco (Docker necessário):

```bash
npm run db:reset
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -v ON_ERROR_STOP=1 -f supabase/tests/contas_da_equipe.sql
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -v ON_ERROR_STOP=1 -f supabase/tests/sistema_completo.sql
npm run gen:types         # após mudança de schema
```

Outros scripts: `npm run tokens` regenera `src/shared/design-system/tokens.css` a partir de
`tokens.json`; `npm run format` roda Prettier; `npm run db:stop` para o Supabase local;
`npm run test:e2e` está quebrado por falta de configuração do Playwright (ver P1).

## Design System — fonte e atualização

- `docs/design-system/` é a cópia do artefato "Washô — Design System" (README, tokens, componentes,
  `bundle.css`, `bundle.js`, `index.d.ts`).
- `src/shared/design-system/` contém o que o app importa: `tokens.json` (idêntico ao de
  `docs/design-system/tokens.json` hoje), `tokens.css` (gerado), `bundle.css`/`bundle.js` (cópias do
  artefato) e `washo.ts` (ponte tipada para `window.Washo`).
- Para mudar tokens: edite `docs/design-system/tokens.json`, sincronize
  `src/shared/design-system/tokens.json` e rode `npm run tokens`. **Não edite `tokens.css` à mão.**
- Para mudar CSS/JS do Design System: atualize o artefato e copie `bundle.css`/`bundle.js` para
  `src/shared/design-system/`; não edite os bundles do app à mão.
- Estilos de layout do shell ficam em `src/app/app.css` (classes `app-*`); componentes de produto
  usam `ws-*` e tokens. Não introduza cores/espaços literais novos.

## Contatos e acessos

- Mantenedor: [@felipevenas](https://github.com/felipevenas).
- Acessos de Vercel/Supabase/GitHub ficam com o product owner; credenciais nunca são documentadas
  aqui. Para o segundo desenvolvedor, solicitar o usuário do GitHub ao dono.
- Issues de segurança: seguir [`../SECURITY.md`](../SECURITY.md) (Private Vulnerability Reporting),
  nunca issue pública.

## Registro deste handoff

| Data       | Mudança                                                                                                                                    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-12-16 | Versão inicial: estado do MVP `0.1.0`, decisões de produto, pendências P0/P1/P2, revisão de segurança pendente e operação do Design System |
| 2026-12-17 | Agendamento rápido, catálogo em Estoque, nova autenticação com recuperação de senha, sidebar clara/ondas animadas no modo escuro e auditoria de responsividade em 360–1440 px |
| 2026-12-17 | Painel de autenticação claro no modo escuro, login caindo na Visão geral, sidebar arredondada com transição suave, Operação sem scroll horizontal (pager no mobile, arraste livre entre colunas, botão de WhatsApp), agendamentos externos com notificação no sino/aba na Agenda e confirmação por WhatsApp, seletor de serviços no portal e `VITE_APP_URL` para links públicos |
