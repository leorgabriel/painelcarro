-- Painel do carro. Tudo com prefixo carro_ para conviver com o app de financas.
-- Cada linha pertence a um usuario; o RLS so deixa o dono ler e gravar.

create table public.carro_veiculo (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  modelo text not null default 'VW Polo Highline 200 TSI',
  ano int not null default 2021,
  placa text,
  final_placa int check (final_placa between 0 and 9),
  tanque_litros numeric(5,1) default 52,
  valor_mercado numeric(12,2) check (valor_mercado >= 0),
  km_mes_estimado int not null default 1000 check (km_mes_estimado between 0 and 30000),
  aviso_push boolean not null default true,
  aviso_email boolean not null default true,
  criado_em timestamptz not null default now()
);

create table public.carro_km (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data date not null default current_date,
  km int not null check (km between 0 and 2000000),
  criado_em timestamptz not null default now()
);

create table public.carro_item (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome text not null check (length(nome) between 1 and 120),
  sistema text not null default 'Outros',
  acao text not null default 'trocar' check (acao in ('trocar','verificar')),
  intervalo_km int check (intervalo_km > 0),
  intervalo_meses int check (intervalo_meses > 0),
  base_km int check (base_km >= 0),
  base_data date,
  aviso_km int not null default 1000 check (aviso_km >= 0),
  aviso_dias int not null default 30 check (aviso_dias >= 0),
  custo_estimado numeric(12,2) check (custo_estimado >= 0),
  obs text,
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  check (intervalo_km is not null or intervalo_meses is not null)
);

create table public.carro_servico (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data date not null,
  km int not null check (km between 0 and 2000000),
  oficina text,
  mao_de_obra numeric(12,2) not null default 0 check (mao_de_obra >= 0),
  obs text,
  criado_em timestamptz not null default now()
);

create table public.carro_servico_item (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  servico_id uuid not null references public.carro_servico(id) on delete cascade,
  item_id uuid references public.carro_item(id) on delete set null,
  nome text not null,
  marca text,
  custo numeric(12,2) not null default 0 check (custo >= 0),
  garantia_ate date
);

create table public.carro_falha (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data date not null default current_date,
  km int check (km between 0 and 2000000),
  titulo text not null check (length(titulo) between 1 and 160),
  descricao text,
  codigo_obd text,
  gravidade text not null default 'media' check (gravidade in ('baixa','media','alta')),
  situacao text not null default 'aberta' check (situacao in ('aberta','observando','resolvida')),
  resolvida_em date,
  solucao text,
  criado_em timestamptz not null default now()
);

create table public.carro_vencimento (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tipo text not null default 'outro' check (tipo in ('ipva','licenciamento','seguro','multa','garantia','outro')),
  descricao text not null,
  vence_em date not null,
  valor numeric(12,2) check (valor >= 0),
  data_estimada boolean not null default false,
  repete_meses int check (repete_meses > 0),
  aviso_dias int not null default 30 check (aviso_dias >= 0),
  pago_em date,
  valor_pago numeric(12,2) check (valor_pago >= 0),
  criado_em timestamptz not null default now()
);

create table public.carro_abastecimento (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data date not null default current_date,
  km int not null check (km between 0 and 2000000),
  litros numeric(7,3) not null check (litros > 0),
  total numeric(12,2) not null check (total >= 0),
  combustivel text not null default 'gasolina' check (combustivel in ('gasolina','etanol')),
  tanque_cheio boolean not null default true,
  posto text,
  criado_em timestamptz not null default now()
);

create table public.carro_gasto (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data date not null default current_date,
  categoria text not null default 'Outros',
  descricao text not null,
  valor numeric(12,2) not null check (valor >= 0),
  criado_em timestamptz not null default now()
);

create table public.carro_arquivo (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome text not null,
  categoria text not null default 'Nota fiscal',
  caminho text not null unique,
  tamanho int,
  tipo_mime text,
  data date not null default current_date,
  criado_em timestamptz not null default now()
);

create table public.carro_push (
  endpoint text primary key check (endpoint like 'https://%'),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  aparelho text,
  criado_em timestamptz not null default now()
);

-- Evita repetir o mesmo aviso todos os dias. So a funcao de avisos grava aqui.
create table public.carro_aviso_enviado (
  user_id uuid not null references auth.users(id) on delete cascade,
  canal text not null,
  chave text not null,
  enviado_em timestamptz not null default now(),
  primary key (user_id, canal, chave)
);

-- Chaves do servidor (push e agendamento). Nenhum usuario do app le esta tabela.
create table public.carro_segredo (chave text primary key, valor text not null);
insert into public.carro_segredo values ('token_agendador', encode(extensions.gen_random_bytes(32),'hex'));

create index on public.carro_km (user_id, data);
create index on public.carro_item (user_id);
create index on public.carro_servico (user_id, data);
create index on public.carro_servico_item (user_id);
create index on public.carro_servico_item (servico_id);
create index on public.carro_servico_item (item_id);
create index on public.carro_falha (user_id);
create index on public.carro_vencimento (user_id, vence_em);
create index on public.carro_abastecimento (user_id, km);
create index on public.carro_gasto (user_id, data);
create index on public.carro_arquivo (user_id);
create index on public.carro_push (user_id);

do $$
declare t text;
begin
  foreach t in array array['veiculo','km','item','servico','servico_item','falha','vencimento','abastecimento','gasto','arquivo','push'] loop
    execute format('alter table public.carro_%s enable row level security', t);
    execute format('revoke all on public.carro_%s from anon', t);
    execute format('create policy carro_dono on public.carro_%s for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
  end loop;
end $$;

alter table public.carro_aviso_enviado enable row level security;
alter table public.carro_segredo enable row level security;
revoke all on public.carro_aviso_enviado, public.carro_segredo from anon, authenticated;

-- Grava servico e pecas de uma vez: ou entra tudo, ou nada.
create function public.carro_salvar_servico(p_servico jsonb, p_itens jsonb)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare v_id uuid := (p_servico->>'id')::uuid;
begin
  if v_id is null then
    insert into public.carro_servico (data, km, oficina, mao_de_obra, obs)
    values ((p_servico->>'data')::date, (p_servico->>'km')::int, p_servico->>'oficina',
            coalesce((p_servico->>'mao_de_obra')::numeric,0), p_servico->>'obs')
    returning id into v_id;
  else
    update public.carro_servico set data=(p_servico->>'data')::date, km=(p_servico->>'km')::int,
      oficina=p_servico->>'oficina', mao_de_obra=coalesce((p_servico->>'mao_de_obra')::numeric,0), obs=p_servico->>'obs'
    where id = v_id;
    if not found then raise exception 'Serviço não encontrado'; end if;
    delete from public.carro_servico_item where servico_id = v_id;
  end if;
  insert into public.carro_servico_item (servico_id, item_id, nome, marca, custo, garantia_ate)
  select v_id, (i->>'item_id')::uuid, i->>'nome', i->>'marca', coalesce((i->>'custo')::numeric,0), (i->>'garantia_ate')::date
  from jsonb_array_elements(p_itens) i;
  return v_id;
end $$;
revoke execute on function public.carro_salvar_servico(jsonb,jsonb) from public, anon;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('carro','carro',false,10485760,array['image/jpeg','image/png','image/webp','image/heic','application/pdf']);
create policy carro_arquivos_dono on storage.objects for all to authenticated
  using (bucket_id='carro' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id='carro' and (storage.foldername(name))[1] = (select auth.uid())::text);
