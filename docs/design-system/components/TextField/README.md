# TextField
Campo de formulário com rótulo sempre visível, borda funcional e mensagens de ajuda, erro ou sucesso. O select segue a mesma anatomia.

- **Anatomia:** o rótulo (`ws-field__label`, com `*` em `status-canceled-ink` quando obrigatório) fica acima do input de 44 px e da linha de ajuda.
- **Borda:** `border-control` (contraste ≥3:1). No hover, `aqua-ink`. No foco, `focus-ring` com halo de 3 px em `foam-strong`, como espuma em volta do campo.
- **Erro:** `aria-invalid="true"` + `ws-help--error`, com ícone e texto. Nunca indique o erro só pela cor. Ligue a mensagem com `aria-describedby`.
- **Sucesso:** `is-valid` + `ws-help--ok`. Use só quando a validação acrescenta algo (telefone de WhatsApp, placa encontrada).
- **Ícone à esquerda:** envolva em `ws-input-wrap`.
- **Máscaras:** `Washo.phone()` para telefone e `Washo.plate()` para placa (ver PlateField).
- O placeholder usa `ink-muted` e não substitui o rótulo.
