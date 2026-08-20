import { describe, it, expect } from 'vitest';
import type { Order } from '../../../types/order';
import { filterOrders, isWithinYears } from './orderFilters';

const now = new Date('2026-07-23T12:00:00Z');

const sampleOrders: Order[] = [
  {
    id: 'order-recent-1',
    user_id: 'user-alice',
    total: 3500,
    status: 'pending',
    created_at: '2026-07-23T10:00:00Z',
    updated_at: '2026-07-23T10:00:00Z',
    order_items: [
      { id: '1', order_id: 'order-recent-1', product_id: 'p1', product_name: 'Ergonomic Chair', unit_price: 3500, quantity: 1, line_total: 3500, created_at: '' },
    ],
  },
  {
    id: 'order-1year-old',
    user_id: 'user-bob',
    total: 2200,
    status: 'completed',
    created_at: '2025-07-23T10:00:00Z',
    updated_at: '2025-07-23T10:00:00Z',
    order_items: [
      { id: '2', order_id: 'order-1year-old', product_id: 'p2', product_name: 'Keychron Keyboard', unit_price: 2200, quantity: 1, line_total: 2200, created_at: '' },
    ],
  },
  {
    id: 'order-3years-old',
    user_id: 'user-alice',
    total: 800,
    status: 'cancelled',
    created_at: '2023-01-01T10:00:00Z',
    updated_at: '2023-01-01T10:00:00Z',
    order_items: [
      { id: '3', order_id: 'order-3years-old', product_id: 'p3', product_name: 'Desk Lamp', unit_price: 800, quantity: 1, line_total: 800, created_at: '' },
    ],
  },
];

describe('orderFilters utility', () => {
  it('should return all orders when query and status are empty/all and no maxAgeYears', () => {
    const result = filterOrders(sampleOrders, '', 'all', undefined, now);
    expect(result).toHaveLength(3);
  });

  it('should filter orders by order id or item product name', () => {
    const byId = filterOrders(sampleOrders, 'recent', 'all', undefined, now);
    expect(byId).toHaveLength(1);
    expect(byId[0].id).toBe('order-recent-1');

    const byProductName = filterOrders(sampleOrders, 'Keyboard', 'all', undefined, now);
    expect(byProductName).toHaveLength(1);
    expect(byProductName[0].id).toBe('order-1year-old');
  });

  it('should filter orders by status', () => {
    const pendingOnly = filterOrders(sampleOrders, '', 'pending', undefined, now);
    expect(pendingOnly).toHaveLength(1);
    expect(pendingOnly[0].id).toBe('order-recent-1');

    const receivedOrder: Order = {
      id: 'order-received-1',
      user_id: 'user-alice',
      total: 1000,
      status: 'received',
      created_at: '2026-07-23T11:00:00Z',
      updated_at: '2026-07-23T11:00:00Z',
      order_items: [],
    };
    const receivedOnly = filterOrders([...sampleOrders, receivedOrder], '', 'received', undefined, now);
    expect(receivedOnly).toHaveLength(1);
    expect(receivedOnly[0].id).toBe('order-received-1');
  });

  it('should correctly evaluate isWithinYears', () => {
    expect(isWithinYears('2025-07-23T10:00:00Z', 2, now)).toBe(true);
    expect(isWithinYears('2023-01-01T10:00:00Z', 2, now)).toBe(false);
  });

  it('should exclude orders older than maxAgeYears (e.g. 2 years)', () => {
    const within2Years = filterOrders(sampleOrders, '', 'all', 2, now);
    expect(within2Years).toHaveLength(2);
    expect(within2Years.map((o) => o.id)).toEqual(['order-recent-1', 'order-1year-old']);
  });
});
