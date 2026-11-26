-- =====================================================================
-- Golary · Esquema de base de datos para Supabase (PostgreSQL)
-- Se ejecuta una sola vez en: Supabase > SQL Editor > New query > Run
-- Refleja el modelo real que ya usa el sitio (src/lib/products.ts,
-- src/lib/admin/types.ts): catálogo real de 7 categorías, stock plano
-- por producto (cada talla es su propio producto/SKU) y el contenido
-- editable del sitio (fotos de categoría, noticias, galería social).
-- =====================================================================

-- Perfiles y roles ------------------------------------------------------
create type user_role as enum ('admin', 'vendedor', 'cliente');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  role user_role not null default 'cliente',
  created_at timestamptz not null default now()
);

-- Crea el perfil automáticamente cuando alguien se registra
create function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name) values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

create function is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role in ('admin', 'vendedor'));
$$;

create function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

-- Categorías (7, fijas) ---------------------------------------------------
create table categories (
  slug text primary key,
  name text not null,
  description text,
  accent text not null,        -- color de marca de la categoría (hex)
  image_url text,              -- foto para "Compra por deporte"; null = usa el dibujo
  sort int not null default 0
);

-- Catálogo (stock plano: cada talla ya es su propio producto/SKU) -------
create table products (
  id uuid primary key default gen_random_uuid(),
  sku text unique not null,
  slug text unique not null,
  nombre text not null,
  referencia text not null default '',
  categoria text not null references categories(slug),
  descripcion text not null default '',
  uso_sugerido text not null default '',
  edad_sugerida text not null default '',
  precio_unidad integer not null check (precio_unidad >= 0),   -- COP, sin decimales
  precio_mayor integer not null default 0 check (precio_mayor >= 0),
  cost integer not null default 0 check (cost >= 0),           -- costo de fabricación
  stock integer not null default 0 check (stock >= 0),
  min_stock integer not null default 10,
  disponible_bajo_pedido boolean not null default false,       -- ¿se puede pedir si stock = 0?
  imagen_url text not null default '',                         -- foto subida o URL pegada
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Inventario ------------------------------------------------------------
create type movement_type as enum ('entrada', 'salida', 'ajuste', 'venta', 'anulacion');

create table inventory_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products on delete cascade,
  qty integer not null check (qty <> 0),
  type movement_type not null,
  note text,
  sale_id uuid,
  created_by uuid references auth.users,
  created_at timestamptz not null default now()
);

-- Ventas ----------------------------------------------------------------
create sequence sale_number_seq start 1001;

create table sales (
  id uuid primary key default gen_random_uuid(),
  number integer unique not null default nextval('sale_number_seq'),
  channel text not null,              -- Local | WhatsApp | Web | Por mayor
  payment text not null,              -- Efectivo | Transferencia | Nequi | Daviplata | Tarjeta
  customer text,
  discount integer not null default 0,
  total integer not null,
  status text not null default 'pagada' check (status in ('pagada', 'anulada')),
  created_by uuid references auth.users,
  created_at timestamptz not null default now()
);

create table sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references sales on delete cascade,
  product_id uuid not null references products,
  name text not null,                 -- copia del nombre al momento de vender
  qty integer not null check (qty > 0),
  price integer not null check (price >= 0)
);

-- Registrar una venta de forma atómica: valida stock, descuenta y deja movimientos.
-- items = '[{"product_id":"...","qty":2,"price":69900}, ...]'
create function register_sale(p_channel text, p_payment text, p_customer text, p_discount integer, p_items jsonb)
returns sales language plpgsql security definer set search_path = public as $$
declare
  v_sale sales;
  v_item jsonb;
  v_product products;
  v_gross integer := 0;
begin
  if not is_staff() then raise exception 'No autorizado'; end if;

  insert into sales (channel, payment, customer, discount, total, created_by)
  values (p_channel, p_payment, p_customer, p_discount, 0, auth.uid()) returning * into v_sale;

  for v_item in select * from jsonb_array_elements(p_items) loop
    select * into v_product from products where id = (v_item->>'product_id')::uuid for update;
    if v_product.stock < (v_item->>'qty')::int then
      raise exception 'Stock insuficiente de %', v_product.nombre;
    end if;
    update products set stock = stock - (v_item->>'qty')::int where id = v_product.id;
    insert into sale_items (sale_id, product_id, name, qty, price)
      values (v_sale.id, v_product.id, v_product.nombre, (v_item->>'qty')::int, (v_item->>'price')::int);
    insert into inventory_movements (product_id, qty, type, note, sale_id, created_by)
      values (v_product.id, -(v_item->>'qty')::int, 'venta', 'Venta #' || v_sale.number, v_sale.id, auth.uid());
    v_gross := v_gross + (v_item->>'qty')::int * (v_item->>'price')::int;
  end loop;

  update sales set total = greatest(0, v_gross - least(p_discount, v_gross)) where id = v_sale.id returning * into v_sale;
  return v_sale;
end $$;

-- Anular una venta: devuelve el inventario y marca la venta como anulada.
create function cancel_sale(p_sale_id uuid) returns sales
language plpgsql security definer set search_path = public as $$
declare
  v_sale sales;
  v_item sale_items;
begin
  if not is_staff() then raise exception 'No autorizado'; end if;
  select * into v_sale from sales where id = p_sale_id;
  if v_sale.status = 'anulada' then return v_sale; end if;

  for v_item in select * from sale_items where sale_id = p_sale_id loop
    update products set stock = stock + v_item.qty where id = v_item.product_id;
    insert into inventory_movements (product_id, qty, type, note, sale_id, created_by)
      values (v_item.product_id, v_item.qty, 'anulacion', 'Anulación venta #' || v_sale.number, v_sale.id, auth.uid());
  end loop;

  update sales set status = 'anulada' where id = p_sale_id returning * into v_sale;
  return v_sale;
end $$;

-- Registrar un movimiento de inventario (entrada/salida/ajuste) de forma atómica:
-- valida permisos y stock, actualiza el producto y deja el movimiento.
create function register_movement(
  p_product_id uuid,
  p_qty integer,
  p_type movement_type,
  p_note text default null
) returns inventory_movements
language plpgsql security definer set search_path = public as $$
declare
  v_product products;
  v_movement inventory_movements;
begin
  if not is_staff() then raise exception 'No autorizado'; end if;
  if p_type not in ('entrada', 'salida', 'ajuste') then
    raise exception 'Tipo de movimiento no válido';
  end if;

  select * into v_product from products where id = p_product_id for update;
  if v_product.id is null then raise exception 'Producto no encontrado'; end if;
  if p_qty = 0 then raise exception 'La cantidad no puede ser cero'; end if;
  if v_product.stock + p_qty < 0 then
    raise exception 'Stock insuficiente: hay % unidades', v_product.stock;
  end if;

  update products set stock = stock + p_qty, updated_at = now() where id = p_product_id;
  insert into inventory_movements (product_id, qty, type, note, created_by)
    values (p_product_id, p_qty, p_type, p_note, auth.uid())
    returning * into v_movement;

  return v_movement;
end $$;

grant execute on function register_movement(uuid, integer, movement_type, text) to authenticated;

-- Contenido editable del sitio --------------------------------------------
-- (las fotos de categoría viven directo en categories.image_url, arriba)

create table news (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  texto text not null default '',
  imagen_url text not null default '',
  fecha timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table social_photos (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- Permisos base de Postgres (necesarios además de RLS: sin esto, Postgres
-- niega el acceso antes incluso de evaluar las políticas de abajo) ------
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on all tables in schema public to anon;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant select on tables to anon;

-- Seguridad (Row Level Security) -----------------------------------------
alter table profiles enable row level security;
alter table categories enable row level security;
alter table products enable row level security;
alter table inventory_movements enable row level security;
alter table sales enable row level security;
alter table sale_items enable row level security;
alter table news enable row level security;
alter table social_photos enable row level security;

-- Cualquiera ve el catálogo publicado y el contenido; solo el equipo lo modifica
create policy "catalogo publico" on categories for select using (true);
create policy "productos publicados" on products for select using (activo or is_staff());
create policy "noticias publicas" on news for select using (true);
create policy "galeria publica" on social_photos for select using (true);

create policy "admin categorias" on categories for all using (is_admin()) with check (is_admin());
create policy "admin productos" on products for all using (is_admin()) with check (is_admin());
create policy "admin noticias" on news for all using (is_admin()) with check (is_admin());
create policy "admin galeria" on social_photos for all using (is_admin()) with check (is_admin());

create policy "staff movimientos" on inventory_movements for all using (is_staff()) with check (is_staff());
create policy "staff ventas" on sales for all using (is_staff()) with check (is_staff());
create policy "staff items" on sale_items for all using (is_staff()) with check (is_staff());

create policy "mi perfil" on profiles for select using (id = auth.uid() or is_admin());
create policy "admin perfiles" on profiles for update using (is_admin());

-- Buckets de Storage (fotos) -----------------------------------------------
insert into storage.buckets (id, name, public) values
  ('productos', 'productos', true),
  ('contenido', 'contenido', true)
on conflict (id) do nothing;

create policy "fotos publicas productos" on storage.objects for select using (bucket_id = 'productos');
create policy "fotos publicas contenido" on storage.objects for select using (bucket_id = 'contenido');
create policy "admin sube productos" on storage.objects for insert with check (bucket_id = 'productos' and is_admin());
create policy "admin borra productos" on storage.objects for delete using (bucket_id = 'productos' and is_admin());
create policy "admin sube contenido" on storage.objects for insert with check (bucket_id = 'contenido' and is_admin());
create policy "admin borra contenido" on storage.objects for delete using (bucket_id = 'contenido' and is_admin());

-- Categorías iniciales (7, igual que src/lib/products.ts) ------------------
insert into categories (slug, name, description, accent, sort) values
  ('futbol', 'Fútbol', 'Balones de fútbol cosidos y termosellados, fabricados por nosotros.', '#00a8e8', 1),
  ('futsal', 'Futsal', 'Bote controlado y máximo agarre para cancha sintética y coliseo.', '#111827', 2),
  ('voleibol', 'Voleibol', 'Balones, mallas y accesorios para sala y playa.', '#f5b700', 3),
  ('baloncesto', 'Baloncesto', 'Agarre profundo para interior y exterior.', '#e8590c', 4),
  ('microfutbol', 'Microfútbol', 'Balón de bajo rebote, el clásico de las canchas de barrio.', '#16a34a', 5),
  ('importados', 'Importados', 'Selección de marcas internacionales y artículos deportivos.', '#7c3aed', 6),
  ('accesorios', 'Accesorios', 'Implementos para entrenar y equipar tu cancha: bandas, protección y más.', '#475569', 7);
