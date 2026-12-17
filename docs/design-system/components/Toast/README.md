# Toast
Notificação temporária no canto inferior direito. A de sucesso ganha um **brilho de carro encerado** passando pelo card.

- **Tipos:** sucesso (`status-ready-*`, ícone de brilho), erro (`status-canceled-*`, `role="alert"`) e info (`foam` / `aqua-ink`).
- **Texto:** título curto (o que aconteceu) e uma linha de detalhe (o que muda ou o que fazer).
- A barra inferior **escoa** como água em 5 s e marca o tempo até sumir. Pausa no hover e no foco. Erros não somem sozinhos.
- No máximo 3 empilhados, os mais novos embaixo. Entram com `duration-base` subindo 12 px.
- Não use toast para confirmações destrutivas. Para isso existe o ConfirmDialog.
