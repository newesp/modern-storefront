import type { Order } from '../../../types/order';

export function filterOrders(
  orders: Order[],
  query: string,
  status: string
): Order[] {
  const cleanQuery = query.trim().toLowerCase();

  return orders.filter((o) => {
    const matchesQuery =
      !cleanQuery ||
      o.id.toLowerCase().includes(cleanQuery) ||
      o.user_id.toLowerCase().includes(cleanQuery) ||
      o.order_items?.some((item) =>
        item.product_name.toLowerCase().includes(cleanQuery)
      );

    let matchesStatus = true;
    if (status !== 'all') {
      matchesStatus = o.status === status;
    }

    return matchesQuery && matchesStatus;
  });
}
