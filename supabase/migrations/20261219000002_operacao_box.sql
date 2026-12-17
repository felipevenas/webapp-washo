-- =============================================================================
-- Washô — Operação: box do atendimento
-- O agendamento pode ocupar um box do lava-jato; dois atendimentos ativos não
-- podem ocupar o mesmo box. Box desativado não recebe novos atendimentos.
-- =============================================================================

alter table public.agendamentos
  add column box_id uuid;

alter table public.agendamentos
  add constraint agendamentos_box_fk
  foreign key (box_id, lava_jato_id)
  references public.boxes (id, lava_jato_id)
  on delete restrict;

create index agendamentos_box_idx on public.agendamentos (lava_jato_id, box_id);

create unique index agendamentos_box_ativo_unico
  on public.agendamentos (lava_jato_id, box_id)
  where box_id is not null and status in ('em_lavagem', 'finalizacao');

create function public.validar_box_do_agendamento()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.box_id is null then
    return new;
  end if;

  if tg_op = 'UPDATE' and new.box_id is not distinct from old.box_id then
    return new;
  end if;

  if not exists (
    select 1
    from public.boxes b
    where b.id = new.box_id
      and b.lava_jato_id = new.lava_jato_id
      and b.ativo
  ) then
    raise exception 'Box indisponível. Escolha um box ativo do lava-jato.' using errcode = '23514';
  end if;

  return new;
end;
$$;

create trigger agendamentos_validar_box
  before insert or update on public.agendamentos
  for each row execute function public.validar_box_do_agendamento();

revoke execute on function public.validar_box_do_agendamento() from public, anon, authenticated;
