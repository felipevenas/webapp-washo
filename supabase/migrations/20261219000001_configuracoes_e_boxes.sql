-- =============================================================================
-- Washô — Configurações, boxes e expediente
-- Base para Operação, Check-in, Visão geral (boxes) e Portal de agendamento.
-- Tudo isolado por lava_jato_id; escrita de configuração só pelo dono.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Lava-jato: slug público e intervalo da agenda
-- ---------------------------------------------------------------------------
alter table public.lava_jatos
  add column slug text,
  add column intervalo_agenda_minutos smallint not null default 30
    check (intervalo_agenda_minutos between 15 and 240);

update public.lava_jatos
set slug = 'lava-jato-' || left(replace(id::text, '-', ''), 10)
where slug is null;

alter table public.lava_jatos
  alter column slug set not null,
  add constraint lava_jatos_slug_formato
    check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' and char_length(slug) between 3 and 80),
  add constraint lava_jatos_slug_unico unique (slug);

-- Dono edita apenas as colunas de cadastro (nunca dono_id/id/carimbos).
grant update (slug, intervalo_agenda_minutos) on public.lava_jatos to authenticated;

-- ---------------------------------------------------------------------------
-- Expediente semanal (0 = domingo ... 6 = sábado)
-- ---------------------------------------------------------------------------
create table public.expedientes (
  id uuid primary key default gen_random_uuid(),
  lava_jato_id uuid not null references public.lava_jatos (id) on delete cascade,
  dia_semana smallint not null check (dia_semana between 0 and 6),
  aberto time not null default '08:00',
  fechado time not null default '18:00',
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (lava_jato_id, dia_semana),
  unique (id, lava_jato_id),
  check (fechado > aberto)
);

-- ---------------------------------------------------------------------------
-- Boxes do pátio
-- ---------------------------------------------------------------------------
create table public.boxes (
  id uuid primary key default gen_random_uuid(),
  lava_jato_id uuid not null references public.lava_jatos (id) on delete cascade,
  nome text not null check (char_length(trim(nome)) between 1 and 40),
  ordem smallint not null default 0 check (ordem between 0 and 999),
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (lava_jato_id, nome),
  unique (id, lava_jato_id)
);

create index boxes_lava_jato_ordem_idx on public.boxes (lava_jato_id, ordem);

create trigger tocar before update on public.expedientes
  for each row execute function public.tocar_atualizado_em();
create trigger tocar before update on public.boxes
  for each row execute function public.tocar_atualizado_em();

-- ---------------------------------------------------------------------------
-- RLS e grants
-- ---------------------------------------------------------------------------
alter table public.expedientes enable row level security;
alter table public.boxes enable row level security;

create policy "equipe lê expedientes" on public.expedientes
  for select to authenticated
  using (lava_jato_id = (select public.meu_lava_jato_id()));
create policy "dono cria expedientes" on public.expedientes
  for insert to authenticated
  with check (
    lava_jato_id = (select public.meu_lava_jato_id())
    and (select public.meu_papel()) = 'dono'
  );
create policy "dono edita expedientes" on public.expedientes
  for update to authenticated
  using (
    lava_jato_id = (select public.meu_lava_jato_id())
    and (select public.meu_papel()) = 'dono'
  )
  with check (
    lava_jato_id = (select public.meu_lava_jato_id())
    and (select public.meu_papel()) = 'dono'
  );
create policy "dono exclui expedientes" on public.expedientes
  for delete to authenticated
  using (
    lava_jato_id = (select public.meu_lava_jato_id())
    and (select public.meu_papel()) = 'dono'
  );

create policy "equipe lê boxes" on public.boxes
  for select to authenticated
  using (lava_jato_id = (select public.meu_lava_jato_id()));
create policy "dono cria boxes" on public.boxes
  for insert to authenticated
  with check (
    lava_jato_id = (select public.meu_lava_jato_id())
    and (select public.meu_papel()) = 'dono'
  );
create policy "dono edita boxes" on public.boxes
  for update to authenticated
  using (
    lava_jato_id = (select public.meu_lava_jato_id())
    and (select public.meu_papel()) = 'dono'
  )
  with check (
    lava_jato_id = (select public.meu_lava_jato_id())
    and (select public.meu_papel()) = 'dono'
  );
create policy "dono exclui boxes" on public.boxes
  for delete to authenticated
  using (
    lava_jato_id = (select public.meu_lava_jato_id())
    and (select public.meu_papel()) = 'dono'
  );

revoke all on public.expedientes, public.boxes from anon, authenticated;

grant select on public.expedientes, public.boxes to authenticated;
grant insert (lava_jato_id, dia_semana, aberto, fechado, ativo) on public.expedientes to authenticated;
grant update (aberto, fechado, ativo) on public.expedientes to authenticated;
grant delete on public.expedientes to authenticated;
grant insert (lava_jato_id, nome, ordem, ativo) on public.boxes to authenticated;
grant update (nome, ordem, ativo) on public.boxes to authenticated;
grant delete on public.boxes to authenticated;

-- ---------------------------------------------------------------------------
-- Defaults para lava-jatos existentes
-- ---------------------------------------------------------------------------
insert into public.boxes (lava_jato_id, nome, ordem)
select l.id, 'Box ' || n::text, n::smallint
from public.lava_jatos l
cross join generate_series(1, 4) as n
on conflict (lava_jato_id, nome) do nothing;

insert into public.expedientes (lava_jato_id, dia_semana, aberto, fechado, ativo)
select l.id, d::smallint, time '08:00', time '18:00', (d between 1 and 6)
from public.lava_jatos l
cross join generate_series(0, 6) as d
on conflict (lava_jato_id, dia_semana) do nothing;

-- ---------------------------------------------------------------------------
-- Onboarding: cria slug, 4 boxes e expediente padrão
-- ---------------------------------------------------------------------------
create or replace function public.criar_lava_jato(
  p_nome text,
  p_telefone text default null,
  p_cidade text default null
)
returns public.lava_jatos
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_lava_jato public.lava_jatos;
  v_id uuid := gen_random_uuid();
  v_base text;
begin
  if auth.uid() is null then
    raise exception 'Sessão expirada.' using errcode = '42501';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('washo:conta:' || auth.uid()::text, 0));

  if exists (select 1 from public.funcionarios where usuario_id = auth.uid()) then
    raise exception 'Esta conta já faz parte da equipe de um lava-jato.' using errcode = '55000';
  end if;

  v_base := trim(both '-' from regexp_replace(
    translate(
      lower(coalesce(p_nome, '')),
      'áàâãäéèêëíìîïóòôõöúùûüçñ',
      'aaaaaeeeeiiiiooooouuuucn'
    ),
    '[^a-z0-9]+', '-', 'g'
  ));
  if char_length(v_base) < 2 then
    v_base := 'lava-jato';
  end if;
  v_base := left(v_base, 48);

  insert into public.lava_jatos (id, dono_id, nome, telefone, cidade, slug)
  values (
    v_id,
    auth.uid(),
    trim(p_nome),
    nullif(trim(p_telefone), ''),
    nullif(trim(p_cidade), ''),
    v_base || '-' || left(replace(v_id::text, '-', ''), 8)
  )
  returning * into v_lava_jato;

  insert into public.boxes (lava_jato_id, nome, ordem)
  select v_id, 'Box ' || n::text, n::smallint from generate_series(1, 4) as n;

  insert into public.expedientes (lava_jato_id, dia_semana, aberto, fechado, ativo)
  select v_id, d::smallint, time '08:00', time '18:00', (d between 1 and 6)
  from generate_series(0, 6) as d;

  return v_lava_jato;
end;
$$;

revoke execute on function public.criar_lava_jato(text, text, text) from public, anon;
grant execute on function public.criar_lava_jato(text, text, text) to authenticated;
