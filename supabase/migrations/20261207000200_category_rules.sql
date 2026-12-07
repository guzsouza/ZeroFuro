-- Rules for custom categories (issue #22). Safe to run more than once.

-- 1. Names between 1 and 40 characters.
alter table public.categories drop constraint if exists categories_name_length;
alter table public.categories
  add constraint categories_name_length check (char_length(btrim(name)) between 1 and 40);

-- 2. A user cannot have two categories with the same name and type (ignoring case).
create unique index if not exists categories_user_type_name_key
  on public.categories (user_id, type, lower(btrim(name)))
  where user_id is not null;

-- 3. Only the name (and icon) can change. Changing the type would leave the
--    category's transactions with a category of the other type, and changing
--    user_id would hand it to someone else.
revoke update on public.categories from anon, authenticated;
grant update (name, icon) on public.categories to authenticated;
