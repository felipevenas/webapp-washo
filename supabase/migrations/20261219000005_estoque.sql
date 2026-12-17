-- =============================================================================
-- Washô — Estoque: saldo por produto, mínimo e movimentações atômicas
-- Saldo só é alterado pela RPC registrar_movimento_estoque (dono do lava-jato).
-- =============================================================================

alter table public.produtos
  add column estoque_atual numeric(10, 2) not null default 0
    check (estoque_atual >= 0 and estoque_atual <= 1000000),
  add column estoque_minimo numeric(10, 2) not null default 0
    check (estoque_minimo >= 0 and estoque_minimo <= 1000000);

-- Produto do catálogo continua editável pelo dono, mas o saldo só muda por RPC.
revoke update on public.produtos from authenticated;
grant update (nome, unidade, custo_centavos, estoque_minimo) on public.produtos to authenticated;

create table public.movimentos_estoque (
  id uuid primary key default gen_random_uuid(),
  lava_jato_id uuid not null references public.lava_jatos (id) on delete cascade,
  produto_id uuid not null,
  tipo text not null check (tipo in ('entrada', 'saida', 'ajuste')),
  quantidade numeric(10, 2) not null check (quantidade > 0 and quantidade <= 1000000),
  motivo text check (motivo is null or char_length(motivo) <= 200),
  agendamento_id uuid,
  criado_por uuid references auth.users (id) on delete set null,
  criado_em timestamptz not null default now(),
  unique (id, lava_jato_id),
  foreign key (produto_id, lava_jato_id)
    references public.produtos (id, lava_jato_id) on delete restrict,
  foreign key (agendamento_id, lava_jato_id)
    references public.agendamentos (id, lava_jato_id) on delete restrict
);

create index movimentos_estoque_produto_idx
  on public.movimentos_estoque (lava_jato_id, produto_id, criado_em desc);

alter table public.movimentos_estoque enable row level security;

create policy "dono lê movimentos de estoque" on public.movimentos_estoque
  for select to authenticated
  using (
    lava_jato_id = (select public.meu_lava_jato_id())
    and (select public.meu_papel()) = 'dono'
  );

revoke all on public.movimentos_estoque from anon, authenticated;
grant select on public.movimentos_estoque to authenticated;

create function public.registrar_movimento_estoque(
  p_produto_id uuid,
  p_tipo text,
  p_quantidade numeric,
  p_motivo text default null,
  p_agendamento_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_lava_jato_id uuid := public.meu_lava_jato_id();
  v_produto public.produtos;
  v_novo numeric(10, 2);
  v_motivo text;
begin
  if v_uid is null then
    raise exception 'Sessão expirada.' using errcode = '42501';
  end if;
  if public.meu_papel() is distinct from 'dono' then
    raise exception 'Somente o dono movimenta o estoque.' using errcode = '42501';
  end if;
  if v_lava_jato_id is null then
    raise exception 'Lava-jato não encontrado.' using errcode = '42501';
  end if;
  if p_tipo is null or p_tipo not in ('entrada', 'saida', 'ajuste') then
    raise exception 'Tipo de movimento inválido.' using errcode = '22023';
  end if;
  if p_quantidade is null or p_quantidade <= 0 or p_quantidade > 1000000 then
    raise exception 'Informe uma quantidade maior que zero.' using errcode = '22023';
  end if;

  v_motivo := nullif(trim(coalesce(p_motivo, '')), '');
  if v_motivo is not null and char_length(v_motivo) > 200 then
    raise exception 'Motivo muito longo.' using errcode = '22023';
  end if;
  if p_agendamento_id is not null and not exists (
    select 1 from public.agendamentos a
    where a.id = p_agendamento_id and a.lava_jato_id = v_lava_jato_id
  ) then
    raise exception 'Agendamento não encontrado.' using errcode = 'P0002';
  end if;

  select * into v_produto
  from public.produtos
  where id = p_produto_id and lava_jato_id = v_lava_jato_id
  for update;

  if not found then
    raise exception 'Produto não encontrado.' using errcode = 'P0002';
  end if;

  if p_tipo = 'entrada' then
    v_novo := v_produto.estoque_atual + p_quantidade;
  elsif p_tipo = 'saida' then
    v_novo := v_produto.estoque_atual - p_quantidade;
    if v_novo < 0 then
      raise exception 'Estoque insuficiente para esta saída.' using errcode = '23514';
    end if;
  else
    v_novo := p_quantidade;
  end if;

  update public.produtos
  set estoque_atual = v_novo
  where id = v_produto.id and lava_jato_id = v_lava_jato_id;

  insert into public.movimentos_estoque (
    lava_jato_id, produto_id, tipo, quantidade, motivo, agendamento_id, criado_por
  )
  values (
    v_lava_jato_id, v_produto.id, p_tipo, p_quantidade, v_motivo, p_agendamento_id, v_uid
  );

  return jsonb_build_object('estoque_atual', v_novo);
end;
$$;

revoke execute on function public.registrar_movimento_estoque(uuid, text, numeric, text, uuid)
  from public, anon;
grant execute on function public.registrar_movimento_estoque(uuid, text, numeric, text, uuid)
  to authenticated;
