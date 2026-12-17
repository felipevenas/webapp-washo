# StatusBadge
Selo dos status operacionais do veículo. Cada status tem **texto, cor e forma própria**, para nunca depender só da cor.

| Status | Forma do marcador | Tokens |
| --- | --- | --- |
| Aguardando | anel vazio | `status-waiting-bg` / `-ink` |
| Em lavagem | **gota pingando** (animada) | `status-washing-bg` / `-ink` |
| Finalização | losango | `status-finishing-bg` / `-ink` |
| Pronto | ✓ | `status-ready-bg` / `-ink` |
| Cancelado | × | `status-canceled-bg` / `-ink` |

- O texto é sempre o nome do status, sem abreviação.
- Só *Em lavagem* tem movimento, porque indica o que está acontecendo agora. Com movimento reduzido, a gota fica parada.
- As mesmas cores pintam as colunas do kanban e os eventos da agenda.
