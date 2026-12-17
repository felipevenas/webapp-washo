-- =============================================================================
-- Washô — Link de acompanhamento informa o slug público do lava-jato
-- Sem dados pessoais: só o necessário para o CTA "Agendar próxima lavagem".
-- =============================================================================

create or replace function public.acompanhar_lavagem(p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  r record;
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('disponivel', false);
  end if;

  select
    a.status, a.inicio, a.duracao_minutos, a.criado_em, a.em_lavagem_em,
    a.finalizacao_em, a.pronto_em, a.link_expira_em,
    v.placa, v.modelo, s.nome as servico, l.nome as lava_jato, l.slug as lava_jato_slug
  into r
  from public.agendamentos a
  join public.veiculos v on v.id = a.veiculo_id
  join public.servicos s on s.id = a.servico_id
  join public.lava_jatos l on l.id = a.lava_jato_id
  where a.token_acompanhamento = p_token;

  if not found
     or r.status = 'cancelado'
     or (r.link_expira_em is not null and r.link_expira_em <= now()) then
    return jsonb_build_object('disponivel', false);
  end if;

  return jsonb_build_object(
    'disponivel', true,
    'status', r.status,
    'inicio', r.inicio,
    'duracao_minutos', r.duracao_minutos,
    'agendado_em', r.criado_em,
    'em_lavagem_em', r.em_lavagem_em,
    'finalizacao_em', r.finalizacao_em,
    'pronto_em', r.pronto_em,
    'expira_em', r.link_expira_em,
    'placa', r.placa,
    'modelo', r.modelo,
    'servico', r.servico,
    'lava_jato', r.lava_jato,
    'lava_jato_slug', r.lava_jato_slug
  );
end;
$$;

revoke execute on function public.acompanhar_lavagem(text) from public;
grant execute on function public.acompanhar_lavagem(text) to anon, authenticated;
