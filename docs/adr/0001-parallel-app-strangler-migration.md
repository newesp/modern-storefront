# 1. Parallel Application Strangler Migration Strategy

We build the V2 application as an independent project in `web-v2/` alongside the legacy CRA application in the same repository. We do not proxy routes dynamically at runtime; instead, we switch the deployment root once V2 reaches MVP feature parity and passes verification.

## Context & Trade-offs

The existing CRA + MUI storefront needs to be rewritten using React + Vite + TypeScript + Mantine + Supabase. Proxying routes dynamically between legacy CRA and new Vite app adds unnecessary proxy complexity for a demo project. Building in `web-v2/` allows clean separation, rollback safety, and zero interference with the existing legacy codebase.
