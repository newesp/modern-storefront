-- Update create_demo_order RPC to split mixed orders
drop function if exists public.create_demo_order(jsonb);

create or replace function public.create_demo_order(
  cart_items jsonb
)
returns uuid[]
language plpgsql
security definer
set search_path = public
as $$
declare
  physical_order_id uuid;
  digital_order_id uuid;
  physical_total integer := 0;
  digital_total integer := 0;
  invalid_count integer;
  result_ids uuid[] := '{}';
begin
  if auth.uid() is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  if cart_items is null
     or jsonb_typeof(cart_items) <> 'array'
     or jsonb_array_length(cart_items) = 0 then
    raise exception 'EMPTY_CART';
  end if;

  with requested as (
    select
      (item ->> 'product_id')::uuid as product_id,
      (item ->> 'quantity')::integer as quantity
    from jsonb_array_elements(cart_items) item
  )
  select count(*)
  into invalid_count
  from requested r
  left join public.products p on p.id = r.product_id
  where p.id is null
     or p.active is false
     or r.quantity < 1
     or r.quantity > 99;

  if invalid_count > 0 then
    raise exception 'INVALID_CART_ITEM';
  end if;

  -- Calculate physical total
  with requested as (
    select
      (item ->> 'product_id')::uuid as product_id,
      (item ->> 'quantity')::integer as quantity
    from jsonb_array_elements(cart_items) item
  )
  select coalesce(sum(p.price * r.quantity), 0)
  into physical_total
  from requested r
  join public.products p on p.id = r.product_id
  where p.active = true and p.is_digital = false;

  -- Calculate digital total
  with requested as (
    select
      (item ->> 'product_id')::uuid as product_id,
      (item ->> 'quantity')::integer as quantity
    from jsonb_array_elements(cart_items) item
  )
  select coalesce(sum(p.price * r.quantity), 0)
  into digital_total
  from requested r
  join public.products p on p.id = r.product_id
  where p.active = true and p.is_digital = true;

  -- Create physical order if needed
  if physical_total > 0 then
    insert into public.orders (user_id, total, status)
    values (auth.uid(), physical_total, 'pending')
    returning id into physical_order_id;
    
    result_ids := array_append(result_ids, physical_order_id);

    insert into public.order_items (
      order_id, product_id, product_name, unit_price, quantity
    )
    select
      physical_order_id, p.id, p.name, p.price, r.quantity
    from (
      select
        (item ->> 'product_id')::uuid as product_id,
        (item ->> 'quantity')::integer as quantity
      from jsonb_array_elements(cart_items) item
    ) r
    join public.products p on p.id = r.product_id
    where p.active = true and p.is_digital = false;
  end if;

  -- Create digital order if needed
  if digital_total > 0 then
    insert into public.orders (user_id, total, status)
    values (auth.uid(), digital_total, 'completed')
    returning id into digital_order_id;
    
    result_ids := array_append(result_ids, digital_order_id);

    insert into public.order_items (
      order_id, product_id, product_name, unit_price, quantity
    )
    select
      digital_order_id, p.id, p.name, p.price, r.quantity
    from (
      select
        (item ->> 'product_id')::uuid as product_id,
        (item ->> 'quantity')::integer as quantity
      from jsonb_array_elements(cart_items) item
    ) r
    join public.products p on p.id = r.product_id
    where p.active = true and p.is_digital = true;
  end if;

  return result_ids;
end;
$$;

revoke all on function public.create_demo_order(jsonb) from public;
grant execute on function public.create_demo_order(jsonb) to authenticated;
