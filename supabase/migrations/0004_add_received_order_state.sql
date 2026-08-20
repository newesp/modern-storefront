-- Migration 0004: Add received order state, dedicated transition RPCs, and drop direct table UPDATE policy

-- 1. Update status check constraint to include 'received'
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('pending', 'processing', 'received', 'completed', 'cancelled'));

-- 2. Drop direct UPDATE policy on orders so all transitions go through Security Definer RPCs
drop policy if exists "Admins can update orders" on public.orders;

-- 3. Update Storage download policy for purchased digital files to include 'received'
drop policy if exists "Customers can download purchased files" on storage.objects;
create policy "Customers can download purchased files" on storage.objects for select using (
  bucket_id = 'product-files' and
  exists (
    select 1 from public.order_items oi
    join public.orders o on o.id = oi.order_id
    join public.products p on p.id = oi.product_id
    where o.user_id = auth.uid()
      and p.digital_file_path = storage.objects.name
      and o.status in ('processing', 'received', 'completed')
  )
);

-- 4. Customer RPC: confirm_my_order_received (processing -> received)
create or replace function public.confirm_my_order_received(order_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_count integer;
begin
  if auth.uid() is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  update public.orders
  set status = 'received'
  where id = order_id
    and user_id = auth.uid()
    and status = 'processing';

  get diagnostics updated_count = ROW_COUNT;

  if updated_count = 0 then
    raise exception 'ORDER_CANNOT_BE_CONFIRMED_RECEIVED';
  end if;
end;
$$;

revoke all on function public.confirm_my_order_received(uuid) from public;
grant execute on function public.confirm_my_order_received(uuid) to authenticated;

-- 5. Admin RPC: process_order (pending -> processing)
create or replace function public.process_order(order_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_count integer;
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'ADMIN_REQUIRED';
  end if;

  update public.orders
  set status = 'processing'
  where id = order_id
    and status = 'pending';

  get diagnostics updated_count = ROW_COUNT;

  if updated_count = 0 then
    raise exception 'ORDER_CANNOT_BE_PROCESSED';
  end if;
end;
$$;

revoke all on function public.process_order(uuid) from public;
grant execute on function public.process_order(uuid) to authenticated;

-- 6. Admin RPC: complete_order (received -> completed)
create or replace function public.complete_order(order_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_count integer;
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'ADMIN_REQUIRED';
  end if;

  update public.orders
  set status = 'completed'
  where id = order_id
    and status = 'received';

  get diagnostics updated_count = ROW_COUNT;

  if updated_count = 0 then
    raise exception 'ORDER_CANNOT_BE_COMPLETED';
  end if;
end;
$$;

revoke all on function public.complete_order(uuid) from public;
grant execute on function public.complete_order(uuid) to authenticated;
