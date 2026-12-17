# Sidebar
Navegação principal do painel em **azul profundo** (`nav-bg`), com a marca no topo e **ondas** no rodapé.

- Os nove módulos, nesta ordem: Visão geral, Operação, Agenda, Check-in, Clientes, Financeiro, Estoque, Equipe, Configurações.
- **Item ativo** (`aria-current="page"`): fundo `nav-active`, ícone em `aqua` e uma barrinha aqua encostada na borda. Inativos em `nav-ink-muted`.
- **Contador** (`ws-side__badge`, pílula `aqua`): só para filas que pedem atenção (veículos na Operação, agendamentos sem confirmação).
- As ondas do rodapé são decorativas e estáticas, em `nav-active`. Não ponha itens sobre elas: a sidebar reserva 90 px no fim.
- 248 px de largura. Recolhida, fica com 72 px (só ícones, nome no tooltip). No mobile, vira barra inferior com 5 itens.
- A sidebar é escura **nos dois temas**: é a âncora da marca.
