# 4. Cart Validation and Inventory Assumptions

Cart items are validated against the latest database state upon drawer open and checkout, but stock/inventory tracking is explicitly excluded from the MVP.

## Context & Trade-offs

The MVP scope excludes inventory management. However, when an item in a user's local cart is disabled (`active = false`) by an admin, or its price changes, the UI needs a mechanism to reconcile this. We decided:

1. **Inventory**: We assume infinite stock (up to a UI maximum of 99 per item). This constraint is documented here to guide future inventory system implementations. V2 MVP does not track or deduct stock.
2. **Detection**: The UI fetches fresh product data when the Cart Drawer opens or during checkout.
3. **Reconciliation**: Stale items (e.g. disabled products) are marked as disabled in the UI (quantity 0, price 0). The frontend automatically filters these disabled items out of the checkout payload to prevent the `create_demo_order` RPC from throwing `INVALID_CART_ITEM` due to `quantity < 1`.
