import { describe, it, expect, vi, beforeEach } from 'vitest';
import { supabase } from '../../../lib/supabase';
import { getAllOrdersAdmin, processOrderAdmin, completeOrderAdmin } from './adminOrdersApi';

vi.mock('../../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
    rpc: vi.fn(),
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

  it('processOrderAdmin should invoke process_order RPC with order_id', async () => {
    (supabase.rpc as any).mockResolvedValue({ data: null, error: null });

    const result = await processOrderAdmin('order-1');

    expect(supabase.rpc).toHaveBeenCalledWith('process_order', {
      order_id: 'order-1',
    });
    expect(result).toBe(true);
  });

  it('processOrderAdmin should throw error when RPC fails', async () => {
    (supabase.rpc as any).mockResolvedValue({ data: null, error: { message: 'ORDER_CANNOT_BE_PROCESSED' } });

    await expect(processOrderAdmin('order-invalid')).rejects.toThrow('ORDER_CANNOT_BE_PROCESSED');
  });

  it('completeOrderAdmin should invoke complete_order RPC with order_id', async () => {
    (supabase.rpc as any).mockResolvedValue({ data: null, error: null });

    const result = await completeOrderAdmin('order-2');

    expect(supabase.rpc).toHaveBeenCalledWith('complete_order', {
      order_id: 'order-2',
    });
    expect(result).toBe(true);
  });

  it('completeOrderAdmin should throw error when RPC fails', async () => {
    (supabase.rpc as any).mockResolvedValue({ data: null, error: { message: 'ORDER_CANNOT_BE_COMPLETED' } });

    await expect(completeOrderAdmin('order-invalid')).rejects.toThrow('ORDER_CANNOT_BE_COMPLETED');
  });
});
