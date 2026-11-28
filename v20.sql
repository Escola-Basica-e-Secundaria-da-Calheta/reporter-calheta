-- Repórter da Calheta · Participa 2.0 — v20: jornal online em folhear, com zonas sobre o PDF
-- Correr DEPOIS de supabase.sql, redacao.sql, v12.sql, v13.sql e v14.sql. Pode correr-se mais de uma vez.
-- A versão antiga (v1.6, na raiz do site) continua a funcionar: as edições antigas não têm "v": 2.

-- 1) Votos: aceita as zonas da 2.0 (emojis nos artigos, sondagens e jogos resolvidos); o resto fica como na v14.
create or replace function public.votos_validar() returns trigger
language plpgsql security definer set search_path = '' as $$
declare d jsonb; a jsonb; b jsonb; bi int; k int; t text; n int;
begin
  -- sem utilizador (editor SQL do Supabase, service role) ou professor: sem validação
  if auth.uid() is null or public.e_professor() then return coalesce(new, old); end if;
  if tg_op = 'DELETE' then
    if exists(select 1 from public.edicoes e where e.numero = old.edicao and e.dados->>'v' = '2') then return old; end if;
    -- apagar e voltar a responder seria uma segunda tentativa no quiz ou na caça ao QR
    if old.artigo = '_caca' then raise exception 'só há uma tentativa'; end if;
    select x->'b'->(split_part(old.chave, ':', 1)::int) into b
      from public.edicoes e, jsonb_array_elements(coalesce(e.dados->'artigos', '[]'::jsonb)) x
      where e.numero = old.edicao and x->>'id' = old.artigo and old.chave ~ '^\d{1,3}$' limit 1;
    if b->>'t' = 'quiz' then raise exception 'só há uma tentativa'; end if;
    return old;
  end if;
  select dados into d from public.edicoes where numero = new.edicao;
  if d is null then raise exception 'voto inválido: edição'; end if;

  -- Participa 2.0: as zonas marcadas sobre o PDF (dados->'zonas')
  if d->>'v' = '2' then
    if coalesce((d->>'pub')::boolean, true) = false then raise exception 'esta edição ainda não saiu'; end if;
    select x into a from jsonb_array_elements(coalesce(d->'zonas', '[]'::jsonb)) x where x->>'id' = new.artigo limit 1;
    if a is null then raise exception 'voto inválido: zona'; end if;
    t := a->>'t';
    if t = 'artigo' and new.chave in ('e:adoro','e:palmas','e:riso','e:uau','e:fogo','e:top') and new.opcao = '1' then null;
    elsif t = 'sondagem' and new.chave = 's' and new.opcao ~ '^\d{1,2}$'
          and new.opcao::int < jsonb_array_length(coalesce(a->'o', '[]'::jsonb)) then null;
    elsif t = 'jogo' and new.chave = 'j' and new.opcao = '1' then null;
    else raise exception 'voto inválido';
    end if;
    if tg_op = 'UPDATE' and (new.edicao, new.artigo, new.chave) is distinct from (old.edicao, old.artigo, old.chave) then
      raise exception 'voto inválido';
    end if;
    return new;
  end if;

  if new.artigo = '_capa' then
    n := jsonb_array_length(coalesce(d->'capa'->'o', '[]'::jsonb));
    if new.chave <> '0' or new.opcao !~ '^\d{1,2}$' or new.opcao::int >= n then raise exception 'voto inválido: capa'; end if;
    return new;
  end if;

  if new.artigo = '_caca' then
    select c into b from jsonb_array_elements(coalesce(d->'caca', '[]'::jsonb)) c where c->>'id' = new.chave limit 1;
    if b is null or new.opcao !~ '^\d{1,2}$' or new.opcao::int >= jsonb_array_length(coalesce(b->'o', '[]'::jsonb)) then
      raise exception 'voto inválido: caça ao QR';
    end if;
    if tg_op = 'UPDATE' and new.opcao is distinct from old.opcao then raise exception 'só há uma tentativa'; end if;
    return new;
  end if;

  select x into a from jsonb_array_elements(coalesce(d->'artigos', '[]'::jsonb)) x where x->>'id' = new.artigo limit 1;
  if a is null or new.chave !~ '^\d{1,3}(:\d{1,3})?$' then raise exception 'voto inválido: artigo'; end if;
  bi := split_part(new.chave, ':', 1)::int;
  b := a->'b'->bi;
  if b is null then raise exception 'voto inválido: bloco'; end if;
  t := b->>'t';

  if position(':' in new.chave) > 0 then
    k := split_part(new.chave, ':', 2)::int;
    if t <> 'fotos' or k < 1 or k > coalesce((b->>'n')::int, 0) or new.opcao <> '1' then raise exception 'voto inválido: foto'; end if;
    return new;
  end if;

  if t = 'reacoes' then
    if new.opcao not in ('adoro', 'parabens', 'uau', 'riso') then raise exception 'voto inválido: reação'; end if;
  elsif t in ('sondagem', 'quiz') then
    if new.opcao !~ '^\d{1,2}$' or new.opcao::int >= jsonb_array_length(coalesce(b->'o', '[]'::jsonb)) then raise exception 'voto inválido: opção'; end if;
    if t = 'quiz' and tg_op = 'UPDATE' and new.opcao is distinct from old.opcao then raise exception 'só há uma tentativa'; end if;
  elsif t = 'estrelas' then
    if new.opcao not in ('1', '2', '3', '4', '5') then raise exception 'voto inválido: estrelas'; end if;
  elsif t in ('sopa', 'cruzadas') then
    if new.opcao <> '1' then raise exception 'voto inválido: passatempo'; end if;
  else
    raise exception 'voto inválido: este bloco não recebe votos';
  end if;
  if tg_op = 'UPDATE' and (new.edicao, new.artigo, new.chave) is distinct from (old.edicao, old.artigo, old.chave) then
    raise exception 'voto inválido';
  end if;
  return new;
end $$;
drop trigger if exists votos_validar on public.votos;
create trigger votos_validar before insert or update or delete on public.votos
  for each row execute function public.votos_validar();
revoke all on function public.votos_validar() from public, anon, authenticated;

-- 2) Comentários: na 2.0 não se comenta numa edição em rascunho nem numa zona que não existe.
create or replace function public.comentarios_zona() returns trigger
language plpgsql security definer set search_path = '' as $$
declare d jsonb;
begin
  if auth.uid() is null or public.e_professor() then return new; end if;
  select dados into d from public.edicoes where numero = new.edicao;
  if d->>'v' = '2' then
    if coalesce((d->>'pub')::boolean, true) = false then raise exception 'esta edição ainda não saiu'; end if;
    if new.tipo not in ('comentario','pergunta') then raise exception 'tipo inválido'; end if;
    if not exists(select 1 from jsonb_array_elements(coalesce(d->'zonas','[]'::jsonb)) x
                  where x->>'id' = new.artigo and (x->>'t' = 'artigo' or (x->>'t' = 'sondagem' and new.tipo = 'pergunta'))) then
      raise exception 'zona inválida';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists comentarios_zona on public.comentarios;
create trigger comentarios_zona before insert on public.comentarios
  for each row execute function public.comentarios_zona();
revoke all on function public.comentarios_zona() from public, anon, authenticated;

-- As respostas às perguntas abertas (tipo "pergunta") aprovadas passam a ser públicas, como os comentários.
drop policy if exists "comentarios ler" on public.comentarios;
create policy "comentarios ler" on public.comentarios for select to authenticated
  using ((estado = 'aprovado' and tipo in ('comentario','familia','carta','pergunta')) or (select public.e_professor()));

-- 3) Visitas: quem chega por uma ligação partilhada fica marcado como "partilha".
alter table public.visitas drop constraint if exists visitas_origem_check;
alter table public.visitas add constraint visitas_origem_check check (origem in ('qr','app','partilha'));

create or replace function public.estatisticas_leitura(p_edicao int) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.e_professor() then raise exception 'sem permissão'; end if;
  return jsonb_build_object(
    'visitas', (select count(*) from public.visitas where edicao = p_edicao),
    'leitores', (select count(distinct utilizador) from public.visitas where edicao = p_edicao),
    'qr', (select count(*) from public.visitas where edicao = p_edicao and origem = 'qr'),
    'partilha', (select count(*) from public.visitas where edicao = p_edicao and origem = 'partilha'),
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

-- 4) Pasta pública: PDFs das edições, fotos da galeria e áudios das entrevistas (só professores enviam).
update storage.buckets set file_size_limit = 52428800,
  allowed_mime_types = array['application/pdf','image/jpeg','image/png','image/webp',
    'audio/mpeg','audio/mp3','audio/mp4','audio/x-m4a','audio/aac','audio/ogg','audio/webm','audio/wav','audio/x-wav']
  where id = 'publico';
