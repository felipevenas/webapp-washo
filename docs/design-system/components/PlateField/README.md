# PlateField
Campo de placa com máscara automática e **pré-visualização em formato de placa Mercosul**, o atalho mais rápido do check-in.

- Aceita o padrão antigo `ABC1234` e o Mercosul `ABC1D23`: converte para maiúsculas, remove traços e espaços e limita a 7 caracteres (`Washo.plate(valor)` → `{value, valid, mercosul}`).
- Tipografia: estilo `plate` (mono, 0.12em). Placas aparecem **sempre** em mono e maiúsculas, inclusive em tabelas e cards.
- Com placa válida, busque o veículo e mostre a confirmação (modelo, cor, cliente) na linha de ajuda.
- O chip `ws-plate` reproduz a faixa superior com `nav-bg`. O fundo é sempre branco, como na placa real, nos dois temas.
- Não use o chip como botão. Se precisar de ação, ponha ao lado.
