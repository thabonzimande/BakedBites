-- Baked Bites commerce schema

create extension if not exists "pgcrypto";

create type public.product_category as enum ('cakes', 'cupcakes', 'treats');

create type public.order_status as enum (
  'pending_payment',
  'paid',
  'received',
  'baking',
  'ready',
  'completed',
  'cancelled',
  'payment_failed'
);

create type public.fulfillment_type as enum ('collection', 'delivery');

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  price_cents integer not null check (price_cents > 0),
  category public.product_category not null,
  images jsonb not null default '[]'::jsonb,
  stock_count integer not null default 0 check (stock_count >= 0),
  low_stock_threshold integer not null default 3 check (low_stock_threshold >= 0),
  variants jsonb,
  occasion_tags text[] not null default '{}',
  lead_time_hours integer not null default 0 check (lead_time_hours >= 0),
  is_active boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_category_idx on public.products (category);
create index products_occasion_tags_gin_idx on public.products using gin (occasion_tags);
create index products_active_featured_idx on public.products (is_active, is_featured);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null default '',
  phone text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  public_token text not null unique,
  status public.order_status not null default 'pending_payment',
  fulfillment_type public.fulfillment_type not null,
  customer_name text not null,
  email text not null,
  phone text not null,
  delivery_address text,
  preferred_fulfillment_at timestamptz,
  notes text not null default '',
  subtotal_cents integer not null check (subtotal_cents >= 0),
  delivery_fee_cents integer not null default 0 check (delivery_fee_cents >= 0),
  total_cents integer not null check (total_cents >= 0),
  payment_provider text not null default 'yoco',
  payment_reference text not null unique,
  provider_payment_id text,
  provider_checkout_id text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index orders_status_idx on public.orders (status);
create index orders_created_at_idx on public.orders (created_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid not null references public.products (id),
  product_name_snapshot text not null,
  unit_price_cents integer not null check (unit_price_cents > 0),
  quantity integer not null check (quantity > 0),
  variant_snapshot jsonb,
  created_at timestamptz not null default now()
);

create index order_items_order_id_idx on public.order_items (order_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

create trigger customers_set_updated_at
  before update on public.customers
  for each row execute function public.set_updated_at();

-- Race-safe stock decrement; returns false if insufficient stock
create or replace function public.decrement_product_stock(
  p_product_id uuid,
  p_quantity integer
)
returns boolean
language plpgsql
as $$
declare
  updated_rows integer;
begin
  if p_quantity <= 0 then
    raise exception 'quantity must be positive';
  end if;

  update public.products
  set stock_count = stock_count - p_quantity
  where id = p_product_id
    and stock_count >= p_quantity;

  get diagnostics updated_rows = row_count;
  return updated_rows = 1;
end;
$$;

-- Confirm paid order + decrement stock in one transaction (idempotent)
create or replace function public.confirm_order_payment(
  p_payment_reference text,
  p_provider_payment_id text
)
returns public.orders
language plpgsql
as $$
declare
  v_order public.orders;
  v_item record;
  v_ok boolean;
begin
  select * into v_order
  from public.orders
  where payment_reference = p_payment_reference
  for update;

  if not found then
    raise exception 'order not found for payment_reference %', p_payment_reference;
  end if;

  -- Already paid: idempotent success
  if v_order.status = 'paid'
     or v_order.status = 'received'
     or v_order.status = 'baking'
     or v_order.status = 'ready'
     or v_order.status = 'completed' then
    return v_order;
  end if;

  if v_order.status <> 'pending_payment' and v_order.status <> 'payment_failed' then
    raise exception 'order % cannot transition from % to paid', v_order.id, v_order.status;
  end if;

  for v_item in
    select product_id, quantity from public.order_items where order_id = v_order.id
  loop
    select public.decrement_product_stock(v_item.product_id, v_item.quantity) into v_ok;
    if not v_ok then
      raise exception 'insufficient stock for product %', v_item.product_id;
    end if;
  end loop;

  update public.orders
  set
    status = 'paid',
    provider_payment_id = coalesce(p_provider_payment_id, provider_payment_id),
    paid_at = coalesce(paid_at, now()),
    updated_at = now()
  where id = v_order.id
  returning * into v_order;

  return v_order;
end;
$$;

alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Public read of active products
create policy products_public_select on public.products
  for select
  using (is_active = true);

-- Service role bypasses RLS; admin uses service role or authenticated policies below
create policy products_admin_all on public.products
  for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy orders_admin_all on public.orders
  for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy order_items_admin_all on public.order_items
  for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy customers_admin_all on public.customers
  for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Public can read own order by token via RPC / server only (no open select)
