-- =============================================================================
-- Teste das metas M2–M9: configurações/boxes, operação, check-in, financeiro,
-- estoque e portal público. Rode depois de `npm run db:reset`:
--   psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -v ON_ERROR_STOP=1 -f supabase/tests/sistema_completo.sql
-- Tudo roda numa transação desfeita no final: nada fica no banco.
-- =============================================================================
begin;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000021a', 'dono-a2@teste.local'),
  ('00000000-0000-0000-0000-00000000022b', 'dono-b2@teste.local'),
  ('00000000-0000-0000-0000-0000000022f1', 'func-a2@teste.local');

create function pg_temp.como(p_papel text, p_sub text default null)
returns void language plpgsql as $$
begin
  execute 'reset role';
  perform set_config('request.jwt.claims',
    case when p_sub is null then '' else json_build_object('sub', p_sub, 'role', p_papel)::text end, true);
  perform set_config('request.jwt.claim.sub', coalesce(p_sub, ''), true);
  execute format('set local role %I', p_papel);
end;
$$;

do $$
declare
  c_dono_a constant text := '00000000-0000-0000-0000-00000000021a';
  c_dono_b constant text := '00000000-0000-0000-0000-00000000022b';
  c_func_a constant text := '00000000-0000-0000-0000-0000000022f1';
  v_lj_a uuid;
  v_lj_b uuid;
  v_slug_a text;
  v_box_a uuid;
  v_box_inativo uuid;
  v_func_id uuid;
  v_servico uuid;
  v_cliente uuid;
  v_veiculo uuid;
  v_ag1 uuid;
  v_ag2 uuid;
  v_ag3 uuid;
  v_produto uuid;
  v_cli_rapido uuid;
  v_ag_rapido uuid;
  v_solicitacao uuid;
  v_solicitacao2 uuid;
  v_ag_externo uuid;
  v_resp jsonb;
  v_token text;
  v_data date;
  v_data2 date;
  v_hora text;
  v_hora2 text;
  v_inicio_tz timestamptz;
  v_n int;
  v_bool boolean;
begin
  -- ---- Configurações e boxes -------------------------------------------------
  perform pg_temp.como('authenticated', c_dono_a);
  v_lj_a := (public.criar_lava_jato('Lava A2')).id;
  select slug into v_slug_a from public.lava_jatos where id = v_lj_a;
  if v_slug_a is null or v_slug_a !~ '^lava-a2-[0-9a-f]{8}$' then
    raise exception 'FALHOU: slug padrão inesperado: %', v_slug_a;
  end if;
  select count(*) into v_n from public.boxes where lava_jato_id = v_lj_a;
  if v_n <> 4 then raise exception 'FALHOU: onboarding deveria criar 4 boxes, criou %', v_n; end if;
  select count(*) into v_n from public.expedientes where lava_jato_id = v_lj_a;
  if v_n <> 7 then raise exception 'FALHOU: onboarding deveria criar 7 expedientes, criou %', v_n; end if;

  insert into public.funcionarios (lava_jato_id, nome) values (v_lj_a, 'Func A') returning id into v_func_id;
  insert into public.servicos (lava_jato_id, nome, preco_centavos, duracao_minutos)
    values (v_lj_a, 'Lavagem completa', 6000, 60) returning id into v_servico;
  insert into public.clientes (lava_jato_id, nome, telefone)
    values (v_lj_a, 'Cliente A', '81999990000') returning id into v_cliente;
  insert into public.veiculos (lava_jato_id, cliente_id, placa, modelo)
    values (v_lj_a, v_cliente, 'ABC1D23', 'Civic') returning id into v_veiculo;

  -- Vincula a conta do funcionário (setup como postgres).
  execute 'reset role';
  update public.funcionarios set usuario_id = c_func_a::uuid where id = v_func_id;

  perform pg_temp.como('authenticated', c_dono_a);
  select id into v_box_a from public.boxes where lava_jato_id = v_lj_a and nome = 'Box 1';
  insert into public.boxes (lava_jato_id, nome, ordem) values (v_lj_a, 'Box 9', 9)
    returning id into v_box_inativo;
  update public.boxes set ativo = false where id = v_box_inativo;

  -- Funcionário não cria box (RLS só dono).
  perform pg_temp.como('authenticated', c_func_a);
  begin
    insert into public.boxes (lava_jato_id, nome) values (v_lj_a, 'Box ilegal');
    raise exception 'FALHOU: funcionário criou box';
  exception when insufficient_privilege then null;
  end;
  select count(*) into v_n from public.boxes where lava_jato_id = v_lj_a;
  if v_n <> 5 then raise exception 'FALHOU: funcionário deveria ler 5 boxes, leu %', v_n; end if;

  -- Outro lava-jato não vê nem edita boxes alheios.
  perform pg_temp.como('authenticated', c_dono_b);
  v_lj_b := (public.criar_lava_jato('Lava B2')).id;
  select count(*) into v_n from public.boxes where id = v_box_a;
  if v_n <> 0 then raise exception 'FALHOU: dono B leu box do lava-jato A'; end if;
  update public.boxes set nome = 'Invadido' where id = v_box_a;
  get diagnostics v_n = row_count;
  if v_n <> 0 then raise exception 'FALHOU: dono B editou box do lava-jato A'; end if;

  -- ---- Operação: box ativo, isolamento e exclusividade -----------------------
  perform pg_temp.como('authenticated', c_dono_a);
  insert into public.agendamentos
    (lava_jato_id, cliente_id, veiculo_id, servico_id, inicio, preco_centavos, duracao_minutos)
  values (v_lj_a, v_cliente, v_veiculo, v_servico, now() + interval '1 hour', 6000, 60)
  returning id into v_ag1;

  perform pg_temp.como('authenticated', c_func_a);
  update public.agendamentos set box_id = v_box_a where id = v_ag1;
  get diagnostics v_n = row_count;
  if v_n <> 1 then raise exception 'FALHOU: funcionário não conseguiu definir box'; end if;

  begin
    update public.agendamentos set box_id = v_box_inativo where id = v_ag1;
    raise exception 'FALHOU: agendamento aceitou box inativo';
  exception when check_violation then null;
  end;

  -- Funcionário inicia a lavagem (registrar_mudanca_de_status grava horário).
  perform pg_temp.como('authenticated', c_func_a);
  update public.agendamentos set status = 'em_lavagem' where id = v_ag1;
  if not exists (
    select 1 from public.agendamentos where id = v_ag1 and status = 'em_lavagem' and em_lavagem_em is not null
  ) then
    raise exception 'FALHOU: funcionário não iniciou lavagem';
  end if;

  -- Dois atendimentos ativos não ocupam o mesmo box.
  perform pg_temp.como('authenticated', c_dono_a);
  insert into public.agendamentos
    (lava_jato_id, cliente_id, veiculo_id, servico_id, inicio, preco_centavos, duracao_minutos, box_id, status)
  values (v_lj_a, v_cliente, v_veiculo, v_servico, now() + interval '2 hours', 6000, 60, v_box_a, 'aguardando')
  returning id into v_ag2;
  begin
    update public.agendamentos set status = 'em_lavagem' where id = v_ag2;
    raise exception 'FALHOU: dois atendimentos ativos no mesmo box';
  exception when unique_violation then null;
  end;

  -- ---- Check-in: validação, RLS e efeito no status ---------------------------
  perform pg_temp.como('authenticated', c_func_a);
  begin
    perform public.confirmar_checkin(
      v_ag2,
      jsonb_build_array(
        jsonb_build_object('tipo', 'pintura', 'estado', 'ok'),
        jsonb_build_object('tipo', 'vidros', 'estado', 'ok'),
        jsonb_build_object('tipo', 'rodas', 'estado', 'ok')
      ),
      jsonb_build_array(
        jsonb_build_object(
          'caminho', v_lj_a::text || '/' || v_ag2::text || '/' || gen_random_uuid()::text || '.jpg',
          'item_tipo', null
        )
      )
    );
    raise exception 'FALHOU: check-in com checklist incompleto';
  exception when invalid_parameter_value then null;
  end;
  if (select status from public.agendamentos where id = v_ag2) <> 'aguardando' then
    raise exception 'FALHOU: check-in incompleto mudou o status';
  end if;

  perform pg_temp.como('authenticated', c_dono_a);
  update public.agendamentos set box_id = null where id = v_ag2;
  perform pg_temp.como('authenticated', c_func_a);

  v_resp := public.confirmar_checkin(
    v_ag2,
    jsonb_build_array(
      jsonb_build_object('tipo', 'pintura', 'estado', 'ok'),
      jsonb_build_object('tipo', 'vidros', 'estado', 'avaria', 'observacao', 'Risco no para-brisa'),
      jsonb_build_object('tipo', 'rodas', 'estado', 'na'),
      jsonb_build_object('tipo', 'objetos', 'estado', 'na')
    ),
    jsonb_build_array(
      jsonb_build_object(
        'caminho', v_lj_a::text || '/' || v_ag2::text || '/' || gen_random_uuid()::text || '.jpg',
        'item_tipo', null
      ),
      jsonb_build_object(
        'caminho', v_lj_a::text || '/' || v_ag2::text || '/' || gen_random_uuid()::text || '.png',
        'item_tipo', 'vidros'
      )
    )
  );
  if coalesce((v_resp ->> 'checkin_id'), '') = '' or v_resp ->> 'status' <> 'em_lavagem' then
    raise exception 'FALHOU: resposta do check-in: %', v_resp;
  end if;
  if (select status from public.agendamentos where id = v_ag2) <> 'em_lavagem' then
    raise exception 'FALHOU: check-in não colocou em lavagem';
  end if;

  begin
    insert into public.checkins (lava_jato_id, agendamento_id)
    values (v_lj_a, v_ag1);
    raise exception 'FALHOU: escrita direta em checkins';
  exception when insufficient_privilege then null;
  end;

  perform pg_temp.como('anon');
  begin
    perform public.confirmar_checkin(v_ag2, '[]'::jsonb, '[]'::jsonb);
    raise exception 'FALHOU: anon executou confirmar_checkin';
  exception when insufficient_privilege then null;
  end;
  begin
    perform 1 from public.checkins;
    raise exception 'FALHOU: anon leu checkins';
  exception when insufficient_privilege then null;
  end;

  -- Bucket privado criado.
  execute 'reset role';
  select b."public" into v_bool from storage.buckets b where b.id = 'checkin-fotos';
  if v_bool is distinct from false then
    raise exception 'FALHOU: bucket checkin-fotos ausente ou público: %', v_bool;
  end if;

  -- ---- Financeiro: receita automática e isolamento ---------------------------
  perform pg_temp.como('authenticated', c_dono_a);
  update public.agendamentos set status = 'finalizacao' where id = v_ag2;
  update public.agendamentos set status = 'pronto' where id = v_ag2;
  select count(*) into v_n
  from public.lancamentos_financeiros
  where agendamento_id = v_ag2 and tipo = 'receita' and valor_centavos = 6000;
  if v_n <> 1 then raise exception 'FALHOU: receita automática deveria ser 1, foi %', v_n; end if;
  update public.agendamentos set preco_centavos = preco_centavos where id = v_ag2;
  select count(*) into v_n from public.lancamentos_financeiros where agendamento_id = v_ag2;
  if v_n <> 1 then raise exception 'FALHOU: receita automática duplicou'; end if;

  insert into public.metas_financeiras (lava_jato_id, mes, valor_centavos)
  values (v_lj_a, date_trunc('month', current_date)::date, 500000);

  perform pg_temp.como('authenticated', c_func_a);
  select count(*) into v_n from public.lancamentos_financeiros where lava_jato_id = v_lj_a;
  if v_n <> 0 then raise exception 'FALHOU: funcionário leu lançamentos financeiros'; end if;
  begin
    insert into public.lancamentos_financeiros
      (lava_jato_id, tipo, descricao, valor_centavos)
    values (v_lj_a, 'despesa', 'Ilegal', 100);
    raise exception 'FALHOU: funcionário criou lançamento';
  exception when insufficient_privilege then null;
  end;

  perform pg_temp.como('authenticated', c_dono_b);
  select count(*) into v_n from public.lancamentos_financeiros where lava_jato_id = v_lj_a;
  if v_n <> 0 then raise exception 'FALHOU: dono B leu lançamentos do lava-jato A'; end if;

  -- ---- Estoque ---------------------------------------------------------------
  perform pg_temp.como('authenticated', c_dono_a);
  insert into public.produtos (lava_jato_id, nome, unidade)
  values (v_lj_a, 'Shampoo', 'l') returning id into v_produto;

  v_resp := public.registrar_movimento_estoque(v_produto, 'entrada', 5, 'Compra');
  if (v_resp ->> 'estoque_atual')::numeric <> 5 then
    raise exception 'FALHOU: entrada de estoque: %', v_resp;
  end if;
  v_resp := public.registrar_movimento_estoque(v_produto, 'saida', 2, 'Uso');
  if (v_resp ->> 'estoque_atual')::numeric <> 3 then
    raise exception 'FALHOU: saída de estoque: %', v_resp;
  end if;
  begin
    perform public.registrar_movimento_estoque(v_produto, 'saida', 10, 'Uso');
    raise exception 'FALHOU: estoque ficou negativo';
  exception when check_violation then null;
  end;
  begin
    update public.produtos set estoque_atual = 99 where id = v_produto;
    raise exception 'FALHOU: dono alterou estoque_atual direto';
  exception when insufficient_privilege then null;
  end;

  perform pg_temp.como('authenticated', c_func_a);
  begin
    perform public.registrar_movimento_estoque(v_produto, 'entrada', 1, 'Ilegal');
    raise exception 'FALHOU: funcionário movimentou estoque';
  exception when insufficient_privilege then null;
  end;

  perform pg_temp.como('authenticated', c_dono_b);
  begin
    perform public.registrar_movimento_estoque(v_produto, 'entrada', 1, 'Outro tenant');
    raise exception 'FALHOU: dono B movimentou produto do lava-jato A';
  exception when no_data_found then null;
  end;

  -- ---- Portal público e agendamentos externos --------------------------------
  -- Data futura em dia aberto (segunda a sábado).
  v_data := current_date + 30;
  while extract(dow from v_data)::int = 0 loop
    v_data := v_data + 1;
  end loop;

  perform pg_temp.como('anon');
  v_resp := public.portal_lava_jato(v_slug_a);
  if v_resp ->> 'disponivel' <> 'true'
     or v_resp ->> 'nome' <> 'Lava A2'
     or jsonb_array_length(v_resp -> 'servicos') < 1
     or v_resp ? 'telefone' or v_resp ? 'cliente' then
    raise exception 'FALHOU: portal_lava_jato: %', v_resp;
  end if;
  if (public.portal_lava_jato('nao-existe') ->> 'disponivel') <> 'false' then
    raise exception 'FALHOU: slug inexistente não retornou indisponível';
  end if;

  v_resp := public.portal_horarios_disponiveis(v_slug_a, v_servico, v_data);
  if v_resp ->> 'disponivel' <> 'true' or jsonb_array_length(v_resp -> 'horarios') < 1 then
    raise exception 'FALHOU: horários do portal: %', v_resp;
  end if;
  v_hora := v_resp -> 'horarios' ->> 0;

  v_resp := public.portal_agendar(
    v_slug_a, v_servico, v_data, v_hora, 'Cliente Portal', '(81) 98888-7777', 'xyz9k88', 'Onix'
  );
  if v_resp ->> 'ok' <> 'true'
     or coalesce(v_resp ->> 'solicitacao_id', '') = ''
     or v_resp ? 'token' then
    raise exception 'FALHOU: portal_agendar deveria criar solicitação pendente: %', v_resp;
  end if;
  v_solicitacao := (v_resp ->> 'solicitacao_id')::uuid;

  if (public.portal_agendar(
    v_slug_a, v_servico, v_data, v_hora, 'Cliente', '123', 'ABC1D23', 'Civic'
  ) ->> 'erro') <> 'telefone' then
    raise exception 'FALHOU: portal aceitou telefone inválido';
  end if;

  begin
    perform 1 from public.solicitacoes_agendamento;
    raise exception 'FALHOU: anon leu solicitações externas';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.aceitar_solicitacao_externa(v_solicitacao);
    raise exception 'FALHOU: anon aceitou solicitação externa';
  exception when insufficient_privilege then null;
  end;

  -- Outro lava-jato não vê nem aceita a solicitação.
  perform pg_temp.como('authenticated', c_dono_b);
  select count(*) into v_n from public.solicitacoes_agendamento where id = v_solicitacao;
  if v_n <> 0 then raise exception 'FALHOU: dono B leu solicitação do lava-jato A'; end if;
  if (public.aceitar_solicitacao_externa(v_solicitacao) ->> 'erro') <> 'nao_encontrada' then
    raise exception 'FALHOU: dono B deveria receber nao_encontrada';
  end if;

  -- Equipe lê, não altera direto; funcionário aceita e o agendamento entra na agenda.
  perform pg_temp.como('authenticated', c_func_a);
  select count(*) into v_n from public.solicitacoes_agendamento where id = v_solicitacao;
  if v_n <> 1 then raise exception 'FALHOU: funcionário não leu solicitação externa'; end if;
  begin
    update public.solicitacoes_agendamento set status = 'aceita' where id = v_solicitacao;
    raise exception 'FALHOU: funcionário editou solicitação direto';
  exception when insufficient_privilege then null;
  end;

  v_resp := public.aceitar_solicitacao_externa(v_solicitacao);
  if v_resp ->> 'ok' <> 'true' or (v_resp ->> 'token') !~ '^[0-9a-f]{64}$' then
    raise exception 'FALHOU: aceitar solicitação externa: %', v_resp;
  end if;
  v_token := v_resp ->> 'token';
  v_ag_externo := (v_resp ->> 'agendamento_id')::uuid;
  select count(*) into v_n
  from public.agendamentos a
  where a.id = v_ag_externo
    and a.status = 'aguardando'
    and a.preco_centavos = 6000
    and a.duracao_minutos = 60;
  if v_n <> 1 then
    raise exception 'FALHOU: aceite não criou agendamento com preço/duração do serviço';
  end if;
  select count(*) into v_n
  from public.solicitacoes_agendamento
  where id = v_solicitacao and status = 'aceita' and agendamento_id = v_ag_externo;
  if v_n <> 1 then raise exception 'FALHOU: solicitação não foi marcada como aceita'; end if;
  if (public.aceitar_solicitacao_externa(v_solicitacao) ->> 'erro') <> 'ja_decidida' then
    raise exception 'FALHOU: aceite duplicado deveria retornar ja_decidida';
  end if;

  perform pg_temp.como('anon');
  v_resp := public.acompanhar_lavagem(v_token);
  if v_resp ->> 'disponivel' <> 'true' or v_resp ->> 'lava_jato_slug' <> v_slug_a then
    raise exception 'FALHOU: acompanhar_lavagem sem slug: %', v_resp;
  end if;
  begin
    perform 1 from public.clientes;
    raise exception 'FALHOU: anon leu clientes direto';
  exception when insufficient_privilege then null;
  end;

  -- Conflito: com 1 box ativo, uma solicitação pendente ocupa a capacidade;
  -- outra no mesmo horário é recusada, e aceitar depois de lotar retorna lotado.
  perform pg_temp.como('authenticated', c_dono_a);
  update public.boxes set ativo = false where lava_jato_id = v_lj_a and id <> v_box_a;

  v_data2 := v_data + 1;
  while extract(dow from v_data2)::int = 0 loop
    v_data2 := v_data2 + 1;
  end loop;

  perform pg_temp.como('anon');
  v_resp := public.portal_horarios_disponiveis(v_slug_a, v_servico, v_data2);
  v_hora2 := v_resp -> 'horarios' ->> 0;
  if v_hora2 is null then raise exception 'FALHOU: sem horário livre no dia 2: %', v_resp; end if;

  v_resp := public.portal_agendar(
    v_slug_a, v_servico, v_data2, v_hora2, 'Cliente Pendente', '(81) 97777-1111', 'pqr4s56', 'Onix'
  );
  if v_resp ->> 'ok' <> 'true' then
    raise exception 'FALHOU: primeira solicitação no dia 2: %', v_resp;
  end if;
  v_solicitacao2 := (v_resp ->> 'solicitacao_id')::uuid;

  if (public.portal_agendar(
    v_slug_a, v_servico, v_data2, v_hora2, 'Outro Cliente', '(81) 96666-2222', 'qrs7t89', 'Civic'
  ) ->> 'erro') <> 'lotado' then
    raise exception 'FALHOU: portal permitiu duas solicitações na mesma capacidade';
  end if;

  -- Agenda interna ocupa o único box no mesmo horário.
  perform pg_temp.como('authenticated', c_dono_a);
  v_inicio_tz := (v_data2 + v_hora2::time) at time zone 'America/Sao_Paulo';
  insert into public.agendamentos
    (lava_jato_id, cliente_id, veiculo_id, servico_id, inicio, preco_centavos, duracao_minutos)
  values (v_lj_a, v_cliente, v_veiculo, v_servico, v_inicio_tz, 6000, 60);

  perform pg_temp.como('authenticated', c_func_a);
  if (public.aceitar_solicitacao_externa(v_solicitacao2) ->> 'erro') <> 'lotado' then
    raise exception 'FALHOU: aceite deveria retornar lotado quando a capacidade encheu';
  end if;
  v_resp := public.recusar_solicitacao_externa(v_solicitacao2);
  if v_resp ->> 'ok' <> 'true' then
    raise exception 'FALHOU: recusar solicitação externa: %', v_resp;
  end if;
  if (public.recusar_solicitacao_externa(v_solicitacao2) ->> 'erro') <> 'ja_decidida' then
    raise exception 'FALHOU: recusa duplicada deveria retornar ja_decidida';
  end if;

  perform pg_temp.como('anon');
  v_resp := public.portal_horarios_disponiveis(v_slug_a, v_servico, v_data2);
  if v_resp -> 'horarios' ? v_hora2 then
    raise exception 'FALHOU: horário lotado continuou disponível no portal: %', v_resp;
  end if;

  -- ---- Agendamento rápido (sem e-mail do cliente) ----------------------------
  perform pg_temp.como('authenticated', c_dono_a);
  v_resp := public.agendar_rapido(
    v_servico, now() + interval '2 days', 'Cliente Rápido', '(71) 97777-6666',
    'mno1p23', 'Civic', 'prata', null, 'Criado pela visão geral'
  );
  if v_resp ->> 'ok' <> 'true' then
    raise exception 'FALHOU: agendar_rapido dono: %', v_resp;
  end if;
  v_ag_rapido := (v_resp ->> 'agendamento_id')::uuid;
  v_cli_rapido := (v_resp ->> 'cliente_id')::uuid;
  select count(*) into v_n
  from public.agendamentos
  where id = v_ag_rapido
    and cliente_id = v_cli_rapido
    and preco_centavos = 6000
    and duracao_minutos = 60;
  if v_n <> 1 then raise exception 'FALHOU: agendamento rápido sem preço/duração do serviço'; end if;
  select count(*) into v_n
  from public.clientes
  where id = v_cli_rapido and nome = 'Cliente Rápido' and email is null;
  if v_n <> 1 then raise exception 'FALHOU: cliente rápido deveria ser salvo sem e-mail'; end if;

  -- Mesmo telefone reutiliza o cliente; funcionário também pode usar a RPC.
  perform pg_temp.como('authenticated', c_func_a);
  v_resp := public.agendar_rapido(
    v_servico, now() + interval '3 days', 'Outro Nome', '(71) 97777-6666',
    'pqr4s56', 'Onix', null, null, null
  );
  if v_resp ->> 'ok' <> 'true' or (v_resp ->> 'cliente_id')::uuid <> v_cli_rapido then
    raise exception 'FALHOU: agendamento rápido deveria reutilizar o cliente pelo telefone: %', v_resp;
  end if;

  perform pg_temp.como('authenticated', c_dono_b);
  if (public.agendar_rapido(
    v_servico, now() + interval '2 days', 'Outro', '(71) 97777-6666', 'XYZ9K88', 'Onix'
  ) ->> 'erro') <> 'servico' then
    raise exception 'FALHOU: agendar_rapido aceitou serviço de outro tenant';
  end if;

  perform pg_temp.como('anon');
  begin
    perform public.agendar_rapido(
      v_servico, now(), 'Anon', '(71) 97777-6666', 'ABC1D23', 'Civic'
    );
    raise exception 'FALHOU: anon executou agendar_rapido';
  exception when insufficient_privilege then null;
  end;

  execute 'reset role';
  raise notice 'sistema completo: OK';
end;
$$;

rollback;
