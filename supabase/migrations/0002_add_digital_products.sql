-- Add digital product fields
alter table public.products add column is_digital boolean not null default false;
alter table public.products add column digital_file_path text;

-- Create private bucket for digital products
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
values (
  'product-files', 
  'product-files', 
  false, 
  104857600, -- 100MB
  array['application/pdf', 'application/zip', 'application/vnd.rar', 'application/x-rar-compressed']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 104857600,
  allowed_mime_types = array['application/pdf', 'application/zip', 'application/vnd.rar', 'application/x-rar-compressed'];

-- RLS Policies for product-files bucket
create policy "Admins can insert product files" on storage.objects for insert with check (bucket_id = 'product-files' and public.is_admin());
create policy "Admins can update product files" on storage.objects for update using (bucket_id = 'product-files' and public.is_admin());
create policy "Admins can delete product files" on storage.objects for delete using (bucket_id = 'product-files' and public.is_admin());
create policy "Admins can read all product files" on storage.objects for select using (bucket_id = 'product-files' and public.is_admin());

-- Customers can download files if they purchased the product
create policy "Customers can download purchased files" on storage.objects for select using (
  bucket_id = 'product-files' and
  exists (
    select 1 from public.order_items oi
    join public.orders o on o.id = oi.order_id
    join public.products p on p.id = oi.product_id
    where o.user_id = auth.uid()
      and p.digital_file_path = storage.objects.name
      and o.status in ('processing', 'completed')
  )
);
