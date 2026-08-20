import { Badge } from '@mantine/core';
import type { OrderStatus } from '../../../types/order';

/**
 * Returns a Mantine Badge component mapped to the appropriate color for a given order status.
 */
export function getOrderStatusBadge(status: OrderStatus) {
  switch (status) {
    case 'pending':
      return <Badge color="yellow" variant="light">Pending</Badge>;
    case 'processing':
      return <Badge color="blue" variant="light">Processing</Badge>;
    case 'received':
      return <Badge color="cyan" variant="light">Received</Badge>;
    case 'completed':
      return <Badge color="green" variant="light">Completed</Badge>;
    case 'cancelled':
      return <Badge color="red" variant="light">Cancelled</Badge>;
    default:
      return <Badge color="gray" variant="light">{status}</Badge>;
  }
}

/**
 * Returns an array of order statuses formatted for Mantine's Select component.
 */
export function getOrderStatusOptions() {
  return [
    { value: 'pending', label: 'Pending' },
    { value: 'processing', label: 'Processing' },
    { value: 'received', label: 'Received' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' }
  ];
}
