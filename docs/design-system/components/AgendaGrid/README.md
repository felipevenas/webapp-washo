# AgendaGrid
Grade semanal da Agenda de serviços: horários nas linhas, dias nas colunas e os agendamentos como blocos.

- **Cores por categoria de serviço**, não por status: *Básico* (`foam` + `aqua-ink`), *Premium* (`aqua` + `on-aqua`), *Detalhamento* (`status-finishing-*`). *Horário livre* aparece tracejado em `border-control` e é clicável para agendar.
- A altura do bloco é proporcional à duração (56 px = 1 hora).
- **Agora:** linha `wave-deep` com uma gota na ponta marca o horário atual no dia de hoje. A coluna de hoje tem cabeçalho em `foam`.
- Bloco: nome do serviço em negrito, veículo · box em seguida. Abre o drawer do agendamento.
- No mobile, vira lista por dia com o SegmentedControl dos dias da semana.
