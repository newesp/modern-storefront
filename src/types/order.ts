export type OrderStatus = 'pending' | 'processing' | 'received' | 'completed' | 'cancelled';

export interface OrderItemProduct {
  is_digital: boolean;
  digital_file_path: string | null;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
  created_at: string;
  product?: OrderItemProduct;
}

export interface Order {
  id: string;
  user_id: string;
  total: number;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
  order_items: OrderItem[];
}
