-- Repórter da Calheta · Participa 2.2.1 — v21: verificação do estado da sessão
-- Diz como o servidor vê o pedido: 'authenticated' (sessão aceite) ou 'anon' (sessão ignorada).
-- A app usa-a para detetar quando o Supabase deixa de aceitar as sessões (resolve-se a reiniciar o projeto).
create or replace function public.estado_sessao() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('papel', current_user::text, 'uid', auth.uid(),
    'anonimo', coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false), 'hora', now());
$$;
revoke all on function public.estado_sessao() from public;
grant execute on function public.estado_sessao() to anon, authenticated;
