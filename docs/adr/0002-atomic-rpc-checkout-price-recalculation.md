# 2. Atomic Checkout via Database RPC with Server-Side Price Calculation

We process checkout exclusively via the `create_demo_order` Supabase Postgres RPC function. Client-submitted prices and totals are strictly ignored.

## Context & Trade-offs

Allowing client applications to insert `orders` or `order_items` directly with client-provided prices creates severe security vulnerabilities. Calculating total price within a `SECURITY DEFINER` SQL function using current DB `products.price` ensures transaction integrity and prevents client tampering.
