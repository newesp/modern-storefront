import { describe, it, expect, vi, beforeEach } from 'vitest';
import { supabase } from '../../../lib/supabase';
import { getCustomerOrders, cancelOrder, confirmOrderReceived } from './ordersApi';

vi.mock('../../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
    rpc: vi.fn(),
  },
}));

describe('ordersApi Seam', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getCustomerOrders should query orders and order_items sorted by created_at desc', async () => {
    const mockData = [
      {
        id: 'order-1',
        user_id: 'user-123',
        total: 1500,
        status: 'pending',
        created_at: '2026-07-23T10:00:00Z',
        order_items: [
          { id: 'item-1', product_name: 'Ergonomic Office Chair', unit_price: 1500, quantity: 1, line_total: 1500 },
        ],
      },
    ];

    const mockSelect = vi.fn().mockReturnValue({
      order: vi.fn().mockResolvedValue({ data: mockData, error: null }),
    });

    (supabase.from as any).mockReturnValue({
      select: mockSelect,
    });

    const orders = await getCustomerOrders();

    expect(supabase.from).toHaveBeenCalledWith('orders');
    expect(mockSelect).toHaveBeenCalledWith('*, order_items(*, product:products(is_digital, digital_file_path))');
    expect(orders).toEqual(mockData);
  });

  it('cancelOrder should invoke cancel_my_order RPC with order_id', async () => {
    (supabase.rpc as any).mockResolvedValue({ data: true, error: null });

    const result = await cancelOrder('order-123');

    expect(supabase.rpc).toHaveBeenCalledWith('cancel_my_order', {
      order_id: 'order-123',
    });
    expect(result).toBe(true);
  });

  it('confirmOrderReceived should invoke confirm_my_order_received RPC with order_id', async () => {
    (supabase.rpc as any).mockResolvedValue({ data: null, error: null });

    const result = await confirmOrderReceived('order-456');

    expect(supabase.rpc).toHaveBeenCalledWith('confirm_my_order_received', {
      order_id: 'order-456',
    });
    expect(result).toBe(true);
  });

  it('confirmOrderReceived should throw error when RPC fails', async () => {
    (supabase.rpc as any).mockResolvedValue({ data: null, error: { message: 'ORDER_CANNOT_BE_CONFIRMED_RECEIVED' } });

    await expect(confirmOrderReceived('order-invalid')).rejects.toThrow('ORDER_CANNOT_BE_CONFIRMED_RECEIVED');
  });
});
