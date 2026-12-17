-- =============================================================================
-- Washô — esquema inicial do MVP
-- Multi-tenant por lava-jato: toda tabela de negócio carrega `lava_jato_id` e a
-- RLS só libera as linhas do lava-jato do usuário logado (o dono, 1:1).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------------
create type public.status_agendamento as enum (
  'aguardando',
  'em_lavagem',
  'finalizacao',
  'pronto',
  'cancelado'
);

create type public.categoria_servico as enum ('basico', 'premium', 'detalhamento');

-- ---------------------------------------------------------------------------
-- Utilitário: atualizado_em
-- ---------------------------------------------------------------------------
create function public.tocar_atualizado_em()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Lava-jato (tenant) e perfil do usuário
-- ---------------------------------------------------------------------------
create table public.lava_jatos (
  id uuid primary key default gen_random_uuid(),
  -- 1:1 com o usuário dono.
  dono_id uuid not null unique references auth.users (id) on delete cascade,
  nome text not null check (char_length(trim(nome)) between 2 and 120),
  telefone text check (telefone is null or char_length(telefone) <= 20),
  cidade text check (cidade is null or char_length(cidade) <= 80),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null default '' check (char_length(nome) <= 120),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- Lava-jato do usuário logado. `security definer` para ser usada dentro das
-- políticas sem recursão de RLS.
create function public.meu_lava_jato_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select id from public.lava_jatos where dono_id = auth.uid()
$$;

-- Cria o perfil ao cadastrar o usuário (nome vem do metadata do sign-up).
create function public.criar_perfil_do_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfis (id, nome)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'nome', ''), 120));
  return new;
end;
$$;

create trigger ao_criar_usuario
  after insert on auth.users
  for each row execute function public.criar_perfil_do_usuario();

-- Onboarding: cria o lava-jato do usuário logado (um por usuário).
create function public.criar_lava_jato(p_nome text, p_telefone text default null, p_cidade text default null)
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
  insert into public.lava_jatos (dono_id, nome, telefone, cidade)
  values (auth.uid(), trim(p_nome), nullif(trim(p_telefone), ''), nullif(trim(p_cidade), ''))
  returning * into v_lava_jato;
  return v_lava_jato;
end;
$$;

-- ---------------------------------------------------------------------------
-- Funcionários (1:N lava-jato). Só cadastro no MVP: não fazem login.
-- ---------------------------------------------------------------------------
create table public.funcionarios (
  id uuid primary key default gen_random_uuid(),
  lava_jato_id uuid not null references public.lava_jatos (id) on delete cascade,
  nome text not null check (char_length(trim(nome)) between 2 and 120),
  cargo text check (cargo is null or char_length(cargo) <= 60),
  telefone text check (telefone is null or char_length(telefone) <= 20),
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (id, lava_jato_id)
);

-- ---------------------------------------------------------------------------
-- Clientes (1:N veículos, 1:N agendamentos)
-- ---------------------------------------------------------------------------
create table public.clientes (
  id uuid primary key default gen_random_uuid(),
  lava_jato_id uuid not null references public.lava_jatos (id) on delete cascade,
  nome text not null check (char_length(trim(nome)) between 2 and 120),
  telefone text check (telefone is null or char_length(telefone) <= 20),
  email text check (email is null or (char_length(email) <= 160 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  observacoes text check (observacoes is null or char_length(observacoes) <= 1000),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (id, lava_jato_id)
);

create table public.veiculos (
  id uuid primary key default gen_random_uuid(),
  lava_jato_id uuid not null,
  cliente_id uuid not null,
  -- ABC1234 (antiga) ou ABC1D23 (Mercosul), sempre maiúscula e sem traço.
  placa text not null check (placa ~ '^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$'),
  modelo text not null check (char_length(trim(modelo)) between 1 and 80),
  cor text check (cor is null or char_length(cor) <= 40),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  foreign key (cliente_id, lava_jato_id) references public.clientes (id, lava_jato_id) on delete cascade,
  unique (lava_jato_id, placa),
  unique (id, cliente_id, lava_jato_id)
);

-- ---------------------------------------------------------------------------
-- Serviços e produtos (N:N com quantidade por serviço)
-- ---------------------------------------------------------------------------
create table public.servicos (
  id uuid primary key default gen_random_uuid(),
  lava_jato_id uuid not null references public.lava_jatos (id) on delete cascade,
  nome text not null check (char_length(trim(nome)) between 2 and 80),
  descricao text check (descricao is null or char_length(descricao) <= 500),
  categoria public.categoria_servico not null default 'basico',
  preco_centavos integer not null check (preco_centavos between 0 and 100000000),
  duracao_minutos integer not null check (duracao_minutos between 5 and 1440),
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (id, lava_jato_id)
);

create table public.produtos (
  id uuid primary key default gen_random_uuid(),
  lava_jato_id uuid not null references public.lava_jatos (id) on delete cascade,
  nome text not null check (char_length(trim(nome)) between 2 and 80),
  unidade text not null default 'un' check (unidade in ('un', 'ml', 'l', 'g', 'kg')),
  custo_centavos integer check (custo_centavos is null or custo_centavos between 0 and 100000000),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (id, lava_jato_id)
);

create table public.servico_produtos (
  lava_jato_id uuid not null,
  servico_id uuid not null,
  produto_id uuid not null,
  quantidade numeric(10, 2) not null check (quantidade > 0),
  primary key (servico_id, produto_id),
  foreign key (servico_id, lava_jato_id) references public.servicos (id, lava_jato_id) on delete cascade,
  foreign key (produto_id, lava_jato_id) references public.produtos (id, lava_jato_id) on delete restrict
);

-- ---------------------------------------------------------------------------
-- Agendamentos (cliente + veículo do cliente + serviço)
-- ---------------------------------------------------------------------------
create table public.agendamentos (
  id uuid primary key default gen_random_uuid(),
  lava_jato_id uuid not null references public.lava_jatos (id) on delete cascade,
  cliente_id uuid not null,
  veiculo_id uuid not null,
  servico_id uuid not null,
  funcionario_id uuid,
  inicio timestamptz not null,
  status public.status_agendamento not null default 'aguardando',
  -- Preço e duração copiados do serviço no momento do agendamento.
  preco_centavos integer not null check (preco_centavos between 0 and 100000000),
  duracao_minutos integer not null check (duracao_minutos between 5 and 1440),
  observacoes text check (observacoes is null or char_length(observacoes) <= 1000),
  -- Link público de acompanhamento: 64 hex de dois UUID v4 (≈244 bits aleatórios do CSPRNG),
  -- só o próprio banco gera (o gatilho abaixo sobrescreve qualquer valor vindo da API).
  token_acompanhamento text not null unique
    default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  em_lavagem_em timestamptz,
  finalizacao_em timestamptz,
  pronto_em timestamptz,
  cancelado_em timestamptz,
  -- Preenchido quando a lavagem fica pronta (pronto_em + 30 min) ou é cancelada (agora).
  link_expira_em timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  foreign key (veiculo_id, cliente_id, lava_jato_id)
    references public.veiculos (id, cliente_id, lava_jato_id) on delete restrict,
  foreign key (cliente_id, lava_jato_id) references public.clientes (id, lava_jato_id) on delete restrict,
  foreign key (servico_id, lava_jato_id) references public.servicos (id, lava_jato_id) on delete restrict,
  foreign key (funcionario_id, lava_jato_id) references public.funcionarios (id, lava_jato_id) on delete restrict
);

create index agendamentos_inicio_idx on public.agendamentos (lava_jato_id, inicio);
create index agendamentos_cliente_idx on public.agendamentos (cliente_id);
create index veiculos_cliente_idx on public.veiculos (cliente_id);
create index clientes_nome_idx on public.clientes (lava_jato_id, nome);

-- Marca os horários de cada etapa e a expiração do link de acompanhamento.
create function public.registrar_mudanca_de_status()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Token, tenant e marcações de tempo nunca vêm do cliente da API: só este gatilho os escreve.
  if tg_op = 'UPDATE' then
    new.token_acompanhamento := old.token_acompanhamento;
    new.lava_jato_id := old.lava_jato_id;
    new.criado_em := old.criado_em;
    new.em_lavagem_em := old.em_lavagem_em;
    new.finalizacao_em := old.finalizacao_em;
    new.pronto_em := old.pronto_em;
    new.cancelado_em := old.cancelado_em;
    new.link_expira_em := old.link_expira_em;
    if new.status is not distinct from old.status then
      return new;
    end if;
    -- Saindo de Cancelado ou Pronto: o link já enviado ao cliente não volta a valer.
    if old.status in ('cancelado', 'pronto') then
      new.token_acompanhamento := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
    end if;
  else
    new.token_acompanhamento := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
    -- `criado_em` aparece na tela pública como "agendado em": também não vem da API.
    new.criado_em := now();
    new.atualizado_em := now();
    new.em_lavagem_em := null;
    new.finalizacao_em := null;
    new.pronto_em := null;
    new.cancelado_em := null;
    new.link_expira_em := null;
  end if;

  case new.status
    when 'aguardando' then
      new.link_expira_em := null;
    when 'em_lavagem' then
      new.em_lavagem_em := coalesce(new.em_lavagem_em, now());
      new.link_expira_em := null;
    when 'finalizacao' then
      new.finalizacao_em := now();
      new.link_expira_em := null;
    when 'pronto' then
      new.pronto_em := now();
      new.link_expira_em := new.pronto_em + interval '30 minutes';
    when 'cancelado' then
      new.cancelado_em := now();
      new.link_expira_em := now();
  end case;
  return new;
end;
$$;

create trigger agendamentos_status
  before insert or update on public.agendamentos
  for each row execute function public.registrar_mudanca_de_status();

-- ---------------------------------------------------------------------------
-- Gatilhos de atualizado_em
-- ---------------------------------------------------------------------------
create trigger tocar before update on public.lava_jatos for each row execute function public.tocar_atualizado_em();
create trigger tocar before update on public.perfis for each row execute function public.tocar_atualizado_em();
create trigger tocar before update on public.funcionarios for each row execute function public.tocar_atualizado_em();
create trigger tocar before update on public.clientes for each row execute function public.tocar_atualizado_em();
create trigger tocar before update on public.veiculos for each row execute function public.tocar_atualizado_em();
create trigger tocar before update on public.servicos for each row execute function public.tocar_atualizado_em();
create trigger tocar before update on public.produtos for each row execute function public.tocar_atualizado_em();
create trigger tocar before update on public.agendamentos for each row execute function public.tocar_atualizado_em();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.lava_jatos enable row level security;
alter table public.perfis enable row level security;
alter table public.funcionarios enable row level security;
alter table public.clientes enable row level security;
alter table public.veiculos enable row level security;
alter table public.servicos enable row level security;
alter table public.produtos enable row level security;
alter table public.servico_produtos enable row level security;
alter table public.agendamentos enable row level security;

-- Visitantes não autenticados nunca leem tabelas: o acompanhamento passa pela RPC.
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
revoke execute on all functions in schema public from anon, public;
-- O Supabase concede tabelas, sequences e funções novas do `public` a anon por padrão
-- (default privileges): objetos de migrations futuras nascem fechados para visitantes e
-- precisam de grant explícito, como `acompanhar_lavagem` abaixo.
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on sequences from anon;
alter default privileges in schema public revoke execute on functions from anon, public;
-- TRUNCATE ignora RLS; REFERENCES e TRIGGER não são usados pela API.
revoke truncate, references, trigger on all tables in schema public from authenticated;

-- Tabelas sem escrita direta pela API (onboarding via RPC; perfil via gatilho): o dono só
-- altera as colunas de cadastro, nunca id, dono_id ou carimbos de tempo.
revoke insert, update, delete on public.lava_jatos, public.perfis from authenticated;
grant update (nome, telefone, cidade) on public.lava_jatos to authenticated;
grant update (nome) on public.perfis to authenticated;

create policy "dono lê o próprio lava-jato" on public.lava_jatos
  for select to authenticated using (dono_id = (select auth.uid()));
create policy "dono edita o próprio lava-jato" on public.lava_jatos
  for update to authenticated
  using (dono_id = (select auth.uid()))
  with check (dono_id = (select auth.uid()));

create policy "usuário lê o próprio perfil" on public.perfis
  for select to authenticated using (id = (select auth.uid()));
create policy "usuário edita o próprio perfil" on public.perfis
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Tabelas de negócio: tudo restrito ao lava-jato do usuário.
do $$
declare
  t text;
begin
  foreach t in array array['funcionarios', 'clientes', 'veiculos', 'servicos', 'produtos', 'servico_produtos', 'agendamentos']
  loop
    execute format(
      'create policy "tenant" on public.%I for all to authenticated
         using (lava_jato_id = (select public.meu_lava_jato_id()))
         with check (lava_jato_id = (select public.meu_lava_jato_id()))',
      t
    );
  end loop;
end;
$$;

grant execute on function public.meu_lava_jato_id() to authenticated;
grant execute on function public.criar_lava_jato(text, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Acompanhamento público da lavagem (sem login)
-- Devolve só o necessário para a tela do cliente: nada de nome, telefone ou
-- e-mail do cliente. Link expirado ou inexistente devolvem o mesmo formato,
-- sem revelar se o token já existiu.
-- ---------------------------------------------------------------------------
create function public.acompanhar_lavagem(p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v record;
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('disponivel', false);
  end if;

  select
    a.status, a.inicio, a.duracao_minutos, a.criado_em, a.em_lavagem_em,
    a.finalizacao_em, a.pronto_em, a.link_expira_em,
    v.placa, v.modelo, s.nome as servico, l.nome as lava_jato
  into v
  from public.agendamentos a
  join public.veiculos v on v.id = a.veiculo_id
  join public.servicos s on s.id = a.servico_id
  join public.lava_jatos l on l.id = a.lava_jato_id
  where a.token_acompanhamento = p_token;

  -- Cancelado é indisponível mesmo que o status volte a mudar depois (defesa em profundidade).
  if not found
     or v.status = 'cancelado'
     or (v.link_expira_em is not null and v.link_expira_em <= now()) then
    return jsonb_build_object('disponivel', false);
  end if;

  return jsonb_build_object(
    'disponivel', true,
    'status', v.status,
    'inicio', v.inicio,
    'duracao_minutos', v.duracao_minutos,
    'agendado_em', v.criado_em,
    'em_lavagem_em', v.em_lavagem_em,
    'finalizacao_em', v.finalizacao_em,
    'pronto_em', v.pronto_em,
    'expira_em', v.link_expira_em,
    'placa', v.placa,
    'modelo', v.modelo,
    'servico', v.servico,
    'lava_jato', v.lava_jato
  );
end;
$$;

grant execute on function public.acompanhar_lavagem(text) to anon, authenticated;
