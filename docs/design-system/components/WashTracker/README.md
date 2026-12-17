# WashTracker
Tela **Minha lavagem** do portal do cliente: um cabeçalho azul profundo com onda em movimento e a linha do tempo do atendimento.

- **Cabeçalho:** frase em linguagem do cliente ("Seu Civic está na lavagem"), placa e uma onda contínua na borda inferior.
- **Etapas:** Check-in feito → Em lavagem → Finalização → Pronto para retirar. Etapas concluídas ganham bolinha `aqua` com ✓. A etapa atual tem um **sonar** (anel de espuma pulsando) e a linha meio cheia.
- Cada etapa mostra o horário real (mono). A etapa atual mostra a previsão.
- O CTA final convida a agendar a próxima lavagem. Fluxo de agendamento: serviço → data → horário → unidade.
- Pensado para 360 px. Texto mínimo de 14 px. Usa `aria-current="step"` na etapa atual.
