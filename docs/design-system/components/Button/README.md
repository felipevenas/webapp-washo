# Button
Botão de ação com o efeito de **gota d'água** no clique: uma ondulação que nasce do ponto tocado e se espalha.

**Variantes**
- `ws-btn--primary`: fundo `aqua` e texto `on-aqua`. Use **uma por tela**, na ação principal (Novo atendimento, Iniciar lavagem, Confirmar check-in).
- `ws-btn--secondary`: superfície com contorno `border-control`. No hover, ganha fundo `foam`.
- `ws-btn--ghost`: só texto em `aqua-ink`, para ações terciárias.
- `ws-btn--danger`: `danger-solid` / `on-danger`. Use só para ações destrutivas, sempre com confirmação.

**Tamanhos:** padrão de 44 px (alvo de toque), `--sm` de 36 px para tabelas e barras densas, `--icon` quadrado (exige `aria-label`).

**Estados:** hover, pressionado (escala 0.98 com `aqua-pressed`), foco com anel `focus-ring` de 2 px, desabilitado com opacidade 0.45, e carregando (`is-loading` + `aria-busy`, com o texto substituído pelas bolhas de espuma).

**Efeito:** adicione `data-ripple` e chame `Washo.ripple()` uma vez na página. A ondulação dura `duration-ripple` e não aparece com *movimento reduzido*.

**Texto:** use verbo no infinitivo ou substantivo de ação, em até 3 palavras.
