# Washô — Design System

**Gestão que flui.** Este é o design system do Washô, SaaS de gestão para lava-jatos, centros de lavagem e estética automotiva. Ele cobre o painel administrativo (desktop e tablet do pátio) e o portal do cliente (mobile).

> **Versão 0.2. O que mudou em relação à 0.1:** a cor de ação e destaque deixou de ser o **verde menta `#75E6B5`** e passou a ser o **azul água `#5BC0F8`** (token `aqua`). Esse valor é **provisório**: quando a paleta definitiva chegar, ela entra no lugar dele (ver *Trocando a paleta*). O azul profundo `#0B192C`, a tipografia Lato, a escala de espaço, os raios e as transições da 0.1 foram mantidos. A 0.2 acrescenta a linguagem de **água, espuma e brilho** em todos os componentes.

---

## 1. Conceito: água em movimento

O carro chega sujo, passa pela água e pela espuma e sai brilhando. A interface conta essa mesma história, com movimento leve e funcional. Os efeitos existem para **informar estado**, não para enfeitar.

| Elemento | Na marca | Na interface |
| --- | --- | --- |
| **Água** | o serviço acontecendo | progresso que enche (`WaterLevel`, `WaterTank`), ondas, ripple no clique |
| **Espuma** | o processo, a espera | bolhas no carregamento (`FoamLoader`), fundos de realce `foam`, estado vazio |
| **Rodo** | limpar, deixar pronto | skeleton que é "rodado" da esquerda para a direita (`SqueegeeSkeleton`) |
| **Gota** | a marca, o cuidado | símbolo do logo, item ativo da sidebar, selo *Em lavagem*, switch liga/desliga, marcador de "agora" |
| **Brilho** | carro encerado, entrega | toast de sucesso, card *Pronto* com `shadow-glow` |

**Três regras para os efeitos:**
1. **Um efeito por intenção.** A ondulação responde ao toque, a onda mostra progresso, a bolha mostra espera e o brilho mostra conclusão. Não misture.
2. **Movimento só onde algo está acontecendo.** Na tela de Operação, só se mexem o que está *Em lavagem* e o que acabou de ficar *Pronto*. Cards parados ficam parados.
3. **Movimento reduzido sempre respeitado.** Com `prefers-reduced-motion`, todas as animações param e o estado final continua legível (o nível da água aparece, a gota fica parada).

## 2. Princípios

- **Pátio primeiro.** Telas de operação são usadas em tablet, com luvas e as mãos molhadas: alvos de 44 px, contraste alto e a placa sempre em destaque.
- **A placa é a chave.** Todo veículo é identificado pela placa em mono maiúsculo (estilo `plate`) e pelo chip de placa Mercosul.
- **Status nunca só por cor.** Cada status tem texto, cor e forma de marcador próprios.
- **Uma ação primária por tela**, sempre o próximo passo do fluxo do carro.
- **Sofisticado e calmo.** Azul profundo como âncora, azul água como acento e muito branco. Sem gradientes azul-roxo, sem emoji, sem cards com borda colorida lateral.

## 3. Cor

O azul profundo é a âncora (sidebar, texto, cabeçalho do portal). O azul água é o acento: ação primária, progresso e destaque. A espuma (`foam`) é o realce suave.

| Papel | Claro | Escuro | Token |
| --- | --- | --- | --- |
| Fundo da página | `#F5F7FA` | `#0B192C` | `bg` |
| Superfície (cards) | `#FFFFFF` | `#152B45` | `surface` |
| Texto | `#0B192C` | `#FFFFFF` | `ink` |
| Texto secundário | `#526579` | `#B8CADB` | `ink-muted` |
| Sidebar | `#0B192C` | `#081322` | `nav-bg` |
| **Azul água (ação)** | `#5BC0F8` | `#5BC0F8` | `aqua` |
| Texto sobre azul água | `#0B192C` | `#0B192C` | `on-aqua` |
| Azul água como texto/link | `#0A6799` | `#7DCFFB` | `aqua-ink` |
| Espuma (realce) | `#E6F6FE` | `#12324D` | `foam` |

**Como usar o azul água:**
- `aqua` é **fundo**: botão primário, preenchimento de progresso, item selecionado no segmentado. Sobre ele, o texto é sempre `on-aqua` (azul profundo, 8.7:1).
- No tema claro, `aqua` **não serve como texto** (2:1 sobre branco). Para link, valor destacado ou ícone ativo, use `aqua-ink` (6.2:1).
- `foam` é o fundo de linha selecionada, de banner informativo, do dia de hoje na agenda e do ícone de KPI.

**Status operacionais** (selo, coluna do kanban, agenda): Aguardando (âmbar), Em lavagem (azul água), Finalização (violeta), Pronto (verde), Cancelado (vermelho). Cada um tem par `-bg` / `-ink` com contraste ≥5.3:1 nos dois temas.

**Contraste verificado (WCAG AA):** todos os pares de texto passam de 4.5:1 nos dois temas. `border-control` e `focus-ring` passam de 3:1. As bordas decorativas `border` (`#DCE5EC`) ficam abaixo de 3:1 de propósito, porque só separam áreas. Campos e checkboxes usam `border-control`.

### Trocando a paleta

Os nomes dos tokens descrevem **papéis**, não cores. Para aplicar a paleta definitiva:
1. Troque `aqua`, `aqua-hover`, `aqua-pressed`, `aqua-ink`, `wave-deep`, `foam` e `foam-strong` pelos tons da nova escala (do mais claro ao mais escuro: `foam` → `foam-strong` → `aqua` → `aqua-hover` → `wave-deep` → `aqua-ink`).
2. Recalcule `on-aqua`: azul profundo se o novo acento for claro, branco se for escuro.
3. Confira os pares da tabela acima (texto ≥4.5:1, contornos ≥3:1). Nenhum componente precisa ser alterado.

## 4. Tipografia

**Lato** (400, 700 e 900) para toda a interface. **JetBrains Mono** (500, 700) só para placas, cronômetros e horários.

| Estilo | Tamanho | Uso |
| --- | --- | --- |
| `display` | 32/40, 900 | números heróis, apresentação |
| `title` | 24/32, 700 | título de página |
| `subtitle` | 18/26, 700 | título de card, drawer, modal |
| `body` | 14/20, 400 | texto e tabelas |
| `body-strong` | 14/20, 700 | botões, nomes |
| `caption` | 12/16, 400 | metadados |
| `overline` | 11/16, 700, +0.08em, MAIÚSCULAS | rótulos de KPI e seção |
| `plate` | 15/20 mono, 700, +0.12em | placas |
| `timer` | 13/16 mono, 700 | cronômetros e horários |

Valores em dinheiro usam números tabulares (`font-variant-numeric: tabular-nums`) e formato `R$ 1.280,00`.

## 5. Espaço, raios, sombras e grid

- **Espaço:** 4, 8, 12, 16, 24, 32 e 48 px (`space-1` … `space-7`). Cards usam padding 24, cards do kanban 16, e a página tem margem de 32.
- **Raios:** 8 (`radius-sm`: campos e botões), 14 (`radius-md`: cards e toasts), 22 (`radius-lg`: modais, drawers, portal) e pílula (`radius-pill`: status, chips, gotas).
- **Sombras:** `shadow-sm` em repouso, `shadow-md` em arraste e menus, `shadow-lg` em modais, e `shadow-glow`, o halo azul água do veículo que ficou *Pronto*.
- **Grid desktop:** 12 colunas com gap de 24 px. Os KPIs ocupam 3 colunas cada. O kanban tem colunas de 300 px com rolagem horizontal.

## 6. Movimento

| Token | Valor | Uso |
| --- | --- | --- |
| `duration-fast` | 120 ms | hover, pressionado, foco |
| `duration-base` | 200 ms | menus, abas, entrada de toast |
| `duration-slow` | 320 ms | drawer, modal, troca de coluna, indicador deslizante |
| `duration-ripple` | 600 ms | ondulação de água no clique |
| `duration-wave` | 2400 ms | loop da onda do tanque |

Curvas: `ease-out` para entradas e `ease-in-out` para loops (bolhas, ondas). Os efeitos de JS ficam em `window.Washo` (`ripple`, `slider`, `plate`, `phone`, `setTheme`) e todos checam `prefers-reduced-motion`.

## 7. Iconografia

Ícones de traço com 1.8 px, cantos arredondados, grade de 24 px e cor por `currentColor` (18 px padrão, 16 px em metadados). O conjunto mínimo do produto: gota, ondas (Operação), carro, relógio, calendário, prancheta (Check-in), pessoas, carteira, caixa (Estoque), engrenagem, câmera, pneu, para-brisa, sacola (objetos pessoais), brilho, alerta e info. Ícone sozinho exige `aria-label`. Ícone ao lado de texto leva `aria-hidden`.

## 8. Voz e conteúdo

- Português do Brasil, direto e caloroso, falando com o dono do lava-jato e com o lavador: "Novo check-in", "Mover para Finalização", "Seu Civic está pronto!".
- Para o cliente final, frases sobre **o carro dele**, nunca sobre o sistema ("Seu Civic está na lavagem", não "OS em processamento").
- Status sempre com os mesmos cinco nomes: Aguardando, Em lavagem, Finalização, Pronto e Cancelado.
- Datas como `15 dez`, horas como `09:40` e durações como `00:18:42` ou `há 18 min`.

## 9. Componentes

| Grupo | Componentes |
| --- | --- |
| Marca | Logo |
| Ações | Button (com ripple), ThemeToggle (sol e lua) |
| Formulários | TextField (e select), PlateField, ChecklistItem, SegmentedControl (e abas) |
| Água e status | StatusBadge, WaterLevel, WaterTank, FoamLoader, SqueegeeSkeleton |
| Dados | KpiCard, VehicleCard, OperationBoard, DataTable, AgendaGrid |
| Feedback | Toast, ConfirmDialog, Drawer, EmptyState |
| Navegação | Sidebar |
| Portal do cliente | WashTracker |

Os componentes são classes CSS (`components/bundle.css`, prefixo `ws-`) mais um pequeno script sem dependências (`components/bundle.js`), então funcionam em qualquer stack.

## 10. Mapa das telas

| Tela | Componentes principais |
| --- | --- |
| Visão geral | Sidebar, 4 × KpiCard, gráfico de faturamento (linha `aqua` com área `foam`), WaterTank por box, DataTable "Últimos atendimentos" |
| Operação | OperationBoard (kanban) ou grade de WaterTank, VehicleCard, Drawer |
| Agenda | SegmentedControl (dia/semana), AgendaGrid, Drawer do agendamento |
| Check-in | PlateField, TextField, ChecklistItem, upload de fotos, botão primário "Confirmar check-in" |
| Financeiro | KpiCard (receitas, despesas, resultado, a receber), WaterLevel de meta, DataTable de movimentações |
| Portal — Minha lavagem | WashTracker |
| Portal — Agendar | SegmentedControl (serviço), grade de horários com `foam` no selecionado, botão primário |

## 11. Acessibilidade

Alvos de 44 px (36 px só em barras densas de desktop), foco visível com `focus-ring` de 2 px e offset de 2 px, status com texto e forma, contraste AA verificado nos dois temas, `role="progressbar"` nos progressos, `role="status"` / `alert` nos avisos, foco preso em modal e drawer, e todas as animações desligadas com movimento reduzido.

## 12. Fora deste sistema (por enquanto)

A marca **washô.** é provisória e depende de validação e pesquisa de registro. Gráficos (faturamento por dia, serviços mais vendidos) seguem as cores da marca: série principal em `aqua`, comparação em `ink-muted`, área em `foam`. Eles ainda não têm componente próprio. Os dados das prévias são fictícios.
