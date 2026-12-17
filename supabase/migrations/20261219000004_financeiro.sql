-- =============================================================================
-- Washô — Financeiro: lançamentos manuais, receita automática ao ficar Pronto
-- e meta mensal. Tudo restrito ao dono do lava-jato.
-- =============================================================================

create table public.lancamentos_financeiros (
  id uuid primary key default gen_random_uuid(),
  lava_jato_id uuid not null references public.lava_jatos (id) on delete cascade,
  tipo text not null check (tipo in ('receita', 'despesa')),
  descricao text not null check (char_length(trim(descricao)) between 1 and 160),
  valor_centavos integer not null check (valor_centavos > 0 and valor_centavos <= 100000000),
  data date not null default current_date,
  status text not null default 'pendente' check (status in ('pendente', 'pago')),
  categoria text check (categoria is null or char_length(categoria) <= 60),
  origem text not null default 'manual' check (origem in ('manual', 'agendamento')),
  agendamento_id uuid,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (id, lava_jato_id),
  constraint lancamentos_agendamento_fk
    foreign key (agendamento_id, lava_jato_id)
    references public.agendamentos (id, lava_jato_id) on delete restrict
);

create index lancamentos_lava_jato_data_idx
  on public.lancamentos_financeiros (lava_jato_id, data desc);
create unique index lancamentos_agendamento_unico
  on public.lancamentos_financeiros (agendamento_id)
  where agendamento_id is not null;

create table public.metas_financeiras (
  id uuid primary key default gen_random_uuid(),
  lava_jato_id uuid not null references public.lava_jatos (id) on delete cascade,
  mes date not null check (mes = date_trunc('month', mes)::date),
  valor_centavos integer not null check (valor_centavos > 0 and valor_centavos <= 100000000),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (lava_jato_id, mes),
  unique (id, lava_jato_id)
);

create trigger tocar before update on public.lancamentos_financeiros
  for each row execute function public.tocar_atualizado_em();
create trigger tocar before update on public.metas_financeiras
  for each row execute function public.tocar_atualizado_em();

alter table public.lancamentos_financeiros enable row level security;
alter table public.metas_financeiras enable row level security;

create policy "dono lê lançamentos" on public.lancamentos_financeiros
  for select to authenticated
  using (
    lava_jato_id = (select public.meu_lava_jato_id())
    and (select public.meu_papel()) = 'dono'
  );
create policy "dono cria lançamentos" on public.lancamentos_financeiros
  for insert to authenticated
  with check (
    lava_jato_id = (select public.meu_lava_jato_id())
    and (select public.meu_papel()) = 'dono'
  );
create policy "dono edita lançamentos" on public.lancamentos_financeiros
  for update to authenticated
  using (
    lava_jato_id = (select public.meu_lava_jato_id())
    and (select public.meu_papel()) = 'dono'
  )
  with check (
    lava_jato_id = (select public.meu_lava_jato_id())
    and (select public.meu_papel()) = 'dono'
  );
create policy "dono exclui lançamentos" on public.lancamentos_financeiros
  for delete to authenticated
  using (
    lava_jato_id = (select public.meu_lava_jato_id())
    and (select public.meu_papel()) = 'dono'
  );

create policy "dono lê metas" on public.metas_financeiras
  for select to authenticated
  using (
    lava_jato_id = (select public.meu_lava_jato_id())
    and (select public.meu_papel()) = 'dono'
  );
create policy "dono cria metas" on public.metas_financeiras
  for insert to authenticated
  with check (
    lava_jato_id = (select public.meu_lava_jato_id())
    and (select public.meu_papel()) = 'dono'
  );
create policy "dono edita metas" on public.metas_financeiras
  for update to authenticated
  using (
    lava_jato_id = (select public.meu_lava_jato_id())
    and (select public.meu_papel()) = 'dono'
  )
  with check (
    lava_jato_id = (select public.meu_lava_jato_id())
    and (select public.meu_papel()) = 'dono'
  );
create policy "dono exclui metas" on public.metas_financeiras
  for delete to authenticated
  using (
    lava_jato_id = (select public.meu_lava_jato_id())
    and (select public.meu_papel()) = 'dono'
  );

revoke all on public.lancamentos_financeiros, public.metas_financeiras from anon, authenticated;
grant select, insert, update, delete on public.lancamentos_financeiros, public.metas_financeiras to authenticated;

-- Receita "a receber" gerada quando o atendimento fica Pronto (uma por agendamento).
create function public.registrar_receita_do_agendamento()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'pronto' and old.status is distinct from 'pronto' then
    insert into public.lancamentos_financeiros (
      lava_jato_id, tipo, descricao, valor_centavos, data, status, categoria, origem, agendamento_id
    )
    values (
      new.lava_jato_id,
      'receita',
      'Lavagem concluída',
      new.preco_centavos,
      coalesce(
        (new.pronto_em at time zone 'America/Sao_Paulo')::date,
        (now() at time zone 'America/Sao_Paulo')::date
      ),
      'pendente',
      'Atendimentos',
      'agendamento',
      new.id
    )
    on conflict (agendamento_id) where agendamento_id is not null do nothing;
  end if;
  return new;
end;
$$;

create trigger agendamentos_receita
  after update of status on public.agendamentos
  for each row execute function public.registrar_receita_do_agendamento();

revoke execute on function public.registrar_receita_do_agendamento() from public, anon, authenticated;
