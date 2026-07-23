## Problem Statement

The existing e-commerce storefront is built on a legacy CRA (Create React App) + MUI architecture with direct Supabase access that includes insecure endpoints (e.g. Express server and client-side pricing). Maintaining and scaling this architecture is error-prone, insecure, and visually outdated. The storefront needs to be rewritten to meet modern web standards without immediately breaking the existing production app.

## Solution

Execute a Parallel Application Strangler Migration to build a modern React frontend (V2) using Vite, TypeScript, and Mantine within the same repository (`web-v2/`). The backend will transition to a fully serverless architecture using Supabase JS with strict Row Level Security (RLS) and dedicated Postgres RPCs (Remote Procedure Calls) for sensitive atomic operations like checkout and order cancellation, completely eliminating the legacy Express server.

## User Stories

1. As a customer, I want to view a list of active products on the homepage, so that I can discover items to buy.
2. As a customer, I want to view featured products prominently, so that I can see the most highly recommended items.
3. As a customer, I want to click on a product to view its details (price, description, images), so that I can evaluate whether to purchase it.
4. As a customer, I want to add products to my shopping cart, so that I can purchase multiple items at once.
5. As a customer, I want my shopping cart to persist across browser reloads, so that I don't lose my selected items if I close the tab.
6. As a customer, I want to be able to change the quantity of an item in my cart, so that I can buy the exact amount I need.
7. As a customer, I want to see a clear notification in my cart if an item I selected has been disabled or removed by an admin, so that I am aware it can no longer be purchased.
8. As a customer, I want invalid or disabled items to be automatically filtered out when I check out, so that my checkout process isn't blocked by stale data.
9. As a customer, I want to log in using my Google account, so that I can securely check out and track my orders.
10. As a customer, I want to see a demonstration checkout flow that calculates my total securely on the backend, so that my transaction data cannot be tampered with.
11. As a customer, I want to view a list of my past orders and their status, so that I can track my purchases.
12. As a customer, I want to cancel an order that is still in the "pending" state, so that I can correct a mistake before the store processes it.
13. As an admin, I want to log into the admin dashboard, so that I can manage the store's inventory and orders.
14. As an admin, I want to add new products with images, descriptions, and prices, so that customers can buy them.
15. As an admin, I want to edit existing products, so that I can update prices or correct typos.
16. As an admin, I want to toggle the active status of products, so that I can temporarily or permanently hide them from the storefront.
17. As an admin, I want to delete products and automatically remove their associated images from storage, so that I don't pay for unused storage space.
18. As an admin, I want to view all customer orders, so that I know what needs to be fulfilled.
19. As an admin, I want to update the status of an order (e.g., to "processing" or "completed"), so that the customer is informed of the fulfillment progress.

## Implementation Decisions

- **Migration Strategy**: Parallel Application Strangler Migration. V2 will live in `web-v2/` and coexist with legacy CRA until cutover. (ADR-0001)
- **Frontend Stack**: Vite, React, TypeScript, React Router, Mantine, Tabler Icons.
- **Backend Architecture**: Direct Supabase JS client access. Legacy Express server is deprecated. Auth is limited to Google OAuth. (ADR-0003)
- **Database Schema**: 
  - `products` (id, name, slug, description, price, image_paths, featured, active)
  - `orders` (id, user_id, status, total)
  - `order_items` (id, order_id, product_id, product_name, unit_price, quantity, line_total)
  - `profiles` (id, display_name, role)
- **Atomic Checkout**: Checkout is strictly handled by `create_demo_order(cart_items jsonb)` RPC. The RPC re-queries the database for active products and prices, completely ignoring client-side pricing to prevent tampering. (ADR-0002)
- **Cart Validation**: Cart UI reconciles state against the DB. Stale items are disabled and stripped from the checkout payload. Infinite inventory is assumed. (ADR-0004)
- **Order Cancellation**: Exclusively handled via `cancel_my_order(order_id uuid)` RPC, restricting cancellation to `status = 'pending'` and preventing RLS update vulnerabilities. (ADR-0005)

## Testing Decisions

- Tests should cover external behavior and integration points rather than implementation details.
- **Database Layer**: Supabase RPCs (`create_demo_order`, `cancel_my_order`) and RLS policies will be tested using SQL test scripts or pgTAP to ensure data isolation and security constraints (e.g. invalid item filtering, unauthorized status changes).
- **Frontend Integration Layer**: React components and contexts (e.g. `useCart`, `AuthProvider`) will be tested using Vitest and React Testing Library by mocking the Supabase JS client to verify core user flows like cart manipulation and route guards.

## Out of Scope

- Inventory and stock deduction logic.
- E2E browser testing frameworks (e.g. Cypress, Playwright).
- Realtime Supabase subscriptions.
- Alternative Auth providers (Email/Password, Facebook, etc.).
- Real payment gateway integrations (Stripe, etc.).
- Multi-tenancy, variants, coupons.

## Further Notes

- The project strictly uses `CONTEXT.md` for ubiquitous language definitions.
- Admin role assignments are manually executed via raw SQL for the MVP.
