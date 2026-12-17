-- =============================================================================
-- Washô — Check-in de entrada: checklist, avarias e fotos no Storage privado
-- O check-in conclui a recepção do veículo e o coloca em "Em lavagem".
-- Escrita apenas pela RPC confirmar_checkin; fotos no bucket privado checkin-fotos.
-- =============================================================================

alter table public.agendamentos
  add constraint agendamentos_id_lava_jato_unico unique (id, lava_jato_id);

create table public.checkins (
  id uuid primary key default gen_random_uuid(),
  lava_jato_id uuid not null references public.lava_jatos (id) on delete cascade,
  agendamento_id uuid not null,
  criado_por uuid references auth.users (id) on delete set null,
  criado_em timestamptz not null default now(),
  unique (agendamento_id, lava_jato_id),
  unique (id, lava_jato_id),
  foreign key (agendamento_id, lava_jato_id)
    references public.agendamentos (id, lava_jato_id) on delete cascade
);

create table public.checkin_itens (
  id uuid primary key default gen_random_uuid(),
  lava_jato_id uuid not null references public.lava_jatos (id) on delete cascade,
  checkin_id uuid not null,
  tipo text not null check (tipo in ('pintura', 'vidros', 'rodas', 'objetos')),
  estado text not null check (estado in ('ok', 'avaria', 'na')),
  observacao text check (observacao is null or char_length(observacao) <= 500),
  criado_em timestamptz not null default now(),
  unique (checkin_id, tipo),
  foreign key (checkin_id, lava_jato_id)
    references public.checkins (id, lava_jato_id) on delete cascade
);

create table public.checkin_fotos (
  id uuid primary key default gen_random_uuid(),
  lava_jato_id uuid not null references public.lava_jatos (id) on delete cascade,
  checkin_id uuid not null,
  item_tipo text check (item_tipo is null or item_tipo in ('pintura', 'vidros', 'rodas', 'objetos')),
  caminho text not null unique check (char_length(caminho) <= 300),
  criado_em timestamptz not null default now(),
  foreign key (checkin_id, lava_jato_id)
    references public.checkins (id, lava_jato_id) on delete cascade
);

create index checkins_lava_jato_idx on public.checkins (lava_jato_id, criado_em);
create index checkin_fotos_checkin_idx on public.checkin_fotos (checkin_id, lava_jato_id);

alter table public.checkins enable row level security;
alter table public.checkin_itens enable row level security;
alter table public.checkin_fotos enable row level security;

create policy "equipe lê checkins" on public.checkins
  for select to authenticated
  using (lava_jato_id = (select public.meu_lava_jato_id()));
create policy "equipe lê itens do checkin" on public.checkin_itens
  for select to authenticated
  using (lava_jato_id = (select public.meu_lava_jato_id()));
create policy "equipe lê fotos do checkin" on public.checkin_fotos
  for select to authenticated
  using (lava_jato_id = (select public.meu_lava_jato_id()));

revoke all on public.checkins, public.checkin_itens, public.checkin_fotos from anon, authenticated;
grant select on public.checkins, public.checkin_itens, public.checkin_fotos to authenticated;

-- Bucket privado de fotos de entrada (caminho começa com o lava_jato_id).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'checkin-fotos',
  'checkin-fotos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "equipe envia fotos de checkin do seu lava-jato"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'checkin-fotos'
    and (storage.foldername(name))[1] = (select public.meu_lava_jato_id())::text
  );

create policy "equipe lê fotos de checkin do seu lava-jato"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'checkin-fotos'
    and (storage.foldername(name))[1] = (select public.meu_lava_jato_id())::text
  );

create policy "dono exclui fotos de checkin do seu lava-jato"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'checkin-fotos'
    and (storage.foldername(name))[1] = (select public.meu_lava_jato_id())::text
    and (select public.meu_papel()) = 'dono'
  );

create function public.confirmar_checkin(
  p_agendamento_id uuid,
  p_itens jsonb,
  p_fotos jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_lava_jato_id uuid := public.meu_lava_jato_id();
  v_agendamento public.agendamentos;
  v_checkin_id uuid;
  v_item jsonb;
  v_foto jsonb;
  v_tipo text;
  v_estado text;
  v_observacao text;
  v_caminho text;
  v_item_tipo text;
  v_padrao text;
  v_qtd int;
  v_distintos int;
begin
  if v_uid is null then
    raise exception 'Sessão expirada.' using errcode = '42501';
  end if;
  if public.meu_papel() is null or public.meu_papel() not in ('dono', 'funcionario') then
    raise exception 'Você não tem permissão para este check-in.' using errcode = '42501';
  end if;
  if v_lava_jato_id is null then
    raise exception 'Lava-jato não encontrado.' using errcode = '42501';
  end if;

  select * into v_agendamento
  from public.agendamentos
  where id = p_agendamento_id and lava_jato_id = v_lava_jato_id
  for update;

  if not found then
    raise exception 'Agendamento não encontrado.' using errcode = 'P0002';
  end if;
  if v_agendamento.status <> 'aguardando' then
    raise exception 'Este veículo não está aguardando check-in.' using errcode = '55000';
  end if;

  if jsonb_typeof(p_itens) is distinct from 'array' or jsonb_array_length(p_itens) <> 4 then
    raise exception 'Responda os quatro itens do checklist.' using errcode = '22023';
  end if;
  if jsonb_typeof(p_fotos) is distinct from 'array'
     or jsonb_array_length(p_fotos) < 1
     or jsonb_array_length(p_fotos) > 6 then
    raise exception 'Adicione de 1 a 6 fotos de entrada.' using errcode = '22023';
  end if;

  select count(distinct value ->> 'tipo'), count(*)
    into v_distintos, v_qtd
  from jsonb_array_elements(p_itens);

  if v_distintos <> 4 or v_qtd <> 4 then
    raise exception 'Cada item do checklist deve ser respondido uma única vez.' using errcode = '22023';
  end if;

  for v_item in select value from jsonb_array_elements(p_itens) loop
    v_tipo := v_item ->> 'tipo';
    v_estado := v_item ->> 'estado';
    v_observacao := nullif(trim(coalesce(v_item ->> 'observacao', '')), '');
    if v_tipo is null or v_tipo not in ('pintura', 'vidros', 'rodas', 'objetos') then
      raise exception 'Item de checklist inválido.' using errcode = '22023';
    end if;
    if v_estado is null or v_estado not in ('ok', 'avaria', 'na') then
      raise exception 'Resposta de checklist inválida.' using errcode = '22023';
    end if;
    if v_observacao is not null and char_length(v_observacao) > 500 then
      raise exception 'Observação da avaria muito longa.' using errcode = '22023';
    end if;
  end loop;

  select count(distinct value ->> 'caminho'), count(*)
    into v_distintos, v_qtd
  from jsonb_array_elements(p_fotos);

  if v_distintos <> v_qtd then
    raise exception 'Fotos repetidas no check-in.' using errcode = '22023';
  end if;

  v_padrao := '^' || v_lava_jato_id::text || '/' || p_agendamento_id::text
    || '/[0-9a-fA-F-]{36}\.(jpg|jpeg|png|webp)$';

  for v_foto in select value from jsonb_array_elements(p_fotos) loop
    v_caminho := v_foto ->> 'caminho';
    v_item_tipo := nullif(v_foto ->> 'item_tipo', '');
    if v_caminho is null or v_caminho !~ v_padrao then
      raise exception 'Caminho de foto inválido.' using errcode = '22023';
    end if;
    if v_item_tipo is not null and v_item_tipo not in ('pintura', 'vidros', 'rodas', 'objetos') then
      raise exception 'Item da foto inválido.' using errcode = '22023';
    end if;
  end loop;

  insert into public.checkins (lava_jato_id, agendamento_id, criado_por)
  values (v_lava_jato_id, p_agendamento_id, v_uid)
  returning id into v_checkin_id;

  for v_item in select value from jsonb_array_elements(p_itens) loop
    v_tipo := v_item ->> 'tipo';
    v_estado := v_item ->> 'estado';
    v_observacao := nullif(trim(coalesce(v_item ->> 'observacao', '')), '');
    insert into public.checkin_itens (lava_jato_id, checkin_id, tipo, estado, observacao)
    values (v_lava_jato_id, v_checkin_id, v_tipo, v_estado, v_observacao);
  end loop;

  for v_foto in select value from jsonb_array_elements(p_fotos) loop
    v_caminho := v_foto ->> 'caminho';
    v_item_tipo := nullif(v_foto ->> 'item_tipo', '');
    insert into public.checkin_fotos (lava_jato_id, checkin_id, item_tipo, caminho)
    values (v_lava_jato_id, v_checkin_id, v_item_tipo, v_caminho);
  end loop;

  update public.agendamentos set status = 'em_lavagem' where id = p_agendamento_id;

  return jsonb_build_object('checkin_id', v_checkin_id, 'status', 'em_lavagem');
end;
$$;

revoke execute on function public.confirmar_checkin(uuid, jsonb, jsonb) from public, anon;
grant execute on function public.confirmar_checkin(uuid, jsonb, jsonb) to authenticated;
