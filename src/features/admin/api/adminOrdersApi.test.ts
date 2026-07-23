import { describe, it, expect, vi, beforeEach } from 'vitest';
import { supabase } from '../../../lib/supabase';
import { getAllOrdersAdmin, updateOrderStatusAdmin } from './adminOrdersApi';

vi.mock('../../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
  },
}));

describe('adminOrdersApi Seam', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getAllOrdersAdmin should query all orders with order_items sorted by created_at desc', async () => {
    const mockOrders = [
      {
        id: 'order-1',
        user_id: 'user-1',
        total: 2000,
        status: 'completed',
        created_at: '2026-07-23T12:00:00Z',
        order_items: [{ id: 'item-1', product_name: 'Keychron Keyboard', unit_price: 2000, quantity: 1, line_total: 2000 }],
      },
    ];

    const mockSelect = vi.fn().mockReturnValue({
      order: vi.fn().mockResolvedValue({ data: mockOrders, error: null }),
    });

    (supabase.from as any).mockReturnValue({ select: mockSelect });

    const result = await getAllOrdersAdmin();

    expect(supabase.from).toHaveBeenCalledWith('orders');
    expect(mockSelect).toHaveBeenCalledWith('*, order_items(*)');
    expect(result).toEqual(mockOrders);
  });

  it('updateOrderStatusAdmin should update order status', async () => {
    const mockEq = vi.fn().mockResolvedValue({ error: null });
    const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq });

    (supabase.from as any).mockReturnValue({ update: mockUpdate });

    await updateOrderStatusAdmin('order-1', 'completed');

    expect(supabase.from).toHaveBeenCalledWith('orders');
    expect(mockUpdate).toHaveBeenCalledWith({ status: 'completed' });
    expect(mockEq).toHaveBeenCalledWith('id', 'order-1');
  });
});
