import type { Order } from '../../../types/order';

export function isWithinYears(dateString: string, years: number, now: Date = new Date()): boolean {
  const cutoff = new Date(now);
  cutoff.setFullYear(cutoff.getFullYear() - years);
  return new Date(dateString) >= cutoff;
}

export function filterOrders(
  orders: Order[],
  query: string,
  status: string,
  maxAgeYears?: number,
  now: Date = new Date()
): Order[] {
  const cleanQuery = query.trim().toLowerCase();

  return orders.filter((o) => {
    const matchesQuery =
      !cleanQuery ||
      o.id.toLowerCase().includes(cleanQuery) ||
      (o.user_id && o.user_id.toLowerCase().includes(cleanQuery)) ||
      o.order_items?.some((item) =>
        item.product_name.toLowerCase().includes(cleanQuery)
      );

    let matchesStatus = true;
    if (status !== 'all') {
      matchesStatus = o.status === status;
    }

    let matchesAge = true;
    if (maxAgeYears !== undefined && o.created_at) {
      matchesAge = isWithinYears(o.created_at, maxAgeYears, now);
    }

    return matchesQuery && matchesStatus && matchesAge;
  });
}
