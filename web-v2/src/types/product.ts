export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  image_paths: string[];
  featured: boolean;
  active: boolean;
  created_at: string;
  updated_at: string;
}
