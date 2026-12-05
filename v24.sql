-- Repórter da Calheta · Participa 2.18.0 — v24: redes sociais
-- 1) Visitas: saber de que rede veio cada leitor (ligações com ?o=whatsapp, ?o=facebook…).
alter table public.visitas drop constraint if exists visitas_origem_check;
alter table public.visitas add constraint visitas_origem_check check (origem in
  ('qr','app','partilha','whatsapp','facebook','instagram','x','email','link','cartaz','site'));

create or replace function public.estatisticas_leitura(p_edicao int) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.e_professor() then raise exception 'sem permissão'; end if;
  return jsonb_build_object(
    'visitas', (select count(*) from public.visitas where edicao = p_edicao),
    'leitores', (select count(distinct utilizador) from public.visitas where edicao = p_edicao),
    'qr', (select count(*) from public.visitas where edicao = p_edicao and origem = 'qr'),
    'partilha', (select count(*) from public.visitas where edicao = p_edicao and origem not in ('app','qr')),
    'origens', coalesce((select jsonb_agg(x order by x.leitores desc) from (
        select origem, count(*) as visitas, count(distinct utilizador) as leitores
        from public.visitas where edicao = p_edicao and origem <> 'app' group by origem) x), '[]'::jsonb),
    'artigos', coalesce((select jsonb_agg(x) from (
        select artigo, count(*) as visitas, count(distinct utilizador) as leitores, count(*) filter (where origem = 'qr') as qr
        from public.visitas where edicao = p_edicao group by artigo) x), '[]'::jsonb),
    'horas', coalesce((select jsonb_agg(x) from (
        select extract(hour from criado at time zone 'Atlantic/Azores')::int as hora, count(*) as n
        from public.visitas where edicao = p_edicao group by 1) x), '[]'::jsonb),
    'semana', coalesce((select jsonb_agg(x) from (
        select extract(isodow from criado at time zone 'Atlantic/Azores')::int as dia, count(*) as n
        from public.visitas where edicao = p_edicao group by 1) x), '[]'::jsonb),
    'dias', coalesce((select jsonb_agg(x order by x.dia) from (
        select (criado at time zone 'Atlantic/Azores')::date as dia, count(*) as n
        from public.visitas where edicao = p_edicao group by 1) x), '[]'::jsonb)
  );
end $$;
revoke all on function public.estatisticas_leitura(int) from public, anon;
grant execute on function public.estatisticas_leitura(int) to authenticated;

-- 2) Autorizações de imagem: autorização própria para as redes sociais (por omissão, não).
alter table public.autorizacoes add column if not exists redes boolean not null default false;
create or replace function public.substituir_autorizacoes(p_linhas jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.e_professor() then raise exception 'sem permissão'; end if;
  delete from public.autorizacoes where true;
  insert into public.autorizacoes(turma, nome, autoriza, redes, obs)
    select left(x->>'turma', 12), left(x->>'nome', 120), coalesce((x->>'autoriza')::boolean, false),
           coalesce((x->>'redes')::boolean, false), left(x->>'obs', 200)
    from jsonb_array_elements(coalesce(p_linhas, '[]'::jsonb)) x
    where coalesce(x->>'nome', '') <> '';
end $$;
revoke all on function public.substituir_autorizacoes(jsonb) from public, anon;
grant execute on function public.substituir_autorizacoes(jsonb) to authenticated;
