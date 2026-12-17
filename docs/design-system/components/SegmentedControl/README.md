# SegmentedControl
Seletores de opção única com indicador que **escorre como água** até a opção escolhida: o segmentado (pílula) e as abas (sublinhado).

- **Segmentado** (`ws-seg`): troca de período, visão (dia/semana) e filtros de 2 a 5 opções. Usa `aria-pressed`. A opção ativa fica em `aqua` com texto `on-aqua`.
- **Abas** (`ws-tabs`): troca de conteúdo dentro de uma página (perfil do cliente, detalhes da OS). Usa `role="tab"` / `aria-selected`, e a barra de 3 px fica em `aqua`.
- O indicador anda em `duration-slow` com `ease-out`. Ative com `Washo.slider(elemento)`, que dispara o evento `ws-change`.
- Não use para ações (isso é botão) nem para mais de 5 opções (isso é select).
