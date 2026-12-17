# VehicleCard
Card do veículo no kanban da Operação e nas listas do dia. Mostra placa, modelo, serviço, box, tempo e progresso.

- **Anatomia:** chip de placa, modelo · cor, selo de status no canto, metadados (serviço e box), `WaterLevel`, cronômetro em mono e avatar do responsável.
- **Interação:** o card inteiro é focável e abre o *Drawer* de detalhes. No desktop, arraste entre colunas: o card sobe 2 px e ganha `shadow-md`. Em telas de toque, use o menu "Mover para…".
- **Pronto:** `is-ready` acende o brilho `shadow-glow` e a borda `status-ready-ink` por alguns segundos. Nesse momento sai o aviso de WhatsApp "seu carro está pronto".
- **Cronômetro:** conta desde a entrada no status atual. Quando passa do tempo estimado do serviço, troque a cor por `status-waiting-ink` e mostre "+05 min".
- Largura de 280–320 px. Não ponha valores em R$ no card, eles ficam no drawer.
