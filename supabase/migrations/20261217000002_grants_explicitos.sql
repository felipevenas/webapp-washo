-- Grants explícitos para a Data API.
-- Projetos novos do Supabase não concedem mais SELECT/INSERT/UPDATE/DELETE automaticamente
-- ao papel `authenticated` no schema public: sem isto, toda tela do painel falha com 42501.
-- A RLS continua sendo quem decide QUAIS linhas cada usuário vê e altera.

-- Tabelas de negócio: CRUD completo, filtrado pela policy "tenant".
grant select, insert, update, delete on
  public.funcionarios,
  public.clientes,
  public.veiculos,
  public.servicos,
  public.produtos,
  public.servico_produtos,
  public.agendamentos
to authenticated;

-- Lava-jato e perfil: só leitura + update das colunas editáveis (concedido na migration inicial).
-- A criação do lava-jato passa pela RPC criar_lava_jato; a do perfil, pelo gatilho de auth.users.
grant select on public.lava_jatos, public.perfis to authenticated;

-- service_role (chave secreta, só no servidor) mantém acesso total para tarefas administrativas.
grant select, insert, update, delete on all tables in schema public to service_role;
