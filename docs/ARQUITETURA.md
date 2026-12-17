# Arquitetura do Washô

## Camadas (Feature-Based + Clean Architecture)

```
src/
  app/                 shell: rotas, guards, layouts, sidebar, barra inferior, app.css (só layout)
  shared/
    api/               supabaseClient, erros, queryClient, database.types
    design-system/     tokens.json (fonte) → tokens.css (gerado), bundle.css, bundle.js, washo.ts
    ui/                wrappers React finos sobre as classes ws-* do Design System
    contexts/          Sessao (usuário + lava-jato), Tema, Toast
    hooks/ utils/      puros e reutilizáveis (todo hook de dados filtra por lava_jato_id)
  features/<feature>/
    domain/            tipos, schemas zod, regras puras (sem React/Supabase) + testes
    services/          repositório: interface + implementação Supabase (único que toca o banco)
    hooks/             casos de uso com TanStack Query, consumindo o repositório
    components/        UI da feature
    pages/             página da rota (export default, carregada com lazy)
```

Regras (o ESLint impõe parte delas):
- `domain` não importa React, Supabase, hooks nem UI.
- `services` não importam UI. `shared` não importa `features` nem `app`.
- Uma responsabilidade por arquivo (SRP): repositório só acessa dados, hook só orquestra cache, componente só exibe.
- Toda consulta filtra por `lava_jato_id` (além da RLS). Use `useLavaJatoId()` nos hooks.
- Campos vazios do formulário viram `null` no banco (função `xParaBanco` no domain).
- Uma feature não importa outra (exceção: `convites` usa `autenticacao`).

## Módulos implementados

| Feature | Rota(s) | Papéis | Principais peças |
| --- | --- | --- | --- |
| `autenticacao`, `onboarding`, `convites` | `/entrar`, `/cadastrar`, `/recuperar-senha`, `/redefinir-senha`, `/criar-lava-jato`, `/convite/:token` | público/autenticado | sessão, convite por hash, recuperação de senha |
| `visao-geral` | `/visao-geral` | dono | 4 KPIs do dia, linha de faturamento, tanques por box, últimos atendimentos, agendamento rápido (RPC `agendar_rapido`) |
| `operacao` | `/operacao` | dono e funcionário | kanban em 4 colunas no desktop e paginado por botões no mobile (sem scroll horizontal), arraste para qualquer coluna, botão de WhatsApp com link de acompanhamento, boxes, VeiculoCard, TanqueDeAgua, WaterLevel |
| `agendamentos` | `/agenda` | dono e funcionário | AgendaGrid, visão dia/semana, horários livres clicáveis, gaveta e aba **Externos** para aceitar/recusar solicitações do portal e enviar confirmação no WhatsApp |
| `checkin` | `/check-in` | dono e funcionário | ChecklistItem, PlateField, fotos no bucket privado, RPC `confirmar_checkin` |
| `clientes` | `/clientes` | dono e funcionário | clientes/veículos, exclusão só dono |
| `financeiro` | `/financeiro` | dono | KPIs, WaterLevel de meta, lançamentos, receita automática ao ficar Pronto |
| `estoque` | `/estoque` | dono | abas Estoque (saldo/mínimo e movimentações atômicas via RPC), Produtos e Serviços e preços (catálogo em `estoque/catalogo`); rota legada `/servicos` mantém o catálogo |
| `funcionarios` | `/equipe` | dono | equipe, convites e acesso |
| `configuracoes` | `/configuracoes` | dono | dados do lava-jato, slug, expediente, boxes, conta e atalho para Estoque e catálogo |
| `acompanhamento` | `/acompanhar/:token` | público | WashTracker sem PII do cliente |
| `portal` | `/agendar/:slug` | público | seletor de serviço com setas, escolha de data/horário e criação de solicitação pendente (aprovação em Agenda → Externos) |
| `busca` | navbar | dono e funcionário | busca global de clientes/placas |

## Design System

Fonte: artefato "Washô — Design System" (cópia em `docs/design-system/`).
- Estilo vem só das classes `ws-*` e dos tokens (`var(--…)`). Nada de cor, raio ou espaço literal.
- Ícones de traço (1,8 px, 18/16 px) pelo componente `Icone`; sem dependência de MUI/Emotion.
- `npm run tokens` regenera `tokens.css` a partir de `tokens.json`.
- Componentes React em `src/shared/ui`: Botao, CampoTexto/CampoSelecao/CampoAreaTexto, CampoPlaca, Placa,
  StatusBadge, Gaveta (Drawer), DialogoConfirmacao (ConfirmDialog), Tabela (DataTable), EstadoVazio,
  FoamLoader/EsqueletoDeLista (SqueegeeSkeleton), NivelDeAgua (WaterLevel), TanqueDeAgua (WaterTank),
  VeiculoCard, ItemDeChecklist (ChecklistItem), KpiCard, Segmentado (SegmentedControl/abas), Logo,
  AlternadorTema, CabecalhoPagina, Icone.
- OperationBoard, AgendaGrid, Sidebar e WashTracker usam as classes do DS nos componentes das features
  (`operacao`, `agendamentos`, `app/components/BarraLateral`) e na barra inferior mobile.
- Voz: pt-BR direto; uma ação primária por tela; status sempre com os 5 nomes; placas em mono maiúsculo;
  dinheiro `R$ 1.280,00` com `tabular-nums`; datas `15 dez`, horas `09:40`.

## Banco

`supabase/migrations/` (forward-only):
- `20261216000001` esquema inicial (lava-jatos, perfis, funcionários, clientes, veículos, serviços,
  produtos, serviço_produtos, agendamentos, RLS por tenant, `acompanhar_lavagem`).
- `20261217000001` correção da RPC de acompanhamento; `20261217000002` grants explícitos.
- `20261218000001` contas da equipe/convites e `proteger_preco_do_funcionario`.
- `20261219000001` configurações: slug, intervalo, expedientes, boxes (4 padrão), onboarding.
- `20261219000002` operação: `agendamentos.box_id`, exclusividade de box ativo.
- `20261219000003` check-in: `checkins`, `checkin_itens`, `checkin_fotos`, bucket privado
  `checkin-fotos`, RPC `confirmar_checkin`.
- `20261219000004` financeiro: lançamentos, metas e receita automática ao ficar Pronto.
- `20261219000005` estoque: saldo/mínimo e RPC `registrar_movimento_estoque`.
- `20261219000006` `acompanhar_lavagem` devolve `lava_jato_slug` sem dados pessoais.
- `20261219000007` portal público: `portal_lava_jato`, `portal_horarios_disponiveis` e
  `portal_agendar` (executáveis por `anon`; sem PII de clientes existentes).
- `20261220000001` agendamento rápido: RPC `agendar_rapido` (executável por `authenticated`; cria ou
  reutiliza cliente por telefone sem exigir e-mail, veículo por placa e agendamento com preço/duração
  copiados do serviço, sempre no tenant do usuário).
- `20261220000002` agendamentos externos: tabela `solicitacoes_agendamento` (RLS de leitura para a
  equipe, sem escrita direta), `portal_horarios_disponiveis`/`portal_agendar` passam a considerar e
  criar solicitações pendentes, e RPCs `aceitar_solicitacao_externa`/`recusar_solicitacao_externa`
  (apenas dono/funcionário do tenant; o aceite revalida capacidade/boxes sob lock por dia e cria o
  agendamento real com o token de acompanhamento).

Regras: RLS por `lava_jato_id`, chaves estrangeiras compostas, grants explícitos por papel/coluna,
funções `security definer` com `set search_path = ''`, `anon` restrito às RPCs públicas explícitas
(`acompanhar_lavagem`, `ver_convite`, `portal_lava_jato`, `portal_horarios_disponiveis`,
`portal_agendar`). O Washô não usa `service_role`.
