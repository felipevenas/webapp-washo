# FoamLoader
Indicador de carregamento com **três bolhas de espuma** subindo e descendo em sequência.

- Tamanhos: inline (18 px), para botões e células, e `--lg` (36 px), para áreas e páginas.
- Herda a cor por `currentColor`: `aqua-ink` por padrão e `on-aqua` dentro de botões primários.
- Use `role="status"` e `aria-label="Carregando"`. Dentro de botão, `aria-hidden` e `aria-busy` no botão.
- Para carregamentos de conteúdo com forma conhecida (tabelas, cards), prefira o **SqueegeeSkeleton**. O loader fica para ações e esperas curtas.
