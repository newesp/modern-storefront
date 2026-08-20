import { supabase } from '../../../lib/supabase';
import type { Order } from '../../../types/order';

export async function getCustomerOrders(): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*, product:products(is_digital, digital_file_path))')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching customer orders:', error);
    throw new Error(error.message);
  }

  return data as Order[];
}

export async function cancelOrder(orderId: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('cancel_my_order', {
    order_id: orderId,
  });

  if (error) {
    console.error('Error cancelling order:', error);
    throw new Error(error.message);
  }

  return data as boolean;
}

export async function confirmOrderReceived(orderId: string): Promise<boolean> {
  const { error } = await supabase.rpc('confirm_my_order_received', {
    order_id: orderId,
  });

  if (error) {
    console.error('Error confirming order received:', error);
    throw new Error(error.message);
  }

  return true;
}

export async function downloadDigitalProduct(path: string, fileName: string): Promise<void> {
  const { data, error } = await supabase.storage
    .from('product-files')
    .download(path);

  if (error) {
    console.error('Error downloading file:', error);
    throw new Error(error.message);
  }

  // Trigger browser download
  const url = URL.createObjectURL(data);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
