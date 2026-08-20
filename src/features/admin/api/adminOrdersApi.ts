import { supabase } from '../../../lib/supabase';
import type { Order } from '../../../types/order';

export async function getAllOrdersAdmin(): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching admin orders:', error);
    throw new Error(error.message);
  }

  return data as Order[];
}

export async function processOrderAdmin(orderId: string): Promise<boolean> {
  const { error } = await supabase.rpc('process_order', {
    order_id: orderId,
  });

  if (error) {
    console.error('Error processing order:', error);
    throw new Error(error.message);
  }

  return true;
}

export async function completeOrderAdmin(orderId: string): Promise<boolean> {
  const { error } = await supabase.rpc('complete_order', {
    order_id: orderId,
  });

  if (error) {
    console.error('Error completing order:', error);
    throw new Error(error.message);
  }

  return true;
}
