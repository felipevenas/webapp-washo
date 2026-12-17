-- =============================================================================
-- Washô — contas da equipe
-- Funcionários passam a ter login, por link de convite gerado pelo dono.
-- Papéis:
--   dono        → tudo no próprio lava-jato (como antes).
--   funcionario → operação do pátio: lê tudo do lava-jato; cria e edita clientes,
--                 veículos e agendamentos; não exclui nada; não escreve em serviços,
--                 produtos, equipe nem no lava-jato.
-- Desativar o funcionário (ativo = false) corta o acesso na próxima requisição.
-- =============================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- Vínculo funcionário ↔ usuário
-- ---------------------------------------------------------------------------
alter table public.funcionarios
  add column usuario_id uuid unique references auth.users (id) on delete set null;

-- ---------------------------------------------------------------------------
-- Convites (só o hash sha256 do token fica no banco)
-- ---------------------------------------------------------------------------
create table public.convites_funcionario (
  id uuid primary key default gen_random_uuid(),
  lava_jato_id uuid not null references public.lava_jatos (id) on delete cascade,
  funcionario_id uuid not null,
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  expira_em timestamptz not null,
  usado_em timestamptz,
  criado_em timestamptz not null default now(),
  foreign key (funcionario_id, lava_jato_id)
    references public.funcionarios (id, lava_jato_id) on delete cascade
);

create index convites_funcionario_funcionario_idx
  on public.convites_funcionario (funcionario_id, lava_jato_id);

alter table public.convites_funcionario enable row level security;

-- ---------------------------------------------------------------------------
-- Tenant e papel do usuário logado
-- ---------------------------------------------------------------------------
create or replace function public.meu_lava_jato_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select l.id from public.lava_jatos l where l.dono_id = auth.uid()),
    (select f.lava_jato_id from public.funcionarios f where f.usuario_id = auth.uid() and f.ativo)
  )
$$;

create function public.meu_papel()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when exists (select 1 from public.lava_jatos l where l.dono_id = auth.uid()) then 'dono'
    when exists (select 1 from public.funcionarios f where f.usuario_id = auth.uid() and f.ativo) then 'funcionario'
  end
$$;

revoke execute on function public.meu_papel() from public, anon;
grant execute on function public.meu_papel() to authenticated;

-- ---------------------------------------------------------------------------
-- Policies
-- A antiga "tenant" (for all) vira uma policy por comando. Escrita restrita ao
-- dono usa `meu_papel() = 'dono'` além do tenant.
-- ---------------------------------------------------------------------------

-- Operação do pátio: dono e funcionário leem, criam e editam; só o dono exclui.
do $$
declare
  t text;
begin
  foreach t in array array['clientes', 'veiculos', 'agendamentos']
  loop
    execute format('drop policy "tenant" on public.%I', t);
    execute format(
      'create policy "equipe lê" on public.%I for select to authenticated
         using (lava_jato_id = (select public.meu_lava_jato_id()))', t);
    execute format(
      'create policy "equipe cria" on public.%I for insert to authenticated
         with check (lava_jato_id = (select public.meu_lava_jato_id()))', t);
    execute format(
      'create policy "equipe edita" on public.%I for update to authenticated
         using (lava_jato_id = (select public.meu_lava_jato_id()))
         with check (lava_jato_id = (select public.meu_lava_jato_id()))', t);
    execute format(
      'create policy "dono exclui" on public.%I for delete to authenticated
         using (lava_jato_id = (select public.meu_lava_jato_id())
                and (select public.meu_papel()) = ''dono'')', t);
  end loop;
end;
$$;

-- Catálogo e equipe: todos leem; só o dono escreve.
do $$
declare
  t text;
begin
  foreach t in array array['servicos', 'produtos', 'servico_produtos', 'funcionarios']
  loop
    execute format('drop policy "tenant" on public.%I', t);
    execute format(
      'create policy "equipe lê" on public.%I for select to authenticated
         using (lava_jato_id = (select public.meu_lava_jato_id()))', t);
    execute format(
      'create policy "dono cria" on public.%I for insert to authenticated
         with check (lava_jato_id = (select public.meu_lava_jato_id())
                     and (select public.meu_papel()) = ''dono'')', t);
    execute format(
      'create policy "dono edita" on public.%I for update to authenticated
         using (lava_jato_id = (select public.meu_lava_jato_id())
                and (select public.meu_papel()) = ''dono'')
         with check (lava_jato_id = (select public.meu_lava_jato_id())
                     and (select public.meu_papel()) = ''dono'')', t);
    execute format(
      'create policy "dono exclui" on public.%I for delete to authenticated
         using (lava_jato_id = (select public.meu_lava_jato_id())
                and (select public.meu_papel()) = ''dono'')', t);
  end loop;
end;
$$;

-- Lava-jato: a equipe lê o próprio; só o dono edita (policy de update inalterada).
drop policy "dono lê o próprio lava-jato" on public.lava_jatos;
create policy "equipe lê o próprio lava-jato" on public.lava_jatos
  for select to authenticated using (id = (select public.meu_lava_jato_id()));

-- Convites: só o dono lê; escrita apenas pelas RPCs abaixo.
create policy "dono lê os convites" on public.convites_funcionario
  for select to authenticated
  using (lava_jato_id = (select public.meu_lava_jato_id())
         and (select public.meu_papel()) = 'dono');

-- ---------------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------------
-- funcionarios: `usuario_id` só muda pelas RPCs; tenant não muda depois de criado.
revoke insert, update on public.funcionarios from authenticated;
grant insert (lava_jato_id, nome, cargo, telefone, ativo) on public.funcionarios to authenticated;
grant update (nome, cargo, telefone, ativo) on public.funcionarios to authenticated;

-- convites: leitura sem o hash do token (use select explícito de colunas, não `*`).
revoke all on public.convites_funcionario from anon, authenticated;
grant select (id, lava_jato_id, funcionario_id, expira_em, usado_em, criado_em)
  on public.convites_funcionario to authenticated;
grant select, insert, update, delete on public.convites_funcionario to service_role;

-- ---------------------------------------------------------------------------
-- RPCs de convite
-- ---------------------------------------------------------------------------

-- Gera um link de convite (72 h) para um funcionário ativo e sem conta.
-- Convites pendentes anteriores do mesmo funcionário deixam de valer.
create function public.gerar_convite_funcionario(p_funcionario_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_funcionario public.funcionarios;
  v_token text;
  v_expira_em timestamptz := now() + interval '72 hours';
begin
  if auth.uid() is null then
    raise exception 'Sessão expirada.' using errcode = '42501';
  end if;

  select f.* into v_funcionario
  from public.funcionarios f
  join public.lava_jatos l on l.id = f.lava_jato_id
  where f.id = p_funcionario_id and l.dono_id = auth.uid()
  for update of f;

  if not found then
    raise exception 'Funcionário não encontrado.' using errcode = 'P0002';
  end if;
  if not v_funcionario.ativo then
    raise exception 'Ative o funcionário antes de gerar o convite.' using errcode = '55000';
  end if;
  if v_funcionario.usuario_id is not null then
    raise exception 'Este funcionário já tem uma conta vinculada.' using errcode = '55000';
  end if;

  delete from public.convites_funcionario
  where funcionario_id = v_funcionario.id and usado_em is null;

  -- 32 bytes aleatórios em base64url sem padding (43 caracteres).
  v_token := rtrim(translate(encode(extensions.gen_random_bytes(32), 'base64'), '+/', '-_'), '=');

  insert into public.convites_funcionario (lava_jato_id, funcionario_id, token_hash, expira_em)
  values (
    v_funcionario.lava_jato_id,
    v_funcionario.id,
    encode(extensions.digest(v_token, 'sha256'), 'hex'),
    v_expira_em
  );

  return jsonb_build_object('token', v_token, 'expira_em', v_expira_em);
end;
$$;

-- Tela pública do convite. Inválido, expirado, usado ou funcionário indisponível
-- devolvem o mesmo `{valido:false}`, sem revelar o motivo.
create function public.ver_convite(p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  r record;
begin
  if p_token is null or p_token !~ '^[A-Za-z0-9_-]{43}$' then
    return jsonb_build_object('valido', false);
  end if;

  select l.nome as lava_jato_nome, f.nome as funcionario_nome
  into r
  from public.convites_funcionario c
  join public.funcionarios f on f.id = c.funcionario_id and f.lava_jato_id = c.lava_jato_id
  join public.lava_jatos l on l.id = c.lava_jato_id
  where c.token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
    and c.usado_em is null
    and c.expira_em > now()
    and f.ativo
    and f.usuario_id is null;

  if not found then
    return jsonb_build_object('valido', false);
  end if;

  return jsonb_build_object(
    'valido', true,
    'lava_jato_nome', r.lava_jato_nome,
    'funcionario_nome', r.funcionario_nome
  );
end;
$$;

-- Vincula o usuário logado ao funcionário do convite e consome o convite.
create function public.aceitar_convite(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_convite public.convites_funcionario;
  v_funcionario public.funcionarios;
begin
  if v_uid is null then
    raise exception 'Sessão expirada.' using errcode = '42501';
  end if;

  -- Serializa com criar_lava_jato e com outro aceite do mesmo usuário.
  perform pg_advisory_xact_lock(hashtextextended('washo:conta:' || v_uid::text, 0));

  if exists (select 1 from public.lava_jatos where dono_id = v_uid) then
    raise exception 'Esta conta já é dona de um lava-jato. Use outro e-mail para entrar na equipe.'
      using errcode = '55000';
  end if;
  if exists (select 1 from public.funcionarios where usuario_id = v_uid) then
    raise exception 'Esta conta já faz parte da equipe de um lava-jato.' using errcode = '55000';
  end if;

  if p_token is not null and p_token ~ '^[A-Za-z0-9_-]{43}$' then
    select * into v_convite
    from public.convites_funcionario
    where token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
    for update;
  end if;

  if v_convite.id is null or v_convite.usado_em is not null or v_convite.expira_em <= now() then
    raise exception 'Convite inválido ou expirado. Peça um novo link ao responsável.'
      using errcode = '22023';
  end if;

  select * into v_funcionario
  from public.funcionarios
  where id = v_convite.funcionario_id and lava_jato_id = v_convite.lava_jato_id
  for update;

  if not found or not v_funcionario.ativo or v_funcionario.usuario_id is not null then
    raise exception 'Convite inválido ou expirado. Peça um novo link ao responsável.'
      using errcode = '22023';
  end if;

  update public.funcionarios set usuario_id = v_uid where id = v_funcionario.id;
  update public.convites_funcionario set usado_em = now() where id = v_convite.id;

  return jsonb_build_object('lava_jato_id', v_funcionario.lava_jato_id);
end;
$$;

-- Desvincula a conta do funcionário e invalida convites pendentes. O cadastro continua.
create function public.remover_acesso_funcionario(p_funcionario_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_funcionario_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Sessão expirada.' using errcode = '42501';
  end if;

  select f.id into v_funcionario_id
  from public.funcionarios f
  join public.lava_jatos l on l.id = f.lava_jato_id
  where f.id = p_funcionario_id and l.dono_id = auth.uid()
  for update of f;

  if not found then
    raise exception 'Funcionário não encontrado.' using errcode = 'P0002';
  end if;

  update public.funcionarios set usuario_id = null where id = v_funcionario_id;
  delete from public.convites_funcionario
  where funcionario_id = v_funcionario_id and usado_em is null;
end;
$$;

-- Onboarding: quem já está vinculado a uma equipe não cria lava-jato próprio.
create or replace function public.criar_lava_jato(p_nome text, p_telefone text default null, p_cidade text default null)
returns public.lava_jatos
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_lava_jato public.lava_jatos;
begin
  if auth.uid() is null then
    raise exception 'Sessão expirada.' using errcode = '42501';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('washo:conta:' || auth.uid()::text, 0));

  if exists (select 1 from public.funcionarios where usuario_id = auth.uid()) then
    raise exception 'Esta conta já faz parte da equipe de um lava-jato.' using errcode = '55000';
  end if;

  insert into public.lava_jatos (dono_id, nome, telefone, cidade)
  values (auth.uid(), trim(p_nome), nullif(trim(p_telefone), ''), nullif(trim(p_cidade), ''))
  returning * into v_lava_jato;
  return v_lava_jato;
end;
$$;

revoke execute on function
  public.gerar_convite_funcionario(uuid),
  public.ver_convite(text),
  public.aceitar_convite(text),
  public.remover_acesso_funcionario(uuid)
from public, anon;

grant execute on function public.gerar_convite_funcionario(uuid) to authenticated;
grant execute on function public.ver_convite(text) to anon, authenticated;
grant execute on function public.aceitar_convite(text) to authenticated;
grant execute on function public.remover_acesso_funcionario(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Funcionário não decide o valor cobrado.
-- Pela API, um funcionário poderia gravar preco_centavos = 0 e falsear o faturamento.
-- Para ele, preço e duração vêm sempre do serviço (insert) ou ficam como estavam (update,
-- salvo troca de serviço). O dono edita à vontade.
-- ---------------------------------------------------------------------------
create function public.proteger_preco_do_funcionario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_servico public.servicos;
begin
  if (select public.meu_papel()) is distinct from 'funcionario' then
    return new;
  end if;

  if tg_op = 'UPDATE' and new.servico_id = old.servico_id then
    new.preco_centavos := old.preco_centavos;
    new.duracao_minutos := old.duracao_minutos;
    return new;
  end if;

  select * into v_servico
  from public.servicos
  where id = new.servico_id and lava_jato_id = new.lava_jato_id;
  if found then
    new.preco_centavos := v_servico.preco_centavos;
    new.duracao_minutos := v_servico.duracao_minutos;
  end if;
  return new;
end;
$$;

create trigger agendamentos_proteger_preco
  before insert or update on public.agendamentos
  for each row execute function public.proteger_preco_do_funcionario();

-- ---------------------------------------------------------------------------
-- Desativar o funcionário invalida convites pendentes: reativar não ressuscita o link.
-- ---------------------------------------------------------------------------
create function public.invalidar_convites_ao_desativar()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.ativo and not new.ativo then
    delete from public.convites_funcionario
    where funcionario_id = new.id and usado_em is null;
  end if;
  return new;
end;
$$;

create trigger funcionarios_invalidar_convites
  after update of ativo on public.funcionarios
  for each row execute function public.invalidar_convites_ao_desativar();

revoke execute on function
  public.proteger_preco_do_funcionario(),
  public.invalidar_convites_ao_desativar()
from public, anon, authenticated;
