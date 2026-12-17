-- =============================================================================
-- Washô — Portal público de agendamento (/agendar/:slug)
-- RPCs públicas mínimas: dados do lava-jato/serviços, horários livres e criação
-- do agendamento. Nenhuma delas devolve dados pessoais de clientes existentes.
-- =============================================================================

create function public.portal_lava_jato(p_slug text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_lava_jato public.lava_jatos;
  v_servicos jsonb;
begin
  if p_slug is null or p_slug !~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' or char_length(p_slug) > 80 then
    return jsonb_build_object('disponivel', false);
  end if;

  select * into v_lava_jato from public.lava_jatos where slug = p_slug;
  if not found then
    return jsonb_build_object('disponivel', false);
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', s.id,
    'nome', s.nome,
    'categoria', s.categoria,
    'preco_centavos', s.preco_centavos,
    'duracao_minutos', s.duracao_minutos
  ) order by s.nome), '[]'::jsonb)
  into v_servicos
  from public.servicos s
  where s.lava_jato_id = v_lava_jato.id and s.ativo;

  return jsonb_build_object(
    'disponivel', true,
    'nome', v_lava_jato.nome,
    'slug', v_lava_jato.slug,
    'servicos', v_servicos
  );
end;
$$;

create function public.portal_horarios_disponiveis(
  p_slug text,
  p_servico_id uuid,
  p_data date
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_lava_jato public.lava_jatos;
  v_servico public.servicos;
  v_expediente public.expedientes;
  v_capacidade int;
  v_intervalo int;
  v_slot timestamp;
  v_fim timestamp;
  v_inicio_tz timestamptz;
  v_fim_tz timestamptz;
  v_usados int;
  v_horarios jsonb := '[]'::jsonb;
begin
  if p_slug is null or p_data is null or p_servico_id is null then
    return jsonb_build_object('disponivel', false);
  end if;
  select * into v_lava_jato from public.lava_jatos where slug = p_slug;
  if not found then
    return jsonb_build_object('disponivel', false);
  end if;
  select * into v_servico
  from public.servicos
  where id = p_servico_id and lava_jato_id = v_lava_jato.id and ativo;
  if not found then
    return jsonb_build_object('disponivel', false);
  end if;

  select * into v_expediente
  from public.expedientes
  where lava_jato_id = v_lava_jato.id
    and dia_semana = extract(dow from p_data)::smallint
    and ativo;
  if not found then
    return jsonb_build_object('disponivel', true, 'horarios', v_horarios);
  end if;

  select count(*) into v_capacidade
  from public.boxes
  where lava_jato_id = v_lava_jato.id and ativo;
  v_capacidade := greatest(1, v_capacidade);
  v_intervalo := greatest(coalesce(v_lava_jato.intervalo_agenda_minutos, 30), 15);

  v_slot := p_data + v_expediente.aberto;
  loop
    v_fim := v_slot + make_interval(mins => v_servico.duracao_minutos);
    exit when v_fim > p_data + v_expediente.fechado;

    v_inicio_tz := v_slot at time zone 'America/Sao_Paulo';
    v_fim_tz := v_fim at time zone 'America/Sao_Paulo';
    if v_inicio_tz > now() then
      select count(*) into v_usados
      from public.agendamentos a
      where a.lava_jato_id = v_lava_jato.id
        and a.status <> 'cancelado'
        and a.inicio < v_fim_tz
        and a.inicio + make_interval(mins => a.duracao_minutos) > v_inicio_tz;

      if v_usados < v_capacidade then
        v_horarios := v_horarios || to_jsonb(to_char(v_slot, 'HH24:MI'));
      end if;
    end if;

    v_slot := v_slot + make_interval(mins => v_intervalo);
  end loop;

  return jsonb_build_object('disponivel', true, 'horarios', v_horarios);
end;
$$;

create function public.portal_agendar(
  p_slug text,
  p_servico_id uuid,
  p_data date,
  p_hora text,
  p_nome text,
  p_telefone text,
  p_placa text,
  p_modelo text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_lava_jato public.lava_jatos;
  v_servico public.servicos;
  v_expediente public.expedientes;
  v_capacidade int;
  v_nome text := trim(coalesce(p_nome, ''));
  v_telefone text := regexp_replace(coalesce(p_telefone, ''), '\D', '', 'g');
  v_placa text := upper(regexp_replace(coalesce(p_placa, ''), '[^A-Za-z0-9]', '', 'g'));
  v_modelo text := trim(coalesce(p_modelo, ''));
  v_inicio timestamp;
  v_fim timestamp;
  v_inicio_tz timestamptz;
  v_fim_tz timestamptz;
  v_hora time;
  v_usados int;
  v_cliente_id uuid;
  v_veiculo_id uuid;
  v_token text;
  v_agendamento_id uuid;
begin
  if p_slug is null then
    return jsonb_build_object('ok', false, 'erro', 'lava_jato');
  end if;
  select * into v_lava_jato from public.lava_jatos where slug = p_slug;
  if not found then
    return jsonb_build_object('ok', false, 'erro', 'lava_jato');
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
  if p_data is null or p_hora is null or p_hora !~ '^([01]\d|2[0-3]):[0-5]\d$' then
    return jsonb_build_object('ok', false, 'erro', 'horario');
  end if;
  v_hora := p_hora::time;

  select * into v_servico
  from public.servicos
  where id = p_servico_id and lava_jato_id = v_lava_jato.id and ativo;
  if not found then
    return jsonb_build_object('ok', false, 'erro', 'servico');
  end if;

  select * into v_expediente
  from public.expedientes
  where lava_jato_id = v_lava_jato.id
    and dia_semana = extract(dow from p_data)::smallint
    and ativo;
  if not found then
    return jsonb_build_object('ok', false, 'erro', 'horario');
  end if;

  v_inicio := p_data + v_hora;
  v_fim := v_inicio + make_interval(mins => v_servico.duracao_minutos);
  if v_inicio < p_data + v_expediente.aberto or v_fim > p_data + v_expediente.fechado then
    return jsonb_build_object('ok', false, 'erro', 'horario');
  end if;
  v_inicio_tz := v_inicio at time zone 'America/Sao_Paulo';
  v_fim_tz := v_fim at time zone 'America/Sao_Paulo';
  if v_inicio_tz <= now() then
    return jsonb_build_object('ok', false, 'erro', 'horario');
  end if;

  perform pg_advisory_xact_lock(
    hashtextextended(
      'washo:portal:' || v_lava_jato.id::text || ':' || p_data::text || ':' || p_hora,
      0
    )
  );

  select count(*) into v_capacidade
  from public.boxes
  where lava_jato_id = v_lava_jato.id and ativo;
  v_capacidade := greatest(1, v_capacidade);

  select count(*) into v_usados
  from public.agendamentos a
  where a.lava_jato_id = v_lava_jato.id
    and a.status <> 'cancelado'
    and a.inicio < v_fim_tz
    and a.inicio + make_interval(mins => a.duracao_minutos) > v_inicio_tz;
  if v_usados >= v_capacidade then
    return jsonb_build_object('ok', false, 'erro', 'lotado');
  end if;

  select id into v_veiculo_id
  from public.veiculos
  where lava_jato_id = v_lava_jato.id and placa = v_placa;

  if v_veiculo_id is not null then
    select cliente_id into v_cliente_id from public.veiculos where id = v_veiculo_id;
  else
    select id into v_cliente_id
    from public.clientes
    where lava_jato_id = v_lava_jato.id
      and regexp_replace(coalesce(telefone, ''), '\D', '', 'g') = v_telefone
    limit 1;

    if v_cliente_id is null then
      insert into public.clientes (lava_jato_id, nome, telefone)
      values (v_lava_jato.id, v_nome, v_telefone)
      returning id into v_cliente_id;
    end if;

    insert into public.veiculos (lava_jato_id, cliente_id, placa, modelo)
    values (v_lava_jato.id, v_cliente_id, v_placa, v_modelo)
    returning id into v_veiculo_id;
  end if;

  insert into public.agendamentos (
    lava_jato_id, cliente_id, veiculo_id, servico_id, inicio,
    preco_centavos, duracao_minutos, status
  )
  values (
    v_lava_jato.id, v_cliente_id, v_veiculo_id, v_servico.id, v_inicio_tz,
    v_servico.preco_centavos, v_servico.duracao_minutos, 'aguardando'
  )
  returning id, token_acompanhamento into v_agendamento_id, v_token;

  return jsonb_build_object(
    'ok', true,
    'token', v_token,
    'inicio', v_inicio_tz
  );
end;
$$;

revoke execute on function public.portal_lava_jato(text) from public;
revoke execute on function public.portal_horarios_disponiveis(text, uuid, date) from public;
revoke execute on function public.portal_agendar(text, uuid, date, text, text, text, text, text) from public;
grant execute on function public.portal_lava_jato(text) to anon, authenticated;
grant execute on function public.portal_horarios_disponiveis(text, uuid, date) to anon, authenticated;
grant execute on function public.portal_agendar(text, uuid, date, text, text, text, text, text) to anon, authenticated;
