-- Default categories for a MEI (micro-entrepreneur), shared by every user (user_id is null).
-- The RLS select policy already lets everyone read rows where user_id is null,
-- and no policy allows users to insert/update/delete them, so they stay read-only.
-- Safe to run more than once: a category is only inserted if it does not exist yet.

insert into public.categories (name, icon, type, user_id)
select v.name, v.icon, v.type, null
from (
  values
    -- Income
    ('Venda de produtos', 'cart', 'income'),
    ('Prestação de serviços', 'wrench.and.screwdriver', 'income'),
    ('Outras receitas', 'plus.circle', 'income'),
    -- Expenses
    ('Compra de mercadorias', 'shippingbox', 'expense'),
    ('Insumos e matéria-prima', 'cube.box', 'expense'),
    ('Aluguel', 'building.2', 'expense'),
    ('Água, luz e internet', 'bolt', 'expense'),
    ('Impostos (DAS)', 'doc.text', 'expense'),
    ('Taxas e tarifas', 'creditcard', 'expense'),
    ('Transporte e entregas', 'car', 'expense'),
    ('Marketing', 'megaphone', 'expense'),
    ('Equipamentos e manutenção', 'hammer', 'expense'),
    ('Retirada do dono', 'person.crop.circle', 'expense'),
    ('Outras despesas', 'ellipsis.circle', 'expense')
) as v(name, icon, type)
where not exists (
  select 1
  from public.categories c
  where c.user_id is null
    and c.name = v.name
    and c.type = v.type
);
