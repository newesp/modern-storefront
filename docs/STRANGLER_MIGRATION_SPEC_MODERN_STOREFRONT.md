# Project Name

**Repository Name**

`modern-storefront`

**Application Name**

Modern Storefront

**Description**

A modern e-commerce storefront and admin dashboard built with React, TypeScript, Mantine and Supabase.

**Coding Agent Rule**

- Use `modern-storefront` consistently as the repository name, package name, README title, deployment project name, and documentation.
- Do not introduce or reuse legacy names such as `modern-storefront`.

---

# React Supabase Shopping Cart — 最小 Strangler Migration 規格

> Repository: `https://github.com/newesp/modern-storefront`  
> 目標：將既有 CRA + MUI + Supabase 練習專案，逐步替換為可公開展示的 Vite + React + TypeScript + Mantine + Supabase 網站。  
> 策略：保留舊系統作為功能參照，在同一個 repository 中建立獨立的新前端；逐功能搬移，完成驗收後一次切換部署入口。  
> 本規格以「最少依賴、最少後端服務、可安全公開 demo」為優先。

---

## 1. 給 Coding Agent 的執行指令

1. 從 `main` 建立分支：`migration/v2-mantine`。
2. 不要直接重寫或刪除舊 CRA 程式。
3. 在 repository 根目錄新增獨立資料夾 `web-v2/`。
4. 所有新程式使用 TypeScript。
5. UI 全面使用 Mantine，不混用 MUI。
6. 不建立新的 Express server。
7. 不在瀏覽器或 repository 中使用 Supabase `service_role` key。
8. 使用 Supabase Auth、Postgres、Storage、RLS 與 SQL RPC 完成 MVP。
9. 每完成一個 Phase，執行：
   - `npm run lint`
   - `npm run typecheck`
   - `npm run build`
10. 每個 Phase 使用獨立 commit，commit message 需能表示完成內容。
11. 未列於 MVP Scope 的功能不得自行擴充。
12. 遇到舊程式與本規格衝突時，以本規格為準。
13. 完成後輸出：
   - 實作摘要
   - 新增與修改檔案清單
   - Supabase 手動設定步驟
   - 尚未完成或需人工確認事項
   - 測試與 build 結果

---

## 2. 決策摘要

### 2.1 採用的技術

- Vite
- React
- TypeScript
- React Router
- Mantine
- Supabase JS
- Supabase Auth
- Supabase Postgres
- Supabase Storage
- Supabase RLS
- Supabase SQL function / RPC
- React Context：僅用於 Auth 與 Cart
- `localStorage`：保存 demo 購物車

### 2.2 不採用

- Create React App
- MUI
- React Toastify
- 舊 Express server
- 自建 JWT
- Supabase service-role browser access
- Redux、Zustand
- TanStack Query
- Prisma、Drizzle
- 真實付款
- 第三方購物車或 commerce framework
- Runtime proxy 或同一部署中混合新舊頁面
- 使用者管理後台
- 多租戶、SKU variant、優惠券、庫存保留

### 2.3 Strangler 形式

採用最簡化的 Parallel Application Strangler：

```text
Legacy CRA
  └─ 保持可執行，只作功能與畫面參照

web-v2/
  └─ 建立新應用
      ├─ 商品瀏覽
      ├─ Auth
      ├─ Cart
      ├─ Demo Checkout
      ├─ My Orders
      └─ Admin Products / Orders

完成驗收
  └─ 將部署入口切換至 web-v2
      └─ 再移除 Legacy CRA 與 server
```

本次不做逐 route proxy。對小型 demo 而言，建立代理層的成本高於效益。

---

## 3. MVP Scope

### 3.1 公開頁面

| Route | 頁面 | 必要功能 |
|---|---|---|
| `/` | 首頁 | Hero、精選商品、全部商品 |
| `/products/:id` | 商品詳情 | 圖片、名稱、描述、價格、加入購物車 |
| `/orders` | 我的訂單 | 僅登入者可看自己的訂單 |
| `/order-success/:id` | 訂單完成 | 顯示訂單編號、件數、總額 |
| `*` | 404 | 返回首頁 |

### 3.2 Auth

- MVP 僅使用 Google OAuth
- 不做 Email/password 註冊
- 不做 Email/password 登入
- 不做忘記密碼
- 登出
- Session reload 後維持
- 未登入者結帳時開啟登入 Modal
- 登入完成後可重新執行結帳
- OAuth redirect 完成後返回原網站
- Production 與 local redirect URL 必須分別設定

### 3.3 購物車

- 加入商品
- 增加數量
- 減少數量
- 移除商品
- 清空購物車
- 顯示總件數與總額
- 使用 `localStorage` 保存
- Cart UI 使用 Mantine `Drawer`
- 商品停用或不存在時，結帳 RPC 必須拒絕或忽略並回傳明確錯誤
- Client 顯示價格只供 UI 使用，正式訂單金額必須由資料庫重新計算

### 3.4 Demo Checkout

- 無真實付款
- 使用者必須登入
- 顯示「這是展示流程，不會產生實際交易」
- 使用 Supabase RPC `create_demo_order`
- RPC 根據資料庫商品價格建立訂單
- 成功後清空 Cart
- 導向 `/order-success/:id`
- 禁止前端直接 insert `orders` 或 `order_items`

### 3.5 Admin

| Route | 頁面 | 功能 |
|---|---|---|
| `/admin` | Dashboard | 商品數、訂單數、待處理訂單數 |
| `/admin/products` | 商品管理 | 列表、新增、編輯、啟用/停用、刪除 |
| `/admin/orders` | 訂單管理 | 列表、查看內容、更新訂單狀態 |

Admin 不包含：

- 建立或刪除 Auth users
- 修改其他使用者資料
- 角色管理 UI
- 營收圖表
- CSV export
- 批次操作

管理員由人工 SQL 指定。

---

## 4. Legacy 資產處理

### 4.1 搬移概念，不直接複製 UI

| Legacy | 新系統 |
|---|---|
| `src/context/AuthContext.jsx` | `web-v2/src/features/auth/AuthProvider.tsx` |
| `src/context/CartContext.jsx` | `web-v2/src/features/cart/CartProvider.tsx` |
| `src/components/ProductGrid.jsx` | `web-v2/src/features/products/ProductGrid.tsx` |
| `src/components/ProductCard.jsx` | `web-v2/src/features/products/ProductCard.tsx` |
| `src/components/CartDropdown.jsx` | `web-v2/src/features/cart/CartDrawer.tsx` |
| `src/pages/ProductDetail.jsx` | `web-v2/src/pages/ProductDetailPage.tsx` |
| `src/pages/MyOrders.jsx` | `web-v2/src/pages/MyOrdersPage.tsx` |
| `src/admin/Products.jsx` | `web-v2/src/pages/admin/AdminProductsPage.tsx` |
| `src/admin/Orders.jsx` | `web-v2/src/pages/admin/AdminOrdersPage.tsx` |
| MUI components | Mantine components |
| React Toastify | Mantine Notifications |
| Express admin APIs | Supabase RLS + RPC |
| `products.image_urls` / `images` 混合模型 | 單一 `products.image_paths` 模型 |

### 4.2 不搬移

- `server/`
- 舊 `/api/admin/users`
- `src/admin/Users.jsx`
- MUI theme 與 MUI-specific layout
- `dangerouslySetInnerHTML`
- CRA 設定
- 舊 Supabase environment variable 名稱
- 任何 service-role key 邏輯
- 直接信任 `user_metadata.role` 的權限判斷

---

## 5. 新專案初始化

在 repository 根目錄執行：

```bash
npm create vite@latest web-v2 -- --template react-ts
cd web-v2

npm install
npm install \
  @mantine/core \
  @mantine/hooks \
  @mantine/form \
  @mantine/notifications \
  @tabler/icons-react \
  @supabase/supabase-js \
  react-router-dom

npm install -D eslint prettier
```

若 scaffold 已提供 ESLint，不要重複建立衝突設定。

### 5.1 必要 scripts

`web-v2/package.json` 至少包含：

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "preview": "vite preview"
  }
}
```

---

## 6. 目錄結構

```text
web-v2/
├─ public/
├─ src/
│  ├─ app/
│  │  ├─ App.tsx
│  │  ├─ AppProviders.tsx
│  │  ├─ router.tsx
│  │  └─ theme.ts
│  ├─ components/
│  │  ├─ AppErrorBoundary.tsx
│  │  ├─ EmptyState.tsx
│  │  ├─ LoadingScreen.tsx
│  │  └─ RouteGuard.tsx
│  ├─ features/
│  │  ├─ auth/
│  │  │  ├─ AuthModal.tsx
│  │  │  ├─ AuthProvider.tsx
│  │  │  ├─ useAuth.ts
│  │  │  └─ types.ts
│  │  ├─ cart/
│  │  │  ├─ CartDrawer.tsx
│  │  │  ├─ CartProvider.tsx
│  │  │  ├─ cartStorage.ts
│  │  │  └─ useCart.ts
│  │  ├─ products/
│  │  │  ├─ ProductCard.tsx
│  │  │  ├─ ProductForm.tsx
│  │  │  ├─ ProductGrid.tsx
│  │  │  ├─ productApi.ts
│  │  │  └─ types.ts
│  │  └─ orders/
│  │     ├─ OrderDetails.tsx
│  │     ├─ orderApi.ts
│  │     └─ types.ts
│  ├─ layouts/
│  │  ├─ AdminLayout.tsx
│  │  └─ StoreLayout.tsx
│  ├─ lib/
│  │  ├─ env.ts
│  │  ├─ money.ts
│  │  ├─ storage.ts
│  │  └─ supabase.ts
│  ├─ pages/
│  │  ├─ HomePage.tsx
│  │  ├─ MyOrdersPage.tsx
│  │  ├─ NotFoundPage.tsx
│  │  ├─ OrderSuccessPage.tsx
│  │  ├─ ProductDetailPage.tsx
│  │  └─ admin/
│  │     ├─ AdminDashboardPage.tsx
│  │     ├─ AdminOrdersPage.tsx
│  │     └─ AdminProductsPage.tsx
│  ├─ main.tsx
│  └─ vite-env.d.ts
├─ .env.example
├─ index.html
├─ package.json
└─ README.md

supabase/
├─ migrations/
│  └─ 0001_initial_schema.sql
└─ seed.sql
```

`supabase/` 放在 repository 根目錄，不放入 `web-v2/`。

---

## 7. Environment Variables

`web-v2/.env.example`：

```dotenv
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

建立 `src/lib/env.ts`，在啟動時驗證：

- `VITE_SUPABASE_URL` 必須存在
- `VITE_SUPABASE_ANON_KEY` 必須存在
- 缺少時直接 throw 明確錯誤

禁止加入：

```dotenv
SUPABASE_SERVICE_ROLE_KEY=
```

`.env` 必須在 `.gitignore`。

---

## 8. Supabase 重建

### 8.1 人工建立 Supabase project

人工操作：

1. 建立新的 Supabase project。
2. 記錄 Project URL 與 anon key。
3. 在 Authentication 設定 Site URL 與 Redirect URLs：
   - Local: `http://localhost:5173`
   - Production: 實際部署網址
4. 啟用 Google OAuth Provider。
5. 在 Google Cloud Console 建立 OAuth Client。
6. 將 Supabase 提供的 callback URL 填入 Google OAuth Authorized redirect URIs。
7. 將 Google Client ID 與 Client Secret 填回 Supabase Google Provider 設定。
8. 建立 public bucket：`product-images`。
9. 執行 `supabase/migrations/0001_initial_schema.sql`。
10. 執行 `supabase/seed.sql`。
11. 使用 Google OAuth 登入一次，建立管理員帳號。
12. 使用 SQL 將該帳號設為 admin。

### 8.1.1 Coding Agent 可處理與不可處理的範圍

除了 Supabase project 建立與第三方 OAuth 憑證設定外，其餘大多數工作可由 coding agent 協助產生與執行。

Coding agent 可處理：

- 建立 `supabase/migrations/*.sql`
- 建立 tables、indexes、functions、triggers
- 建立 RLS policies
- 建立 Storage policies
- 建立 `seed.sql`
- 建立 Google OAuth 前端整合
- 建立 Supabase client 與環境變數驗證
- 建立 profile sync、route guard、admin guard
- 使用 Supabase CLI 執行 migration
- 使用 Supabase CLI 執行 seed
- 在已登入且具權限的 CLI 環境中 push schema
- 驗證 lint、typecheck、build
- 提供需要人工執行的 SQL 與設定清單

Coding agent 通常無法自行完成，或需要人工授權：

- 在 Supabase Dashboard 建立新 project
- 取得並保存 Project URL、anon key
- 在 Google Cloud Console 建立 OAuth Client
- 取得 Google Client ID 與 Client Secret
- 將 Google OAuth credentials 填入 Supabase Dashboard
- 設定 production Site URL 與 Redirect URLs
- 第一次使用 Google 帳號登入
- 決定哪個 user 應升級為 admin
- 執行任何需要瀏覽器登入、二次驗證或帳務確認的操作
- 確認 production secret 已正確放入部署平台

若 coding agent 所在環境已安裝 Supabase CLI，且使用者已完成 `supabase login` 與 project link，則 migration、seed 與 policy 部署可由 agent 執行；否則 agent 應只產生檔案與命令，不得假設遠端已部署完成。

### 8.2 資料表

#### `profiles`

```sql
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'customer'
    check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

#### `products`

```sql
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  price integer not null check (price >= 0),
  image_paths text[] not null default '{}',
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

金額統一以新台幣整數保存，不使用浮點數。

#### `orders`

```sql
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  status text not null default 'pending'
    check (status in ('pending', 'processing', 'received', 'completed', 'cancelled')),
  total integer not null check (total >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

#### `order_items`

```sql
create table public.order_items (
  id bigint generated by default as identity primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit_price integer not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total integer generated always as (unit_price * quantity) stored
);
```

### 8.3 Index

```sql
create index products_active_created_at_idx
  on public.products (active, created_at desc);

create index products_featured_idx
  on public.products (featured)
  where active = true;

create index orders_user_created_at_idx
  on public.orders (user_id, created_at desc);

create index order_items_order_id_idx
  on public.order_items (order_id);
```

### 8.4 Updated-at trigger

建立共用 trigger function，自動更新：

- `profiles.updated_at`
- `products.updated_at`
- `orders.updated_at`

### 8.5 Signup profile trigger

Auth user 建立後，自動建立 `profiles`：

```sql
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;
```

建立 `on_auth_user_created` trigger。

### 8.6 Admin helper

```sql
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;
```

不得以 client-side `user_metadata.role` 作為真正授權依據。

---

## 9. RLS 規格

所有 public tables 必須啟用 RLS。

### 9.1 `profiles`

- 使用者可 select 自己的 profile。
- 使用者可 update 自己的 `display_name`。
- 一般使用者不得修改 `role`。
- Admin 可 select 全部；MVP 不需建立 UI。
- 禁止 client insert/delete。

注意：如果單一 update policy 無法阻止 role 被修改，改用：
- column-level grant；或
- RPC 更新 display name。

### 9.2 `products`

Public：

- anon/authenticated 可 select `active = true` 的商品。

Admin：

- 可 select 全部商品。
- 可 insert。
- 可 update。
- 可 delete。

### 9.3 `orders`

Customer：

- 可 select `user_id = auth.uid()` 的訂單。
- 禁止直接 insert。
- 禁止 update。
- 禁止 delete。

Admin：

- 可 select 全部。
- 可 update `status`。
- MVP 不提供 delete。

### 9.4 `order_items`

Customer：

- 可 select 屬於自己 order 的 items。
- 禁止直接 insert/update/delete。

Admin：

- 可 select 全部。

### 9.5 Storage：`product-images`

- Public 可 read。
- 僅 Admin 可 insert/update/delete。
- 上傳 path 格式：

```text
products/{product_id}/{uuid}.{extension}
```

- 限制圖片類型：
  - `image/jpeg`
  - `image/png`
  - `image/webp`
- 單檔上限：5 MB。
- 前端最多 5 張商品圖。

Storage policy 使用 `public.is_admin()` 判斷。

---

## 10. 原子化 Demo Checkout RPC

建立：

```sql
create or replace function public.create_demo_order(
  cart_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  new_order_id uuid;
  calculated_total integer;
  invalid_count integer;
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

  with requested as (
    select
      (item ->> 'product_id')::uuid as product_id,
      (item ->> 'quantity')::integer as quantity
    from jsonb_array_elements(cart_items) item
  )
  select sum(p.price * r.quantity)
  into calculated_total
  from requested r
  join public.products p on p.id = r.product_id
  where p.active = true;

  insert into public.orders (user_id, total)
  values (auth.uid(), calculated_total)
  returning id into new_order_id;

  insert into public.order_items (
    order_id,
    product_id,
    product_name,
    unit_price,
    quantity
  )
  select
    new_order_id,
    p.id,
    p.name,
    p.price,
    r.quantity
  from (
    select
      (item ->> 'product_id')::uuid as product_id,
      (item ->> 'quantity')::integer as quantity
    from jsonb_array_elements(cart_items) item
  ) r
  join public.products p on p.id = r.product_id
  where p.active = true;

  return new_order_id;
end;
$$;
```

只授權給 `authenticated`：

```sql
revoke all on function public.create_demo_order(jsonb) from public;
grant execute on function public.create_demo_order(jsonb) to authenticated;
```

Client request 格式：

```ts
type CheckoutItem = {
  product_id: string;
  quantity: number;
};
```

前端不得傳入：

- price
- total
- product name
- user ID
- order status

---

## 11. TypeScript Domain Types

最低限度建立：

```ts
export type UserRole = 'customer' | 'admin';

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'received'
  | 'completed'
  | 'cancelled';

### 11.1 Order Lifecycle State Machine

```text
pending
  ├─ Admin    → processing (via process_order RPC)
  └─ Customer → cancelled  (via cancel_my_order RPC)

processing
  └─ Customer → received   (via confirm_my_order_received RPC)

received
  └─ Admin    → completed  (via complete_order RPC)

completed (terminal state)
cancelled (terminal state)
```

- `completed` 與 `cancelled` 為 terminal states，不可逆亦不可再變更。
- 禁止任何 backward transition。
- 所有狀態變更皆透過 Security Definer RPC 執行，禁止直接 table `UPDATE`。

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  image_paths: string[];
  featured: boolean;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  imagePath: string | null;
  quantity: number;
}

export interface Order {
  id: string;
  user_id: string;
  status: OrderStatus;
  total: number;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: number;
  order_id: string;
  product_id: string | null;
  product_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}
```

Cart 的名稱與價格可供離線 UI 顯示，但 checkout 不可相信它們。

---

## 12. Mantine UI 規格

### 12.1 Provider

`AppProviders.tsx` 必須包覆：

```tsx
<MantineProvider theme={theme}>
  <Notifications />
  <AuthProvider>
    <CartProvider>{children}</CartProvider>
  </AuthProvider>
</MantineProvider>
```

必要 CSS imports：

```ts
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
```

### 12.2 Theme

建立簡單一致的 theme：

- Primary color：`indigo` 或 Mantine 內建單一主色。
- Default radius：`md`。
- Buttons、Cards、Inputs 使用一致 radius。
- 不自訂大量 hex 色碼。
- 支援 light mode 即可；dark mode 非 MVP。
- 全站最大內容寬度：`1200px`。

### 12.3 Store Layout

使用 `AppShell`：

- Header：
  - Logo / 店名
  - 商品入口
  - 我的訂單
  - Login / User menu
  - Cart `ActionIcon` + `Indicator`
- Mobile：
  - 使用 `Burger`
  - 導覽使用 `Drawer`
- Cart：
  - 使用右側 `Drawer`
- Auth：
  - 使用 `Modal`
- Feedback：
  - 使用 Mantine Notifications
- 確認刪除：
  - 使用 Mantine `Modal` 或 confirm modal
  - 禁止 `window.confirm`

### 12.4 Home

組成：

1. Hero
2. 精選商品
3. 全部商品

Product grid：

```text
mobile: 1 column
small tablet: 2 columns
desktop: 3–4 columns
```

使用：

- `Container`
- `Stack`
- `Group`
- `SimpleGrid`
- `Card`
- `Image`
- `Text`
- `Title`
- `Button`
- `Badge`
- `Skeleton`

### 12.5 Product Card

顯示：

- 第一張圖片，無圖片時顯示 placeholder
- 商品名稱
- 格式化後價格
- 精選 Badge
- 查看詳情
- 加入購物車

Card 內不得塞入完整描述。

### 12.6 Product Detail

- 圖片區
- 名稱
- 價格
- 完整描述
- 加入購物車
- 商品停用或不存在時顯示 404/empty state
- 不需要評論、規格 variant、庫存數量

### 12.7 Orders

Customer：

- Desktop 使用 `Table`
- Mobile 使用 `Card` list
- 顯示訂單編號前 8 碼、日期、狀態、總額
- 點擊後用 `Modal` 顯示 order items

Admin：

- 使用 Mantine `Table`
- 可依 status 篩選
- 使用 `Select` 更新 status
- 更新前顯示確認 Modal

### 12.8 Product Admin Form

使用 `@mantine/form`。

欄位：

- Name：required，2–100 chars
- Slug：required，小寫、數字、`-`
- Description：max 5000 chars
- Price：integer，>= 0
- Featured：boolean
- Active：boolean
- Images：0–5 files

行為：

1. 新增商品時先建立 product。
2. 取得 product ID。
3. 上傳圖片到指定 path。
4. 更新 `image_paths`。
5. 任一步驟失敗需顯示 notification。
6. 上傳部分成功時，不得假裝整體成功。
7. 編輯時可：
   - 保留現有圖片
   - 刪除指定圖片
   - 新增圖片
8. 刪除商品前先刪除 Storage objects，再刪 product。
9. 若 Storage 刪除失敗，不刪 product，並顯示錯誤。

---

## 13. Auth 行為

### 13.1 AuthProvider state

```ts
interface AuthContextValue {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  isAdmin: boolean;
  signInWithGoogle(): Promise<void>;
  signOut(): Promise<void>;
  refreshProfile(): Promise<void>;
  openAuthModal(): void;
  closeAuthModal(): void;
}
```

### 13.2 Session 初始化

1. `supabase.auth.getSession()`
2. 有 user 時讀取 `profiles`
3. 訂閱 `onAuthStateChange`
4. Google OAuth callback 完成後同步 session 與 profile
5. 登出後清除 user/profile state
6. Component unmount 時 unsubscribe

### 13.3 Google OAuth 行為

`signInWithGoogle()` 必須使用：

```ts
await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: {
    redirectTo: window.location.origin,
  },
});
```

要求：

- 不建立 Email/password 表單。
- Auth Modal 只顯示「使用 Google 登入」按鈕。
- OAuth 開始前可記錄 pending checkout 狀態。
- OAuth 返回後若 session 已建立，使用者可重新執行結帳。
- 不得依賴 URL 中未驗證的 user 資訊。
- 不得把 Google access token 寫入 localStorage。
- Supabase session storage 採 SDK 預設即可。

### 13.4 Route Guards

- `/orders`：需登入
- `/admin/*`：需登入且 `profiles.role = 'admin'`
- Loading 期間顯示 `LoadingScreen`
- 未登入導回 `/` 並開啟 Auth Modal
- 非 admin 顯示 403 EmptyState，不只做 UI 隱藏
- 真正資料權限仍由 RLS 保護

---

## 14. Data Access 規則

不得在 page component 中散落 Supabase query。

所有 query 放在：

- `features/products/productApi.ts`
- `features/orders/orderApi.ts`
- `features/auth/AuthProvider.tsx` 或 `authApi.ts`

範例 API：

```ts
getActiveProducts(): Promise<Product[]>
getFeaturedProducts(): Promise<Product[]>
getProductById(id: string): Promise<Product | null>

getMyOrders(): Promise<OrderWithItems[]>
createDemoOrder(items: CheckoutItem[]): Promise<string>

adminGetProducts(): Promise<Product[]>
adminCreateProduct(input: ProductInput): Promise<Product>
adminUpdateProduct(id: string, input: ProductInput): Promise<Product>
adminDeleteProduct(id: string): Promise<void>

adminGetOrders(status?: OrderStatus): Promise<OrderWithItems[]>
adminUpdateOrderStatus(id: string, status: OrderStatus): Promise<void>
```

Error handling：

- API function throw typed or normalized `Error`
- UI 捕捉並顯示 Mantine notification
- 不在 production UI 顯示完整資料庫錯誤內容
- Console 可保留必要診斷，但不得 log token、session、key

---

## 15. Cart 規格

### 15.1 Storage key

```text
shopping-cart-v2
```

### 15.2 Cart state

- 初始化時 try/catch JSON parse。
- 無效資料回退為空陣列。
- 相同 product ID 合併數量。
- 單品最大數量 99。
- quantity <= 0 時移除。
- 每次變更同步至 localStorage。
- `totalCount` 與 `displayTotal` 由 state 計算。
- Checkout payload 只包含 `product_id` 與 `quantity`。

### 15.3 Checkout 狀態

Button 必須有 loading/disabled 防止重複點擊。

成功流程：

```text
Confirm
  → call create_demo_order
  → receive order_id
  → clear cart
  → close drawer/modal
  → navigate /order-success/{order_id}
```

失敗流程：

- 保留購物車
- 關閉 loading
- 顯示錯誤 notification
- 不導頁

---

## 16. Seed Data

`supabase/seed.sql` 至少建立 8 筆商品：

- 4 筆 featured
- 所有商品 active
- 價格使用合理整數
- 使用不同名稱與描述
- 初始 `image_paths = '{}'`

不得依賴外部圖片 URL。圖片可在 Admin UI 上傳，或使用本地 placeholder。

Seed 必須可重複執行，建議使用固定 slug + `on conflict (slug) do update`。

---

## 17. Migration Phases

## Phase 0 — 保護 Legacy

### 工作

- 建立 `migration/v2-mantine` branch。
- 確認舊 CRA 仍可讀取。
- 不修舊 MUI UI。
- 在根 README 加入 migration 說明。
- 確認 `.env`、service-role key 未被 commit。
- 若歷史中曾提交 secret，只在最終報告提醒需 rotate；本次不重寫 Git history。

### 驗收

- Legacy 未被破壞。
- `web-v2/` 尚未取代任何 production 入口。

---

## Phase 1 — V2 Skeleton

### 工作

- 建立 Vite React TypeScript app。
- 安裝 Mantine、Router、Supabase。
- 建立 providers、theme、router、layouts。
- 建立 Home placeholder、404、Loading、ErrorBoundary。
- 建立 `.env.example`。
- 建立 README 執行說明。

### 驗收

- `npm run dev` 可啟動。
- `/`、`/admin`、未知 route 可正確顯示。
- 無 MUI import。
- lint/typecheck/build 通過。

---

## Phase 2 — Supabase Schema

### 工作

- 建立 `supabase/migrations/0001_initial_schema.sql`。
- 建立 tables、indexes、triggers、RLS、Storage policies。
- 建立 `create_demo_order` RPC。
- 建立 `seed.sql`。
- 在 README 寫明人工設定步驟。

### 驗收

- Migration 可在空 Supabase project 執行。
- anon 只能讀 active products。
- customer 只能讀自己的 orders。
- customer 無法直接 insert orders。
- admin 可 CRUD products。
- 非 admin 無法 CRUD products。
- RPC 會重新計價。

---

## Phase 3 — Product Browsing

### 工作

- Supabase client。
- Product types/API。
- Home、ProductGrid、ProductCard。
- Product detail。
- Storage public URL helper。
- Loading、empty、error state。
- Responsive Mantine UI。

### 驗收

- Seed 商品可顯示。
- Featured 與全部商品區塊正確。
- 商品詳情可開啟。
- 無圖片時不破版。
- refresh 不出錯。

---

## Phase 4 — Auth + Cart + Checkout

### 工作

- AuthProvider。
- 僅含 Google OAuth 的 AuthModal。
- CartProvider。
- CartDrawer。
- Checkout confirm modal。
- `create_demo_order` RPC integration。
- Order success page。

### 驗收

- Google OAuth 登入、登出正常。
- OAuth callback 後 session 正常建立。
- Reload 後 session 維持。
- 未登入結帳會要求登入。
- 登入後可重新結帳。
- Client 修改 localStorage price 不會改變訂單總額。
- 連點不會建立重複訂單。
- 成功後 Cart 清空。

---

## Phase 5 — My Orders + Admin

### 工作

- My Orders。
- Admin route guard。
- Admin dashboard。
- Admin products CRUD + image upload。
- Admin orders list + status update。
- 移除 Users 管理需求。

### 驗收

- Customer 看不到其他人的訂單。
- Customer 無法呼叫 Admin CRUD。
- Admin 可新增、修改、停用與刪除商品。
- Admin 可更新訂單狀態。
- Storage policy 正常。
- 所有破壞性操作有 Mantine 確認 Modal。

---

## Phase 6 — Cutover

### 工作

完成所有 V2 驗收後：

1. 將部署 Root Directory 指向 `web-v2`。
2. 設定 production environment variables。
3. 設定 SPA fallback。
4. 設定 Supabase production redirect URL。
5. 執行 production smoke test。
6. 更新 repository 根 README。
7. 將 legacy 標記為 deprecated。
8. 確認一個 release 後，再以獨立 PR 移除：
   - 舊 `src/`
   - 舊 CRA config
   - `server/`
   - MUI dependencies

不要在同一個 cutover commit 中同時大量刪除 legacy，避免無法快速 rollback。

### 驗收

- Production `/products/:id` refresh 不會 404。
- Auth redirect 正確。
- Product images 可讀取。
- Customer checkout 正常。
- Admin CRUD 正常。
- Browser console 無重大錯誤。
- 無 service-role key 暴露。

---

## 18. Deployment

優先使用 Vercel 或同類靜態前端部署。

設定：

- Root Directory：`web-v2`
- Build Command：`npm run build`
- Output Directory：`dist`
- Environment：
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`

需要 SPA rewrite，使所有 route 回傳 `index.html`。

不得部署 legacy Express server。

---

## 19. 最低測試要求

本次不強制完整測試框架，但至少完成人工 smoke test。

### Public

- 首頁載入
- 商品詳情
- 404
- Responsive header
- Cart add/update/remove
- Cart reload persistence

### Auth

- Google OAuth 登入
- OAuth callback
- 登出
- Reload session
- 未登入保護 route

### Checkout

- 空購物車不可 checkout
- 未登入不可 checkout
- Client 假價格不影響 DB 訂單
- 成功建立 order + order_items
- 失敗不清空 cart
- 重複 click 被 disabled

### RLS

使用 customer 與 admin 各測一次：

- customer 不能讀他人 order
- customer 不能 CRUD product
- customer 不能直接 insert order
- admin 可 CRUD product
- admin 可查看與更新 order
- anon 只能看 active products

### Build

```bash
npm run lint
npm run typecheck
npm run build
```

三者必須全部成功。

---

## 20. Definition of Done

只有全部符合才視為完成：

- [ ] 新 V2 位於 `web-v2/`
- [ ] Vite + React + TypeScript
- [ ] UI 僅使用 Mantine
- [ ] Legacy 保持可 rollback
- [ ] 新 Supabase schema 可從空 project 建立
- [ ] Google OAuth Auth 可用
- [ ] 商品瀏覽可用
- [ ] Cart 可用
- [ ] Demo checkout 可用
- [ ] Order total 由 DB 計算
- [ ] My Orders 可用
- [ ] Admin Products 可用
- [ ] Admin Orders 可用
- [ ] RLS 已啟用並通過 smoke test
- [ ] Storage policy 已啟用
- [ ] 無 service-role key 進入 browser
- [ ] 無裸露 Express admin API
- [ ] 無 MUI dependency 進入 V2
- [ ] 無 `window.confirm`
- [ ] 無 `dangerouslySetInnerHTML`
- [ ] 無 TypeScript error
- [ ] lint/typecheck/build 通過
- [ ] README 包含 local setup、Supabase setup、deployment
- [ ] Production route refresh 正常
- [ ] Coding agent 提供完成報告

---

## 21. 明確非目標

Coding agent 不得自行加入：

- Stripe 或任何付款服務
- 商品庫存扣減
- Variant / SKU
- 優惠碼
- 運費與地址
- Email 通知
- Email/password 註冊與登入
- Password reset
- 使用者管理
- 商品評論
- Wishlist
- Realtime subscription
- 搜尋引擎
- Analytics
- SSR / Next.js
- Edge Function
- Express / Hono server
- ORM
- PWA
- Dark mode
- i18n
- E2E framework
- CI/CD workflow

上述功能應在 V2 MVP 完成後另開規格與 PR。

---

## 22. Coding Agent 最終回報格式

```md
# Migration Implementation Report

## Completed Phases
- Phase ...

## Architecture Changes
- ...

## Files Added
- ...

## Files Modified
- ...

## Supabase Manual Steps
1. ...

## Verification
- npm run lint: PASS/FAIL
- npm run typecheck: PASS/FAIL
- npm run build: PASS/FAIL

## Smoke Test Results
- ...

## Security Checks
- RLS:
- Storage policies:
- service-role exposure:
- admin authorization:

## Remaining Manual Work
- ...

## Known Limitations
- ...
```
