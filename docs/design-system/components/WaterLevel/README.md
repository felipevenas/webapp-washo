# WaterLevel
Barra de progresso **"nível d'água"**: o preenchimento em `aqua` tem um brilho diagonal que corre como água escorrendo.

- Use para mostrar o progresso de um atendimento, metas e ocupação. Sempre com o rótulo e o valor em texto ao lado (mono).
- `role="progressbar"` com `aria-valuenow`, `aria-valuemin` e `aria-valuemax`. Defina o valor pela variável `--value`.
- Ao chegar em 100%, adicione `ws-level--done`: o fluxo para e a barra fica em `status-ready-ink`.
- Tamanhos: padrão (10 px) para cards e `--lg` (16 px) para metas no dashboard.
- O trilho é `surface-sunken`. Não coloque texto dentro da barra.
