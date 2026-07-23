# 3. Direct Supabase RLS Access with Single-Provider Google OAuth

We eliminate the legacy Express backend server and interact directly with Supabase via `@supabase/supabase-js` using RLS and standard anon keys. Auth is strictly limited to Google OAuth.

## Context & Trade-offs

Maintaining a custom Express backend for administrative tasks exposed insecure admin endpoints and secret leakage risks. Moving all authorization logic to Postgres RLS policies and `public.is_admin()` function simplifies the architecture, improves security, and reduces operational maintenance.
