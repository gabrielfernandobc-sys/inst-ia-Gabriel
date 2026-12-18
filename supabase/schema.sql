-- Banco da conta (opcional) do app Instrumentação Industrial, no Supabase.
-- Rode uma vez no SQL Editor do projeto (README, "Login com o Google"). Pode rodar de novo sem estragar nada.
--
-- Uma linha por pessoa: o progresso, as simulações e as perguntas já vistas, num JSON só. Cada pessoa só lê, cria e
-- altera a própria linha (Row Level Security). Excluir a conta apaga a linha junto (on delete cascade).

create table if not exists public.progresso (
  usuario uuid primary key references auth.users (id) on delete cascade,
  dados jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now(),
  -- Teto de tamanho, para ninguém usar o banco como depósito (o progresso de verdade tem poucos kB).
  constraint progresso_tamanho check (pg_column_size(dados) < 512000)
);

alter table public.progresso enable row level security;

drop policy if exists "dono le" on public.progresso;
drop policy if exists "dono cria" on public.progresso;
drop policy if exists "dono altera" on public.progresso;

create policy "dono le" on public.progresso
  for select to authenticated using ((select auth.uid()) = usuario);
create policy "dono cria" on public.progresso
  for insert to authenticated with check ((select auth.uid()) = usuario);
create policy "dono altera" on public.progresso
  for update to authenticated using ((select auth.uid()) = usuario) with check ((select auth.uid()) = usuario);

revoke all on public.progresso from anon;
grant select, insert, update on public.progresso to authenticated;

-- "Excluir minha conta", no app: apaga o usuário que chamou (e, pela cascata, o progresso dele). Roda com os direitos
-- do dono do banco porque a pessoa não pode apagar direto a tabela de usuários; só apaga a própria conta.
create or replace function public.excluir_minha_conta()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'sem sessão';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.excluir_minha_conta() from public, anon;
grant execute on function public.excluir_minha_conta() to authenticated;
