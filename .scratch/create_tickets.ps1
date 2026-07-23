function Get-IssueNumber ($url) {
    if ($url -match 'issues/(\d+)') {
        return $matches[1]
    }
    return ""
}

Write-Output "Creating Ticket 1..."
$t1 = gh issue create --title "Scaffold V2 React Skeleton & Database Schema" --body "## Parent`n#1`n`n## What to build`nFoundation infrastructure. web-v2/ directory created with Vite, Mantine, React Router. Supabase DB schema (products, orders, profiles), RLS policies, and RPCs deployed. Include manual steps for user to create Supabase project.`n`n## Acceptance criteria`n- [ ] web-v2 initialized without legacy CRA overlap`n- [ ] Supabase schema migration and seed scripts ready`n- [ ] Manual Supabase setup instructions provided to user`n- [ ] Home page renders and queries products from DB successfully`n`n## Blocked by`n- None ¡X can start immediately" --label "ready-for-agent"
$n1 = Get-IssueNumber $t1

Write-Output "Creating Ticket 2..."
$t2 = gh issue create --title "Implement Product Browsing and Detail Views" --body "## Parent`n#1`n`n## What to build`nCustomers can visit the home page to see active and featured products, and click into a product detail page.`n`n## Acceptance criteria`n- [ ] Home page displays active products grid`n- [ ] Home page features section prominent`n- [ ] Product detail page displays full info`n`n## Blocked by`n- #$n1" --label "ready-for-agent"
$n2 = Get-IssueNumber $t2

Write-Output "Creating Ticket 3..."
$t3 = gh issue create --title "Implement Local Storage Cart Drawer" --body "## Parent`n#1`n`n## What to build`nCustomers can add products to a cart, view cart in Drawer, change quantities, persistent in localStorage. Automatically validates and drops stale items.`n`n## Acceptance criteria`n- [ ] Add to cart from Product Card/Detail`n- [ ] Drawer displays items with quantity controls`n- [ ] Persists across reload`n- [ ] Stale/inactive items automatically disabled and filtered`n`n## Blocked by`n- #$n2" --label "ready-for-agent"
$n3 = Get-IssueNumber $t3

Write-Output "Creating Ticket 4..."
$t4 = gh issue create --title "Implement Google OAuth & Demo Checkout" --body "## Parent`n#1`n`n## What to build`nGoogle login. Logged-in customers can execute demo checkout calling create_demo_order RPC. Success navigates to Order Success.`n`n## Acceptance criteria`n- [ ] Google OAuth login flow works`n- [ ] Checkout triggers create_demo_order RPC`n- [ ] Unauthenticated users prompted to login on checkout`n- [ ] Cart clears on success`n`n## Blocked by`n- #$n3" --label "ready-for-agent"
$n4 = Get-IssueNumber $t4

Write-Output "Creating Ticket 5..."
$t5 = gh issue create --title "Implement Customer Order History & Cancellation" --body "## Parent`n#1`n`n## What to build`nCustomers view past orders. If pending, can click Cancel to invoke cancel_my_order RPC.`n`n## Acceptance criteria`n- [ ] /orders page lists user's orders`n- [ ] Cancel button visible only for pending orders`n- [ ] Cancel button successfully cancels via RPC`n`n## Blocked by`n- #$n4" --label "ready-for-agent"
$n5 = Get-IssueNumber $t5

Write-Output "Creating Ticket 6..."
$t6 = gh issue create --title "Implement Admin Dashboard & Product CRUD" --body "## Parent`n#1`n`n## What to build`nAdmins access /admin to view stats, add/edit/delete products, upload images. Storage deletes on product delete.`n`n## Acceptance criteria`n- [ ] Admin route guard works`n- [ ] Dashboard shows stats`n- [ ] Product CRUD forms work with image upload`n- [ ] Storage cleanup successful on product delete`n`n## Blocked by`n- #$n4" --label "ready-for-agent"
$n6 = Get-IssueNumber $t6

Write-Output "Creating Ticket 7..."
$t7 = gh issue create --title "Implement Admin Order Status Management" --body "## Parent`n#1`n`n## What to build`nAdmins view all customer orders and update status (e.g. processing, completed).`n`n## Acceptance criteria`n- [ ] Admin orders list shows all orders`n- [ ] Status dropdown successfully updates order status`n`n## Blocked by`n- #$n6" --label "ready-for-agent"
$n7 = Get-IssueNumber $t7

Write-Output "Creating Ticket 8..."
$t8 = gh issue create --title "Execute V2 Production Cutover" --body "## Parent`n#1`n`n## What to build`nPoint deployment root to web-v2/. Remove legacy src/ and server/.`n`n## Acceptance criteria`n- [ ] Vercel/Deployment config updated`n- [ ] Legacy code deleted safely in standalone commit`n- [ ] Production smoke test passes`n`n## Blocked by`n- #$n5, #$n7" --label "ready-for-agent"
$n8 = Get-IssueNumber $t8

Write-Output "All tickets created successfully:"
Write-Output "1. $t1"
Write-Output "2. $t2"
Write-Output "3. $t3"
Write-Output "4. $t4"
Write-Output "5. $t5"
Write-Output "6. $t6"
Write-Output "7. $t7"
Write-Output "8. $t8"
