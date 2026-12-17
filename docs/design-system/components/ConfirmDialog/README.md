# ConfirmDialog
Modal de confirmação para ações destrutivas ou irreversíveis: cancelar OS, excluir cliente, estornar pagamento.

- `role="alertdialog"`, foco inicial no botão **seguro** e `Esc` fecha. O foco fica preso dentro do modal.
- O título é uma pergunta com o objeto ("Cancelar a OS #1042?"). O texto diz a consequência concreta.
- Os botões nomeiam a ação. Nunca "Sim/Não": use "Manter OS" (secundário) e "Cancelar OS" (`danger`).
- Véu `scrim`, raio `radius-lg`, `shadow-lg`. Entra com um leve "pop" em `duration-slow`.
