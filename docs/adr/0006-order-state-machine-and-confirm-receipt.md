# 6. Order State Machine and Customer Confirm Receipt

Order status transitions follow a strict, guarded state machine where physical orders transition through `pending -> processing -> received -> completed` (or `pending -> cancelled`), enforced at the database layer via dedicated Security Definer RPCs.

## Context & Trade-offs

Previously, administrators could set arbitrary statuses via direct Supabase table updates, and customers lacked a mechanism to confirm delivery receipt for physical orders. This allowed invalid backward transitions (e.g. `completed -> processing`) and security vulnerabilities from direct table manipulation.

To resolve this:
1. **State Machine Transitions**:
   - `pending`: Admin can transition to `processing` (`process_order`); Customer can transition to `cancelled` (`cancel_my_order`).
   - `processing`: Customer can transition to `received` (`confirm_my_order_received`). Admin cannot alter status during this phase.
   - `received`: Admin can transition to `completed` (`complete_order`).
   - `completed` & `cancelled`: Strictly terminal states. No further transitions permitted.
2. **Database-Level Guardrails**:
   - Direct `UPDATE` policies on `public.orders` are dropped. All mutations MUST go through Security Definer RPCs.
   - Storage download policy for digital items permits downloads in `processing`, `received`, and `completed` states.
