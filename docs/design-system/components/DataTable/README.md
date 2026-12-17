# DataTable
Tabela para atendimentos, clientes, movimentações financeiras e estoque.

- Cabeçalho em `overline` com `ink-muted`. Células de 14 px com padding `space-3` × `space-4`. Divisórias em `border`.
- Hover da linha em `surface-sunken`. Linha selecionada (`aria-selected="true"`) em `foam`, que é a linha aberta no drawer.
- **Colunas:** horários e placas em mono, valores alinhados à direita com números tabulares (`.num`) e status sempre com StatusBadge.
- Valores negativos (despesas) levam o sinal "−" e `status-canceled-ink`. Nunca use só a cor.
- Ações por linha ficam num botão `--icon` com menu no fim da linha. Paginação e filtros vão acima, alinhados à direita.
- Inclua `<caption>` (pode ser visualmente oculta). Estado vazio: EmptyState dentro do card.
