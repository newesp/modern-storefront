# Modern Storefront

A modern e-commerce storefront and admin dashboard built with React, TypeScript, Mantine, and Supabase.

## Language

**Product**:
A physical or digital item available for browsing and purchasing in the store. Includes price (in integer NTD), images, active status, and featured flag.
_Avoid_: Item, merchandise, SKU

**CartItem**:
A transient representation of a product in the customer's browser shopping cart stored in local storage. Contains product reference and requested quantity.
_Avoid_: Basket item, draft item

**Order**:
A recorded purchase intent submitted by an authenticated customer and processed atomically via database RPC.
_Avoid_: Transaction, purchase, invoice

**OrderItem**:
An immutable snapshot of a product and its price at the time an Order was placed.
_Avoid_: Line item, order detail

**Profile**:
The application-specific user account record linked to Supabase Auth, storing user display name and access control role.
_Avoid_: User account, member, sub

**Role**:
The authorization state of a profile, which is either `customer` or `admin`.
_Avoid_: Permission level, user type
