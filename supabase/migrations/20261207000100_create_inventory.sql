-- Inventory (issue #29): the MEI's products and every stock entry and exit.
--
-- Rule: the app never writes products.quantity directly. Every change goes through
-- a row in stock_movements, and triggers keep the quantity in sync. That way the
-- history always explains the current stock, and the stock can never go negative.
-- Safe to run more than once.

-- 1. Tables ------------------------------------------------------------------

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  user_id uuid not null references auth.users on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  code text check (code is null or char_length(btrim(code)) between 1 and 40),
  unit text not null default 'un' check (char_length(btrim(unit)) between 1 and 10),
  cost_price numeric(12, 2) not null default 0 check (cost_price >= 0),
  sale_price numeric(12, 2) not null default 0 check (sale_price >= 0),
  quantity numeric(12, 3) not null default 0 check (quantity >= 0),
  min_quantity numeric(12, 3) not null default 0 check (min_quantity >= 0)
);

-- The same code cannot be used twice by the same user (ignoring case).
create unique index if not exists products_user_code_key
  on public.products (user_id, lower(btrim(code)))
  where code is not null;

create index if not exists products_user_name_idx on public.products (user_id, name);

create table if not exists public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null references auth.users on delete cascade,
  product_id uuid not null references public.products on delete cascade,
  type text not null check (type in ('in', 'out')),
  quantity numeric(12, 3) not null check (quantity > 0),
  unit_price numeric(12, 2) check (unit_price is null or unit_price >= 0),
  date date not null default current_date,
  note text check (note is null or char_length(note) <= 200),
  -- Income/expense created together with the movement (sale or purchase of goods).
  transaction_id uuid references public.transactions on delete set null
);

create index if not exists stock_movements_product_idx
  on public.stock_movements (product_id, date desc, created_at desc);

-- 2. Row Level Security --------------------------------------------------------

alter table public.products enable row level security;
alter table public.stock_movements enable row level security;

drop policy if exists "Users can view own products" on public.products;
create policy "Users can view own products"
  on public.products for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own products" on public.products;
create policy "Users can insert own products"
  on public.products for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own products" on public.products;
create policy "Users can update own products"
  on public.products for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own products" on public.products;
create policy "Users can delete own products"
  on public.products for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can view own stock movements" on public.stock_movements;
create policy "Users can view own stock movements"
  on public.stock_movements for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- A movement must point to the user's own product and, if any, own transaction.
drop policy if exists "Users can insert own stock movements" on public.stock_movements;
create policy "Users can insert own stock movements"
  on public.stock_movements for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.products p
      where p.id = stock_movements.product_id
        and p.user_id = (select auth.uid())
    )
    and (
      transaction_id is null
      or exists (
        select 1 from public.transactions t
        where t.id = stock_movements.transaction_id
          and t.user_id = (select auth.uid())
      )
    )
  );

drop policy if exists "Users can delete own stock movements" on public.stock_movements;
create policy "Users can delete own stock movements"
  on public.stock_movements for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Movements are a history: there is no update policy. To fix a mistake, the user
-- deletes the movement (which reverts the stock) and registers it again.
revoke update on public.stock_movements from anon, authenticated;

-- Users can edit a product's data, but not its quantity, owner or dates.
-- The quantity only changes through stock_movements (see the triggers below).
revoke update on public.products from anon, authenticated;
grant update (name, code, unit, cost_price, sale_price, min_quantity)
  on public.products to authenticated;

-- 3. Triggers ------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- Applies a movement to products.quantity: an entry adds, an exit subtracts, and
-- deleting a movement undoes it. Runs as the table owner (security definer)
-- because users are not allowed to write the quantity column themselves.
create or replace function public.sync_product_quantity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_product_id uuid;
  v_delta numeric;
  v_current numeric;
begin
  -- Depth above 1 means the row was written by another trigger: the initial stock
  -- (already counted in products.quantity) or a cascade delete when a product or
  -- an account is removed. There is nothing to sync in those cases.
  if pg_trigger_depth() > 1 then
    return null;
  end if;

  if tg_op = 'INSERT' then
    v_product_id := new.product_id;
    v_delta := case when new.type = 'in' then new.quantity else -new.quantity end;
  else
    v_product_id := old.product_id;
    v_delta := case when old.type = 'in' then -old.quantity else old.quantity end;
  end if;

  -- "for update" locks the product row, so two movements saved at the same time
  -- cannot both pass the check below.
  select quantity into v_current
  from public.products
  where id = v_product_id
  for update;

  if not found then
    return null;
  end if;

  if v_current + v_delta < 0 then
    if tg_op = 'INSERT' then
      raise exception 'Estoque insuficiente. Disponível: %.',
        replace(trim_scale(v_current)::text, '.', ',')
        using errcode = 'P0001';
    else
      raise exception 'Não é possível excluir esta entrada: o estoque ficaria negativo.'
        using errcode = 'P0001';
    end if;
  end if;

  update public.products
  set quantity = v_current + v_delta
  where id = v_product_id;

  return null;
end;
$$;

create or replace trigger stock_movements_sync_quantity
  after insert or delete on public.stock_movements
  for each row execute function public.sync_product_quantity();

-- A product created with a quantity gets an "Estoque inicial" entry in the
-- history, so the history always adds up to the current stock.
create or replace function public.log_initial_stock()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.quantity > 0 then
    insert into public.stock_movements (user_id, product_id, type, quantity, unit_price, note)
    values (new.user_id, new.id, 'in', new.quantity, new.cost_price, 'Estoque inicial');
  end if;
  return null;
end;
$$;

create or replace trigger products_log_initial_stock
  after insert on public.products
  for each row execute function public.log_initial_stock();

-- Trigger functions are never called through the API.
revoke execute on function public.set_updated_at() from public, anon, authenticated;
revoke execute on function public.sync_product_quantity() from public, anon, authenticated;
revoke execute on function public.log_initial_stock() from public, anon, authenticated;

-- 4. Functions called by the app (supabase.rpc) ------------------------------------
-- Both run as the caller (security invoker), so every RLS policy above still
-- applies. They exist to do several writes in one database transaction: if any
-- step fails (e.g. not enough stock), nothing is saved.

-- Registers an entry or exit. With p_create_transaction, it also creates the
-- matching expense (purchase of goods) or income (sale) in the cash flow.
create or replace function public.register_stock_movement(
  p_product_id uuid,
  p_type text,
  p_quantity numeric,
  p_unit_price numeric default null,
  p_date date default null,
  p_note text default null,
  p_create_transaction boolean default false
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_date date := coalesce(p_date, current_date);
  v_product_name text;
  v_amount numeric;
  v_category_id uuid;
  v_transaction_id uuid;
  v_movement_id uuid;
begin
  if v_user_id is null then
    raise exception 'Usuário não autenticado.' using errcode = '42501';
  end if;
  if p_type is null or p_type not in ('in', 'out') then
    raise exception 'Tipo de movimentação inválido.' using errcode = '22023';
  end if;
  if p_quantity is null or p_quantity <= 0 then
    raise exception 'Informe uma quantidade maior que zero.' using errcode = '22023';
  end if;

  -- RLS only returns the user's own products.
  select name into v_product_name
  from public.products
  where id = p_product_id;

  if not found then
    raise exception 'Produto não encontrado.' using errcode = 'P0002';
  end if;

  if p_create_transaction then
    v_amount := round(p_quantity * coalesce(p_unit_price, 0), 2);
    if v_amount <= 0 then
      raise exception 'Informe o preço unitário para lançar no financeiro.' using errcode = '22023';
    end if;

    select c.id into v_category_id
    from public.categories c
    where c.user_id is null
      and c.type = case when p_type = 'in' then 'expense' else 'income' end
      and c.name = case when p_type = 'in' then 'Compra de mercadorias' else 'Venda de produtos' end
    limit 1;

    insert into public.transactions (description, amount, date, type, category_id, user_id)
    values (
      case when p_type = 'in' then 'Compra: ' else 'Venda: ' end || v_product_name,
      v_amount,
      v_date,
      case when p_type = 'in' then 'expense' else 'income' end,
      v_category_id,
      v_user_id
    )
    returning id into v_transaction_id;
  end if;

  insert into public.stock_movements (user_id, product_id, type, quantity, unit_price, date, note, transaction_id)
  values (
    v_user_id,
    p_product_id,
    p_type,
    p_quantity,
    p_unit_price,
    v_date,
    nullif(btrim(p_note), ''),
    v_transaction_id
  )
  returning id into v_movement_id;

  return v_movement_id;
end;
$$;

-- Deletes a movement (the trigger reverts the stock) and, if asked, the
-- transaction that was created with it.
create or replace function public.delete_stock_movement(
  p_movement_id uuid,
  p_delete_transaction boolean default true
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_transaction_id uuid;
begin
  delete from public.stock_movements
  where id = p_movement_id
  returning transaction_id into v_transaction_id;

  if not found then
    raise exception 'Movimentação não encontrada.' using errcode = 'P0002';
  end if;

  if p_delete_transaction and v_transaction_id is not null then
    delete from public.transactions where id = v_transaction_id;
  end if;
end;
$$;

revoke execute on function public.register_stock_movement(uuid, text, numeric, numeric, date, text, boolean) from public, anon;
grant execute on function public.register_stock_movement(uuid, text, numeric, numeric, date, text, boolean) to authenticated;
revoke execute on function public.delete_stock_movement(uuid, boolean) from public, anon;
grant execute on function public.delete_stock_movement(uuid, boolean) to authenticated;
