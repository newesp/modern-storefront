# 5. Customer Order Cancellation via Dedicated RPC

Customers can cancel their own orders only while the order is in the `pending` state, executed exclusively via a dedicated SQL RPC.

## Context & Trade-offs

Allowing customers to update the `orders` table via RLS could expose vulnerabilities (e.g., changing the `total` or setting status to `completed`). Furthermore, orders cannot be canceled once they reach the `processing` state to prevent operational race conditions (e.g., a customer canceling just as an admin marks the order as processing).

By using a dedicated `cancel_my_order(order_id)` RPC, we strictly encapsulate the state machine logic (`WHERE status = 'pending' AND user_id = auth.uid()`) and prevent unauthorized column updates. If an admin has already updated the order to processing, the RPC will safely affect 0 rows and return an error, preventing race condition side effects.
