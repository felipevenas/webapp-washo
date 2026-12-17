# SqueegeeSkeleton
Esqueleto de carregamento em que um **rodo** passa limpando a superfície, deixando um rastro de espuma (`foam` → `foam-strong`).

- Reproduza a forma real do conteúdo: linhas de texto (10–12 px), avatar redondo, selos em pílula.
- O container recebe `aria-busy="true"` e um `aria-label` que descreve o que está carregando.
- A passada do rodo leva 1,4 s em loop. Com movimento reduzido, a faixa fica parada no meio.
- Mostre só depois de cerca de 300 ms de espera, para não piscar em respostas rápidas.
