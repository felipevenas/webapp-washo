-- =============================================================================
-- Teste das contas da equipe (migração 20261218000001_contas_da_equipe.sql).
-- Rode contra o banco LOCAL depois de `npx supabase db reset`:
--   psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -v ON_ERROR_STOP=1 -f supabase/tests/contas_da_equipe.sql
-- Tudo roda numa transação desfeita no final: nada fica no banco.
-- Falha = exceção "FALHOU: ..."; sucesso = NOTICE "contas da equipe: OK".
-- =============================================================================
begin;

-- Usuários de teste (como postgres).
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'dono-a@teste.local'),
  ('00000000-0000-0000-0000-00000000000b', 'dono-b@teste.local'),
  ('00000000-0000-0000-0000-0000000000f1', 'func@teste.local'),
  ('00000000-0000-0000-0000-0000000000f2', 'intruso@teste.local');

-- Troca de usuário simulado: papel + claims do JWT, válidos até o fim da transação.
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
  c_dono_a constant text := '00000000-0000-0000-0000-00000000000a';
  c_dono_b constant text := '00000000-0000-0000-0000-00000000000b';
  c_func constant text := '00000000-0000-0000-0000-0000000000f1';
  c_intruso constant text := '00000000-0000-0000-0000-0000000000f2';
  v_lj_a uuid;
  v_lj_b uuid;
  v_func_id uuid;
  v_func_b_id uuid;
  v_cliente uuid;
  v_cliente_avulso uuid;
  v_convite_usado text;
  v_veiculo uuid;
  v_servico uuid;
  v_agendamento uuid;
  v_resp_id uuid;
  v_convite jsonb;
  v_convite_antigo jsonb;
  v_resp jsonb;
  v_n int;
  v_falhou boolean;
begin
  -- ---- Dono A monta o lava-jato e cadastra o funcionário -------------------
  perform pg_temp.como('authenticated', c_dono_a);
  v_lj_a := (public.criar_lava_jato('Lava A')).id;
  if public.meu_papel() is distinct from 'dono' then raise exception 'FALHOU: papel do dono'; end if;

  insert into public.funcionarios (lava_jato_id, nome) values (v_lj_a, 'Zé') returning id into v_func_id;
  insert into public.servicos (lava_jato_id, nome, preco_centavos, duracao_minutos)
    values (v_lj_a, 'Simples', 3000, 30) returning id into v_servico;
  insert into public.clientes (lava_jato_id, nome) values (v_lj_a, 'Cliente A') returning id into v_cliente;
  -- Sem agendamentos: a exclusão só pode ser barrada pela RLS, não por FK.
  insert into public.clientes (lava_jato_id, nome) values (v_lj_a, 'Avulso') returning id into v_cliente_avulso;
  insert into public.veiculos (lava_jato_id, cliente_id, placa, modelo)
    values (v_lj_a, v_cliente, 'ABC1D23', 'Gol') returning id into v_veiculo;

  -- Dono não grava usuario_id direto (só via RPC).
  begin
    update public.funcionarios set usuario_id = c_intruso::uuid where id = v_func_id;
    raise exception 'FALHOU: dono gravou usuario_id direto';
  exception when insufficient_privilege then null;
  end;

  -- ---- Dono B (outro tenant) -----------------------------------------------
  perform pg_temp.como('authenticated', c_dono_b);
  v_lj_b := (public.criar_lava_jato('Lava B')).id;
  insert into public.funcionarios (lava_jato_id, nome) values (v_lj_b, 'Outro') returning id into v_func_b_id;
  begin
    perform public.gerar_convite_funcionario(v_func_id);
    raise exception 'FALHOU: dono B gerou convite para funcionário de A';
  exception when no_data_found then null;
  end;

  -- ---- Dono A gera convite (o segundo invalida o primeiro) ------------------
  perform pg_temp.como('authenticated', c_dono_a);
  v_convite_antigo := public.gerar_convite_funcionario(v_func_id);
  v_convite := public.gerar_convite_funcionario(v_func_id);
  if length(v_convite ->> 'token') <> 43 or (v_convite ->> 'token') ~ '[+/=]' then
    raise exception 'FALHOU: token fora do formato base64url: %', v_convite ->> 'token';
  end if;
  select count(*) into v_n from public.convites_funcionario where usado_em is null;
  if v_n <> 1 then raise exception 'FALHOU: dono deveria ver 1 convite pendente, viu %', v_n; end if;
  -- O hash do token não é legível pela API.
  begin
    perform token_hash from public.convites_funcionario;
    raise exception 'FALHOU: token_hash legível';
  exception when insufficient_privilege then null;
  end;

  -- ---- Visitante vê o convite ------------------------------------------------
  perform pg_temp.como('anon');
  v_resp := public.ver_convite(v_convite ->> 'token');
  if v_resp is distinct from jsonb_build_object('valido', true, 'lava_jato_nome', 'Lava A', 'funcionario_nome', 'Zé') then
    raise exception 'FALHOU: ver_convite válido: %', v_resp;
  end if;
  if public.ver_convite(v_convite_antigo ->> 'token') is distinct from '{"valido": false}'::jsonb then
    raise exception 'FALHOU: convite antigo ainda válido';
  end if;
  if public.ver_convite('lixo') is distinct from '{"valido": false}'::jsonb then
    raise exception 'FALHOU: ver_convite com token inválido';
  end if;
  begin
    perform public.aceitar_convite(v_convite ->> 'token');
    raise exception 'FALHOU: anon aceitou convite';
  exception when insufficient_privilege then null;
  end;
  begin
    perform 1 from public.convites_funcionario;
    raise exception 'FALHOU: anon leu convites';
  exception when insufficient_privilege then null;
  end;

  -- ---- Dono não aceita convite; usuário novo aceita --------------------------
  perform pg_temp.como('authenticated', c_dono_b);
  begin
    perform public.aceitar_convite(v_convite ->> 'token');
    raise exception 'FALHOU: dono de outro lava-jato aceitou convite';
  exception when object_not_in_prerequisite_state then null;
  end;

  perform pg_temp.como('authenticated', c_func);
  begin
    perform public.aceitar_convite(v_convite_antigo ->> 'token');
    raise exception 'FALHOU: convite substituído foi aceito';
  exception when invalid_parameter_value then null;
  end;
  v_resp := public.aceitar_convite(v_convite ->> 'token');
  if (v_resp ->> 'lava_jato_id')::uuid is distinct from v_lj_a then
    raise exception 'FALHOU: aceitar_convite devolveu %', v_resp;
  end if;
  if public.meu_papel() is distinct from 'funcionario' or public.meu_lava_jato_id() is distinct from v_lj_a then
    raise exception 'FALHOU: papel/tenant do funcionário';
  end if;

  -- ---- Funcionário opera o pátio ------------------------------------------
  select count(*) into v_n from public.lava_jatos;
  if v_n <> 1 then raise exception 'FALHOU: funcionário deveria ler 1 lava-jato, leu %', v_n; end if;
  select count(*) into v_n from public.clientes;
  if v_n <> 2 then raise exception 'FALHOU: funcionário não leu clientes'; end if;
  select count(*) into v_n from public.servicos;
  if v_n <> 1 then raise exception 'FALHOU: funcionário não leu serviços'; end if;

  insert into public.agendamentos (lava_jato_id, cliente_id, veiculo_id, servico_id, inicio, preco_centavos, duracao_minutos)
    values (v_lj_a, v_cliente, v_veiculo, v_servico, now(), 3000, 30) returning id into v_agendamento;
  update public.agendamentos set status = 'em_lavagem' where id = v_agendamento;
  get diagnostics v_n = row_count;
  if v_n <> 1 then raise exception 'FALHOU: funcionário não avançou status'; end if;
  -- Preço vem do serviço: o funcionário não consegue cobrar outro valor.
  select preco_centavos into v_n from public.agendamentos where id = v_agendamento;
  if v_n <> 3000 then raise exception 'FALHOU: preço do insert do funcionário não veio do serviço'; end if;
  update public.agendamentos set preco_centavos = 0, duracao_minutos = 5 where id = v_agendamento;
  select preco_centavos into v_n from public.agendamentos where id = v_agendamento;
  if v_n <> 3000 then raise exception 'FALHOU: funcionário alterou o preço do agendamento'; end if;
  insert into public.agendamentos (lava_jato_id, cliente_id, veiculo_id, servico_id, inicio, preco_centavos, duracao_minutos)
    values (v_lj_a, v_cliente, v_veiculo, v_servico, now(), 1, 1) returning id into v_resp_id;
  select preco_centavos into v_n from public.agendamentos where id = v_resp_id;
  if v_n <> 3000 then raise exception 'FALHOU: funcionário criou agendamento com preço próprio'; end if;
  update public.clientes set observacoes = 'cliente fiel' where id = v_cliente;
  get diagnostics v_n = row_count;
  if v_n <> 1 then raise exception 'FALHOU: funcionário não editou cliente'; end if;

  -- ---- Funcionário NÃO pode ------------------------------------------------
  begin
    insert into public.servicos (lava_jato_id, nome, preco_centavos, duracao_minutos)
      values (v_lj_a, 'Pirata', 1, 5);
    raise exception 'FALHOU: funcionário inseriu serviço';
  exception when insufficient_privilege then null;
  end;

  update public.servicos set preco_centavos = 1 where id = v_servico;
  get diagnostics v_n = row_count;
  if v_n <> 0 then raise exception 'FALHOU: funcionário editou preço de serviço'; end if;

  update public.funcionarios set nome = 'Zé Chefe', ativo = true where id = v_func_id;
  get diagnostics v_n = row_count;
  if v_n <> 0 then raise exception 'FALHOU: funcionário editou funcionarios'; end if;

  begin
    update public.funcionarios set usuario_id = null where id = v_func_id;
    raise exception 'FALHOU: funcionário alterou usuario_id';
  exception when insufficient_privilege then null;
  end;

  update public.lava_jatos set nome = 'Lava do Zé' where id = v_lj_a;
  get diagnostics v_n = row_count;
  if v_n <> 0 then raise exception 'FALHOU: funcionário editou lava_jatos'; end if;

  delete from public.clientes where id = v_cliente_avulso;
  get diagnostics v_n = row_count;
  if v_n <> 0 then raise exception 'FALHOU: funcionário excluiu cliente'; end if;

  delete from public.agendamentos where id = v_agendamento;
  get diagnostics v_n = row_count;
  if v_n <> 0 then raise exception 'FALHOU: funcionário excluiu agendamento'; end if;

  select count(*) into v_n from public.convites_funcionario;
  if v_n <> 0 then raise exception 'FALHOU: funcionário viu % convites', v_n; end if;

  begin
    perform public.gerar_convite_funcionario(v_func_id);
    raise exception 'FALHOU: funcionário gerou convite';
  exception when no_data_found then null;
  end;
  begin
    perform public.remover_acesso_funcionario(v_func_id);
    raise exception 'FALHOU: funcionário removeu acesso';
  exception when no_data_found then null;
  end;
  begin
    perform public.criar_lava_jato('Lava paralelo');
    raise exception 'FALHOU: funcionário criou lava-jato';
  exception when object_not_in_prerequisite_state then null;
  end;

  -- Isolamento entre tenants.
  select count(*) into v_n from public.funcionarios where lava_jato_id = v_lj_b;
  if v_n <> 0 then raise exception 'FALHOU: funcionário de A viu equipe de B'; end if;
  begin
    insert into public.clientes (lava_jato_id, nome) values (v_lj_b, 'Infiltrado');
    raise exception 'FALHOU: funcionário de A inseriu cliente em B';
  exception when insufficient_privilege then null;
  end;

  -- ---- Convite reusado falha ------------------------------------------------
  perform pg_temp.como('authenticated', c_intruso);
  begin
    perform public.aceitar_convite(v_convite ->> 'token');
    raise exception 'FALHOU: convite reusado';
  exception when invalid_parameter_value then null;
  end;
  if public.meu_lava_jato_id() is not null or public.meu_papel() is not null then
    raise exception 'FALHOU: intruso ganhou tenant';
  end if;

  perform pg_temp.como('anon');
  if public.ver_convite(v_convite ->> 'token') is distinct from '{"valido": false}'::jsonb then
    raise exception 'FALHOU: convite usado ainda aparece como válido';
  end if;

  -- ---- Dono: convite para quem já tem conta falha; desativar corta acesso ----
  perform pg_temp.como('authenticated', c_dono_a);
  begin
    perform public.gerar_convite_funcionario(v_func_id);
    raise exception 'FALHOU: convite para funcionário já vinculado';
  exception when object_not_in_prerequisite_state then null;
  end;
  -- Dono continua excluindo normalmente.
  delete from public.agendamentos where id = v_agendamento;
  get diagnostics v_n = row_count;
  if v_n <> 1 then raise exception 'FALHOU: dono não excluiu agendamento'; end if;

  update public.funcionarios set ativo = false where id = v_func_id;

  perform pg_temp.como('authenticated', c_func);
  if public.meu_lava_jato_id() is not null or public.meu_papel() is not null then
    raise exception 'FALHOU: funcionário desativado manteve acesso';
  end if;
  select count(*) into v_n from public.clientes;
  if v_n <> 0 then raise exception 'FALHOU: funcionário desativado leu clientes'; end if;

  -- ---- Reativar devolve o acesso; remover acesso desvincula ----------------
  perform pg_temp.como('authenticated', c_dono_a);
  update public.funcionarios set ativo = true where id = v_func_id;
  perform public.remover_acesso_funcionario(v_func_id);
  v_convite_usado := v_convite ->> 'token';

  perform pg_temp.como('authenticated', c_func);
  if public.meu_lava_jato_id() is not null then
    raise exception 'FALHOU: acesso removido continuou valendo';
  end if;

  -- Funcionário desvinculado: o convite já usado continua sem valer (checagem de usado_em).
  perform pg_temp.como('authenticated', c_intruso);
  begin
    perform public.aceitar_convite(v_convite_usado);
    raise exception 'FALHOU: convite usado aceito após remoção de acesso';
  exception when invalid_parameter_value then null;
  end;

  -- Desvinculado, pode aceitar um convite novo.
  perform pg_temp.como('authenticated', c_dono_a);
  v_convite := public.gerar_convite_funcionario(v_func_id);
  perform pg_temp.como('authenticated', c_func);
  perform public.aceitar_convite(v_convite ->> 'token');
  if public.meu_lava_jato_id() is distinct from v_lj_a then
    raise exception 'FALHOU: novo convite após remoção';
  end if;

  execute 'reset role';
  raise notice 'contas da equipe: OK';
end;
$$;

rollback;
