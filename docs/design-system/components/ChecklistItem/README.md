# ChecklistItem
Item do checklist de entrada do veículo, com três estados de resposta: **OK**, **Avaria** e **N/A**.

- Cada item tem ícone, título e um segmentado pequeno (`ws-seg--sm`) em que a "água" desliza até a opção escolhida.
- **OK** pinta o ícone com `status-ready-*`. **Avaria** contorna o item em `status-canceled-ink` e deve abrir um campo de observação e de foto daquele ponto.
- Ordem padrão: Pintura e riscos, Vidros e retrovisores, Rodas e pneus, Objetos pessoais, Fotos de entrada.
- O check-in só pode ser concluído com todos os itens respondidos. Itens pendentes ficam sem seleção, sem valor padrão.
- Alvo de toque: cada opção tem no mínimo 30 px de altura, e a linha inteira tem 60 px, pensada para tablet no pátio.
