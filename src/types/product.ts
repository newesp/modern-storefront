export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  image_paths: string[];
  featured: boolean;
  active: boolean;
  is_digital?: boolean;
  digital_file_path?: string | null;
  created_at: string;
  updated_at: string;
}
