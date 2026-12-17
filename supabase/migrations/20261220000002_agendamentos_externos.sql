-- =============================================================================
-- Washô — Agendamentos externos (portal público)
-- O portal cria uma solicitação pendente (sem entrar na agenda nem criar cliente
-- antes da aprovação); a equipe analisa em Agenda → Agendamentos externos,
-- aceita (vira agendamento real, revalidando a capacidade/box) ou recusa.
-- =============================================================================

create table public.solicitacoes_agendamento (
  id uuid primary key default gen_random_uuid(),
  lava_jato_id uuid not null references public.lava_jatos (id) on delete cascade,
  servico_id uuid not null,
  inicio timestamptz not null,
  nome text not null check (char_length(trim(nome)) between 2 and 120),
  telefone text not null check (telefone ~ '^[0-9]{10,11}$'),
  placa text not null check (placa ~ '^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$'),
  modelo text not null check (char_length(trim(modelo)) between 1 and 80),
  preco_centavos integer not null check (preco_centavos >= 0 and preco_centavos <= 100000000),
  duracao_minutos integer not null check (duracao_minutos between 5 and 1440),
  status text not null default 'pendente' check (status in ('pendente', 'aceita', 'recusada')),
  agendamento_id uuid references public.agendamentos (id) on delete set null,
  decidido_por uuid references auth.users (id) on delete set null,
  decidido_em timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (id, lava_jato_id),
  constraint solicitacoes_servico_fk
    foreign key (servico_id, lava_jato_id)
    references public.servicos (id, lava_jato_id) on delete restrict
);

create index solicitacoes_agendamento_lava_jato_status_idx
  on public.solicitacoes_agendamento (lava_jato_id, status, inicio);
create index solicitacoes_agendamento_agendamento_idx
  on public.solicitacoes_agendamento (agendamento_id);

create trigger tocar before update on public.solicitacoes_agendamento
  for each row execute function public.tocar_atualizado_em();

alter table public.solicitacoes_agendamento enable row level security;

create policy "equipe lê solicitações externas" on public.solicitacoes_agendamento
  for select to authenticated
  using (lava_jato_id = (select public.meu_lava_jato_id()));

revoke all on public.solicitacoes_agendamento from anon, authenticated;
grant select on public.solicitacoes_agendamento to authenticated;

-- O portal passa a considerar também as solicitações pendentes ao calcular horários livres.
create or replace function public.portal_horarios_disponiveis(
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
  v_pendentes int;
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

      select count(*) into v_pendentes
      from public.solicitacoes_agendamento s
      where s.lava_jato_id = v_lava_jato.id
        and s.status = 'pendente'
        and s.inicio < v_fim_tz
        and s.inicio + make_interval(mins => s.duracao_minutos) > v_inicio_tz;

      if v_usados + v_pendentes < v_capacidade then
        v_horarios := v_horarios || to_jsonb(to_char(v_slot, 'HH24:MI'));
      end if;
    end if;

    v_slot := v_slot + make_interval(mins => v_intervalo);
  end loop;

  return jsonb_build_object('disponivel', true, 'horarios', v_horarios);
end;
$$;

-- Portal cria uma solicitação pendente (a equipe decide depois no painel).
create or replace function public.portal_agendar(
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
  v_pendentes int;
  v_solicitacao_id uuid;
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

  -- Lock por dia do lava-jato: serializa pedidos concorrentes do portal e a aceitação.
  perform pg_advisory_xact_lock(
    hashtextextended('washo:portal:' || v_lava_jato.id::text || ':' || p_data::text, 0)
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

  select count(*) into v_pendentes
  from public.solicitacoes_agendamento s
  where s.lava_jato_id = v_lava_jato.id
    and s.status = 'pendente'
    and s.inicio < v_fim_tz
    and s.inicio + make_interval(mins => s.duracao_minutos) > v_inicio_tz;

  if v_usados + v_pendentes >= v_capacidade then
    return jsonb_build_object('ok', false, 'erro', 'lotado');
  end if;

  insert into public.solicitacoes_agendamento (
    lava_jato_id, servico_id, inicio, nome, telefone, placa, modelo,
    preco_centavos, duracao_minutos
  )
  values (
    v_lava_jato.id, v_servico.id, v_inicio_tz, v_nome, v_telefone, v_placa, v_modelo,
    v_servico.preco_centavos, v_servico.duracao_minutos
  )
  returning id into v_solicitacao_id;

  return jsonb_build_object(
    'ok', true,
    'solicitacao_id', v_solicitacao_id,
    'inicio', v_inicio_tz
  );
end;
$$;

create function public.aceitar_solicitacao_externa(p_solicitacao_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_lj uuid := public.meu_lava_jato_id();
  v_sol public.solicitacoes_agendamento;
  v_servico public.servicos;
  v_capacidade int;
  v_usados int;
  v_cliente_id uuid;
  v_veiculo_id uuid;
  v_agendamento_id uuid;
  v_token text;
  v_dia_local text;
begin
  if v_uid is null then
    raise exception 'Sessão expirada.' using errcode = '42501';
  end if;
  if v_lj is null or public.meu_papel() is null or public.meu_papel() not in ('dono', 'funcionario') then
    return jsonb_build_object('ok', false, 'erro', 'permissao');
  end if;

  select * into v_sol
  from public.solicitacoes_agendamento
  where id = p_solicitacao_id and lava_jato_id = v_lj
  for update;
  if not found then
    return jsonb_build_object('ok', false, 'erro', 'nao_encontrada');
  end if;
  if v_sol.status <> 'pendente' then
    return jsonb_build_object('ok', false, 'erro', 'ja_decidida');
  end if;

  select * into v_servico
  from public.servicos
  where id = v_sol.servico_id and lava_jato_id = v_lj;
  if not found then
    return jsonb_build_object('ok', false, 'erro', 'servico');
  end if;

  v_dia_local := to_char(v_sol.inicio at time zone 'America/Sao_Paulo', 'YYYY-MM-DD');
  perform pg_advisory_xact_lock(
    hashtextextended('washo:portal:' || v_lj::text || ':' || v_dia_local, 0)
  );

  select count(*) into v_capacidade
  from public.boxes
  where lava_jato_id = v_lj and ativo;
  v_capacidade := greatest(1, v_capacidade);

  select count(*) into v_usados
  from public.agendamentos a
  where a.lava_jato_id = v_lj
    and a.status <> 'cancelado'
    and a.inicio < v_sol.inicio + make_interval(mins => v_sol.duracao_minutos)
    and a.inicio + make_interval(mins => a.duracao_minutos) > v_sol.inicio;
  if v_usados >= v_capacidade then
    return jsonb_build_object('ok', false, 'erro', 'lotado');
  end if;

  select v.id, v.cliente_id into v_veiculo_id, v_cliente_id
  from public.veiculos v
  where v.lava_jato_id = v_lj and v.placa = v_sol.placa;

  if not found then
    v_veiculo_id := null;
    select id into v_cliente_id
    from public.clientes
    where lava_jato_id = v_lj
      and regexp_replace(coalesce(telefone, ''), '\D', '', 'g') = v_sol.telefone
    order by criado_em
    limit 1;

    if v_cliente_id is null then
      insert into public.clientes (lava_jato_id, nome, telefone)
      values (v_lj, v_sol.nome, v_sol.telefone)
      returning id into v_cliente_id;
    end if;

    insert into public.veiculos (lava_jato_id, cliente_id, placa, modelo)
    values (v_lj, v_cliente_id, v_sol.placa, v_sol.modelo)
    returning id into v_veiculo_id;
  end if;

  insert into public.agendamentos (
    lava_jato_id, cliente_id, veiculo_id, servico_id, inicio,
    preco_centavos, duracao_minutos, status, observacoes
  )
  values (
    v_lj, v_cliente_id, v_veiculo_id, v_sol.servico_id, v_sol.inicio,
    v_sol.preco_centavos, v_sol.duracao_minutos, 'aguardando',
    'Agendamento externo (portal público)'
  )
  returning id, token_acompanhamento into v_agendamento_id, v_token;

  update public.solicitacoes_agendamento
  set status = 'aceita', agendamento_id = v_agendamento_id,
      decidido_por = v_uid, decidido_em = now()
  where id = v_sol.id and lava_jato_id = v_lj;

  return jsonb_build_object(
    'ok', true,
    'agendamento_id', v_agendamento_id,
    'inicio', v_sol.inicio,
    'token', v_token,
    'cliente_nome', v_sol.nome,
    'cliente_telefone', v_sol.telefone,
    'veiculo_placa', v_sol.placa,
    'veiculo_modelo', v_sol.modelo,
    'servico_nome', v_servico.nome
  );
end;
$$;

create function public.recusar_solicitacao_externa(p_solicitacao_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_lj uuid := public.meu_lava_jato_id();
  v_sol public.solicitacoes_agendamento;
begin
  if v_uid is null then
    raise exception 'Sessão expirada.' using errcode = '42501';
  end if;
  if v_lj is null or public.meu_papel() is null or public.meu_papel() not in ('dono', 'funcionario') then
    return jsonb_build_object('ok', false, 'erro', 'permissao');
  end if;

  select * into v_sol
  from public.solicitacoes_agendamento
  where id = p_solicitacao_id and lava_jato_id = v_lj
  for update;
  if not found then
    return jsonb_build_object('ok', false, 'erro', 'nao_encontrada');
  end if;
  if v_sol.status <> 'pendente' then
    return jsonb_build_object('ok', false, 'erro', 'ja_decidida');
  end if;

  update public.solicitacoes_agendamento
  set status = 'recusada', decidido_por = v_uid, decidido_em = now()
  where id = v_sol.id and lava_jato_id = v_lj;

  return jsonb_build_object('ok', true);
end;
$$;

revoke execute on function public.portal_horarios_disponiveis(text, uuid, date) from public;
revoke execute on function public.portal_agendar(text, uuid, date, text, text, text, text, text) from public;
grant execute on function public.portal_horarios_disponiveis(text, uuid, date) to anon, authenticated;
grant execute on function public.portal_agendar(text, uuid, date, text, text, text, text, text)
  to anon, authenticated;

revoke execute on function public.aceitar_solicitacao_externa(uuid) from public, anon;
grant execute on function public.aceitar_solicitacao_externa(uuid) to authenticated;
revoke execute on function public.recusar_solicitacao_externa(uuid) from public, anon;
grant execute on function public.recusar_solicitacao_externa(uuid) to authenticated;
