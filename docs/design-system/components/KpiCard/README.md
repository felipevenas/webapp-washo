# KpiCard
Card de indicador do dashboard, com rótulo em overline, valor grande e variação. No canto, **bolhas de espuma** decorativas.

- **Anatomia:** ícone em quadrado `foam`/`aqua-ink`, rótulo `overline`, valor em Lato 900 de 28 px com números tabulares, e o rodapé com selo de variação mais contexto ("vs. ontem").
- **Variação:** `ws-delta--up` usa `status-ready-*` e `--down` usa `status-canceled-*`, sempre com a seta ↑/↓ e o número. Em métricas em que "subir" é ruim (cancelamentos), inverta as cores.
- Os quatro KPIs padrão da Visão geral são Faturamento do dia, Veículos atendidos, Ticket médio e Boxes ocupados.
- As bolhas (`foam-strong`, só contorno) são decorativas (`aria-hidden`). Não adicione outros ornamentos.
- Grid: 4 colunas no desktop (3 de 12 cada), 2 no tablet e 1 no mobile.
