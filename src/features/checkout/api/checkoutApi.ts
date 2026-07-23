import { supabase } from '../../../lib/supabase';
import type { CartItem } from '../../../types/cart';

export async function createDemoOrder(validItems: CartItem[]): Promise<string[]> {
  const payload = validItems.map((item) => ({
    product_id: item.product_id,
    quantity: item.quantity,
  }));

  const { data, error } = await supabase.rpc('create_demo_order', {
    cart_items: payload,
  });

  if (error) {
    console.error('Error creating demo order via RPC:', error);
    throw new Error(error.message);
  }

  return data as string[]; // returns array of order_id UUIDs
}
