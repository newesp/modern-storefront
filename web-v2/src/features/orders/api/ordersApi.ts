import { supabase } from '../../../lib/supabase';
import type { Order } from '../../../types/order';

export async function getCustomerOrders(): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching customer orders:', error);
    throw new Error(error.message);
  }

  return data as Order[];
}

export async function cancelOrder(orderId: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('cancel_my_order', {
    p_order_id: orderId,
  });

  if (error) {
    console.error('Error cancelling order:', error);
    throw new Error(error.message);
  }

  return data as boolean;
}
