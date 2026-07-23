export interface CartItem {
  product_id: string;
  name: string;
  slug: string;
  price: number;
  quantity: number;
  image_url?: string;
  disabled?: boolean;
  disabledReason?: string;
}
