# OperationBoard
Quadro kanban da Operação dos boxes, com as colunas **Aguardando → Em lavagem → Finalização → Pronto**.

- Cada coluna é `ws-col` (fundo `surface-sunken`) com o selo do status e um contador em mono.
- A ordem das colunas segue o fluxo físico do pátio. *Cancelado* não é coluna: fica num filtro.
- Ao mover um card, ele anima até a nova coluna em `duration-slow`. Ao chegar em Pronto, acende o brilho do VehicleCard.
- Colunas com mais de 6 cards rolam internamente. O cabeçalho fica fixo.
- Visão alternativa: grade de `WaterTank` por box, alternada pelo SegmentedControl "Kanban | Boxes".
