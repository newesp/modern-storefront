import { describe, it, expect, vi, beforeEach } from 'vitest';
import { supabase } from '../../../lib/supabase';
import {
  getAllProductsAdmin,
  createProductAdmin,
  updateProductAdmin,
  toggleProductActiveAdmin,
  uploadProductImageAdmin,
  deleteProductAdmin,
  uploadProductFileAdmin,
} from './adminProductsApi';

vi.mock('../../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
    storage: {
      from: vi.fn(),
    },
  },
}));

describe('adminProductsApi Seam', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getAllProductsAdmin should query all products including inactive ones', async () => {
    const mockProducts = [
      { id: '1', name: 'Product A', active: true },
      { id: '2', name: 'Product B', active: false },
    ];

    const mockSelect = vi.fn().mockReturnValue({
      order: vi.fn().mockResolvedValue({ data: mockProducts, error: null }),
    });

    (supabase.from as any).mockReturnValue({ select: mockSelect });

    const result = await getAllProductsAdmin();

    expect(supabase.from).toHaveBeenCalledWith('products');
    expect(mockSelect).toHaveBeenCalledWith('*');
    expect(result).toEqual(mockProducts);
  });

  it('createProductAdmin should insert new product', async () => {
    const payload = {
      name: 'New Item',
      slug: 'new-item',
      description: 'Desc',
      price: 990,
      image_paths: ['http://example.com/img.jpg'],
      featured: true,
      active: true,
    };

    const mockInsert = vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        single: vi.fn().mockResolvedValue({ data: { id: 'prod-new', ...payload }, error: null }),
      }),
    });

    (supabase.from as any).mockReturnValue({ insert: mockInsert });

    const result = await createProductAdmin(payload);

    expect(supabase.from).toHaveBeenCalledWith('products');
    expect(mockInsert).toHaveBeenCalledWith(payload);
    expect(result.id).toBe('prod-new');
  });

  it('updateProductAdmin should update product payload', async () => {
    const mockSingle = vi.fn().mockResolvedValue({ data: { id: 'prod-1', name: 'Updated Name' }, error: null });
    const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
    const mockEq = vi.fn().mockReturnValue({ select: mockSelect });
    const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq });

    (supabase.from as any).mockReturnValue({ update: mockUpdate });

    const result = await updateProductAdmin('prod-1', { name: 'Updated Name' });

    expect(supabase.from).toHaveBeenCalledWith('products');
    expect(mockUpdate).toHaveBeenCalledWith({ name: 'Updated Name' });
    expect(mockEq).toHaveBeenCalledWith('id', 'prod-1');
    expect(result.name).toBe('Updated Name');
  });

  it('toggleProductActiveAdmin should update active status', async () => {
    const mockUpdate = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ error: null }),
    });

    (supabase.from as any).mockReturnValue({ update: mockUpdate });

    await toggleProductActiveAdmin('prod-1', false);

    expect(supabase.from).toHaveBeenCalledWith('products');
    expect(mockUpdate).toHaveBeenCalledWith({ active: false });
  });

  it('uploadProductImageAdmin should upload to storage bucket and get publicUrl', async () => {
    const mockUpload = vi.fn().mockResolvedValue({ data: { path: 'test.jpg' }, error: null });
    const mockGetPublicUrl = vi.fn().mockReturnValue({ data: { publicUrl: 'http://cdn.example.com/test.jpg' } });

    (supabase.storage.from as any).mockReturnValue({
      upload: mockUpload,
      getPublicUrl: mockGetPublicUrl,
    });

    const file = new File(['dummy content'], 'test.jpg', { type: 'image/jpeg' });
    const url = await uploadProductImageAdmin(file);

    expect(supabase.storage.from).toHaveBeenCalledWith('product-images');
    expect(url).toBe('http://cdn.example.com/test.jpg');
  });

  it('deleteProductAdmin should delete product by id', async () => {
    const mockEq = vi.fn().mockResolvedValue({ error: null });
    const mockDelete = vi.fn().mockReturnValue({ eq: mockEq });

    (supabase.from as any).mockReturnValue({ delete: mockDelete });

    await deleteProductAdmin('prod-1');

    expect(supabase.from).toHaveBeenCalledWith('products');
    expect(mockDelete).toHaveBeenCalled();
    expect(mockEq).toHaveBeenCalledWith('id', 'prod-1');
  });

  it('uploadProductFileAdmin should upload to product-files bucket and return path', async () => {
    const mockUpload = vi.fn().mockResolvedValue({ data: { path: 'test.zip' }, error: null });

    (supabase.storage.from as any).mockReturnValue({
      upload: mockUpload,
    });

    const file = new File(['dummy zip content'], 'test.zip', { type: 'application/zip' });
    const path = await uploadProductFileAdmin(file);

    expect(supabase.storage.from).toHaveBeenCalledWith('product-files');
    expect(mockUpload).toHaveBeenCalledWith(expect.any(String), file, expect.any(Object));
    expect(path).toMatch(/^digital-products\/.*\.zip$/);
  });
});
