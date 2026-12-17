# Drawer
Painel lateral de detalhes (veículo, OS, agendamento, cliente) que **desliza da direita** sobre o conteúdo.

- 380 px de largura no desktop e tela cheia no mobile. Cabeçalho com identificação (placa, modelo, status) e o botão fechar.
- Corpo com lista de definições (`ws-dl`: rótulo em `ink-muted`, valor em negrito) e progresso. Rodapé fixo com a próxima ação do fluxo como primária.
- A ação primária sempre avança o veículo um passo ("Mover para Finalização", "Marcar como pronto").
- Abre em `duration-slow` com `ease-out`. `Esc` e o clique no véu fecham. O foco vai para o título.
