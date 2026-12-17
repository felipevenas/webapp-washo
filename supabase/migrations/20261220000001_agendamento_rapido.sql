-- =============================================================================
-- Washô — Agendamento rápido (Visão geral)
-- Salva cliente (sem exigir e-mail), veículo e agendamento numa única RPC.
-- Preço e duração são copiados do serviço; dono e funcionário podem usar.
-- =============================================================================

create function public.agendar_rapido(
  p_servico_id uuid,
  p_inicio timestamptz,
  p_nome text,
  p_telefone text,
  p_placa text,
  p_modelo text,
  p_cor text default null,
  p_funcionario_id uuid default null,
  p_observacoes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_lj uuid := public.meu_lava_jato_id();
  v_servico public.servicos;
  v_cliente_id uuid;
  v_veiculo_id uuid;
  v_veiculo_cliente uuid;
  v_agendamento_id uuid;
  v_token text;
  v_nome text := trim(coalesce(p_nome, ''));
  v_telefone text := regexp_replace(coalesce(p_telefone, ''), '\D', '', 'g');
  v_placa text := upper(regexp_replace(coalesce(p_placa, ''), '[^A-Za-z0-9]', '', 'g'));
  v_modelo text := trim(coalesce(p_modelo, ''));
  v_cor text := nullif(trim(coalesce(p_cor, '')), '');
  v_obs text := nullif(trim(coalesce(p_observacoes, '')), '');
begin
  if v_uid is null then
    raise exception 'Sessão expirada.' using errcode = '42501';
  end if;
  if v_lj is null or public.meu_papel() is null or public.meu_papel() not in ('dono', 'funcionario') then
    return jsonb_build_object('ok', false, 'erro', 'permissao');
  end if;
  if char_length(v_nome) < 2 or char_length(v_nome) > 120 then
    return jsonb_build_object('ok', false, 'erro', 'nome');
  end if;
  if char_length(v_telefone) not in (10, 11) then
    return jsonb_build_object('ok', false, 'erro', 'telefone');
  end if;
  if v_placa !~ '^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$' then
    return jsonb_build_object('ok', false, 'erro', 'placa');
  end if;
  if char_length(v_modelo) < 1 or char_length(v_modelo) > 80 then
    return jsonb_build_object('ok', false, 'erro', 'modelo');
  end if;
  if v_cor is not null and char_length(v_cor) > 40 then
    return jsonb_build_object('ok', false, 'erro', 'cor');
  end if;
  if v_obs is not null and char_length(v_obs) > 1000 then
    return jsonb_build_object('ok', false, 'erro', 'observacoes');
  end if;
  if p_inicio is null then
    return jsonb_build_object('ok', false, 'erro', 'inicio');
  end if;

  select * into v_servico
  from public.servicos
  where id = p_servico_id and lava_jato_id = v_lj and ativo;
  if not found then
    return jsonb_build_object('ok', false, 'erro', 'servico');
  end if;

  if p_funcionario_id is not null and not exists (
    select 1 from public.funcionarios f
    where f.id = p_funcionario_id and f.lava_jato_id = v_lj and f.ativo
  ) then
    return jsonb_build_object('ok', false, 'erro', 'funcionario');
  end if;

  select id, cliente_id into v_veiculo_id, v_veiculo_cliente
  from public.veiculos
  where lava_jato_id = v_lj and placa = v_placa;

  if found then
    v_cliente_id := v_veiculo_cliente;
  else
    select id into v_cliente_id
    from public.clientes
    where lava_jato_id = v_lj
      and regexp_replace(coalesce(telefone, ''), '\D', '', 'g') = v_telefone
    order by criado_em
    limit 1;

    if v_cliente_id is null then
      insert into public.clientes (lava_jato_id, nome, telefone, email)
      values (v_lj, v_nome, v_telefone, null)
      returning id into v_cliente_id;
    end if;

    insert into public.veiculos (lava_jato_id, cliente_id, placa, modelo, cor)
    values (v_lj, v_cliente_id, v_placa, v_modelo, v_cor)
    returning id into v_veiculo_id;
  end if;

  insert into public.agendamentos (
    lava_jato_id, cliente_id, veiculo_id, servico_id, funcionario_id, inicio,
    preco_centavos, duracao_minutos, observacoes
  )
  values (
    v_lj, v_cliente_id, v_veiculo_id, v_servico.id, p_funcionario_id, p_inicio,
    v_servico.preco_centavos, v_servico.duracao_minutos, v_obs
  )
  returning id, token_acompanhamento into v_agendamento_id, v_token;

  return jsonb_build_object(
    'ok', true,
    'agendamento_id', v_agendamento_id,
    'cliente_id', v_cliente_id,
    'veiculo_id', v_veiculo_id,
    'inicio', p_inicio,
    'token', v_token
  );
end;
$$;

revoke execute on function public.agendar_rapido(uuid, timestamptz, text, text, text, text, text, uuid, text)
  from public, anon;
grant execute on function public.agendar_rapido(uuid, timestamptz, text, text, text, text, text, uuid, text)
  to authenticated;
