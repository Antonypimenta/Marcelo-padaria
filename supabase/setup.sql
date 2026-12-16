-- Rode uma vez no SQL Editor do projeto Supabase do cliente.
create table if not exists public.menu (
  id int primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
-- RLS ligado e sem policies: ninguém acessa direto pelo navegador.
-- O app lê e grava somente pelas funções do servidor, com a service role key.
alter table public.menu enable row level security;

-- Bucket público de leitura para as fotos dos itens (upload só pelo servidor).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('menu-images', 'menu-images', true, 3500000, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
