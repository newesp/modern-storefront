import { supabase } from '../../../lib/supabase';
import type { Product } from '../../../types/product';

export interface CreateProductPayload {
  name: string;
  slug: string;
  description: string;
  price: number;
  image_paths: string[];
  featured: boolean;
  active: boolean;
  is_digital?: boolean;
  digital_file_path?: string | null;
}

export type UpdateProductPayload = Partial<CreateProductPayload>;

export async function getAllProductsAdmin(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching admin products:', error);
    throw new Error(error.message);
  }

  return data as Product[];
}

export async function createProductAdmin(payload: CreateProductPayload): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .insert(payload)
    .select()
    .single();

  if (error) {
    console.error('Error creating product:', error);
    throw new Error(error.message);
  }

  return data as Product;
}

export async function updateProductAdmin(
  id: string,
  payload: UpdateProductPayload
): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating product:', error);
    throw new Error(error.message);
  }

  return data as Product;
}

export async function toggleProductActiveAdmin(
  id: string,
  active: boolean
): Promise<void> {
  const { error } = await supabase
    .from('products')
    .update({ active })
    .eq('id', id);

  if (error) {
    console.error('Error toggling product active status:', error);
    throw new Error(error.message);
  }
}

export async function uploadProductImageAdmin(file: File): Promise<string> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
  const filePath = `products/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from('product-images')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    console.error('Error uploading product image:', uploadError);
    throw new Error(uploadError.message);
  }

  const { data } = supabase.storage
    .from('product-images')
    .getPublicUrl(filePath);

  return data.publicUrl;
}

export async function deleteProductAdmin(id: string): Promise<void> {
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting product:', error);
    throw new Error(error.message);
  }
}

export async function uploadProductFileAdmin(file: File): Promise<string> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
  const filePath = `digital-products/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from('product-files')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    console.error('Error uploading product file:', uploadError);
    throw new Error(uploadError.message);
  }

  // Return the path so we can store it in the database
  return filePath;
}
