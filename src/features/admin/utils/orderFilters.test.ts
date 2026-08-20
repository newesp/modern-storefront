import { describe, it, expect } from 'vitest';
import type { Order } from '../../../types/order';
import { filterOrders } from './orderFilters';

const sampleOrders: Order[] = [
  {
    id: 'order-1111-2222',
    user_id: 'user-alice',
    total: 3500,
    status: 'pending',
    created_at: '2026-07-23T10:00:00Z',
    updated_at: '2026-07-23T10:00:00Z',
    order_items: [
      { id: '1', order_id: 'order-1111-2222', product_id: 'p1', product_name: 'Ergonomic Chair', unit_price: 3500, quantity: 1, line_total: 3500, created_at: '' },
    ],
  },
  {
    id: 'order-3333-4444',
    user_id: 'user-bob',
    total: 2200,
    status: 'completed',
    created_at: '2026-07-22T10:00:00Z',
    updated_at: '2026-07-22T10:00:00Z',
    order_items: [
      { id: '2', order_id: 'order-3333-4444', product_id: 'p2', product_name: 'Keychron Keyboard', unit_price: 2200, quantity: 1, line_total: 2200, created_at: '' },
    ],
  },
  {
    id: 'order-5555-6666',
    user_id: 'user-alice',
    total: 800,
    status: 'cancelled',
    created_at: '2026-07-21T10:00:00Z',
    updated_at: '2026-07-21T10:00:00Z',
    order_items: [
      { id: '3', order_id: 'order-5555-6666', product_id: 'p3', product_name: 'Desk Lamp', unit_price: 800, quantity: 1, line_total: 800, created_at: '' },
    ],
  },
];

describe('orderFilters utility', () => {
  it('should return all orders when query and status are empty/all', () => {
    const result = filterOrders(sampleOrders, '', 'all');
    expect(result).toHaveLength(3);
  });

  it('should filter orders by order id, user id, or item product name', () => {
    const byId = filterOrders(sampleOrders, '1111', 'all');
    expect(byId).toHaveLength(1);
    expect(byId[0].id).toBe('order-1111-2222');

    const byUser = filterOrders(sampleOrders, 'alice', 'all');
    expect(byUser).toHaveLength(2);

    const byProductName = filterOrders(sampleOrders, 'Keyboard', 'all');
    expect(byProductName).toHaveLength(1);
    expect(byProductName[0].id).toBe('order-3333-4444');
  });

  it('should filter orders by status', () => {
    const pendingOnly = filterOrders(sampleOrders, '', 'pending');
    expect(pendingOnly).toHaveLength(1);
    expect(pendingOnly[0].id).toBe('order-1111-2222');

    const completedOnly = filterOrders(sampleOrders, '', 'completed');
    expect(completedOnly).toHaveLength(1);

    const cancelledOnly = filterOrders(sampleOrders, '', 'cancelled');
    expect(cancelledOnly).toHaveLength(1);

    const receivedOrder: Order = {
      id: 'order-7777-8888',
      user_id: 'user-charlie',
      total: 1500,
      status: 'received',
      created_at: '2026-07-23T11:00:00Z',
      updated_at: '2026-07-23T11:00:00Z',
      order_items: [],
    };
    const receivedOnly = filterOrders([...sampleOrders, receivedOrder], '', 'received');
    expect(receivedOnly).toHaveLength(1);
    expect(receivedOnly[0].id).toBe('order-7777-8888');
  });
});
