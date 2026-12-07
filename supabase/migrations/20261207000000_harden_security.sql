-- Security review after the MVP (issue #24).
-- Safe to run more than once.

-- 1. handle_new_user runs with the privileges of its owner (security definer).
--    Without a fixed search_path, a caller could create objects that shadow the
--    ones it uses and run code with those privileges. An empty search_path forces
--    every name to be fully qualified (public.profiles).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

-- It only runs as a trigger, so nobody needs to call it through the API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- 2. Update policies: `using` chooses which rows can be changed and `with check`
--    validates the row after the change. Postgres reuses `using` when `with check`
--    is missing; writing it out makes the rule explicit.
--    (select auth.uid()) is evaluated once per query instead of once per row.
drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "Users can update custom categories" on public.categories;
create policy "Users can update custom categories"
  on public.categories for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 3. A transaction may only use a category the user can see (a default one or
--    their own) and of the same type. Before, any category id was accepted,
--    including another user's custom category.
drop policy if exists "Users can insert own transactions" on public.transactions;
create policy "Users can insert own transactions"
  on public.transactions for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and (
      category_id is null
      or exists (
        select 1
        from public.categories c
        where c.id = transactions.category_id
          and c.type = transactions.type
          and (c.user_id is null or c.user_id = (select auth.uid()))
      )
    )
  );

drop policy if exists "Users can update own transactions" on public.transactions;
create policy "Users can update own transactions"
  on public.transactions for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and (
      category_id is null
      or exists (
        select 1
        from public.categories c
        where c.id = transactions.category_id
          and c.type = transactions.type
          and (c.user_id is null or c.user_id = (select auth.uid()))
      )
    )
  );
