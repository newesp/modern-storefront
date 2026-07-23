import { describe, it, expect } from 'vitest';
import type { Product } from '../../../types/product';
import { paginateProducts } from './paginateProducts';

const createDummyProduct = (id: number): Product => ({
  id: `prod-${id}`,
  name: `Product ${id}`,
  slug: `product-${id}`,
  description: `Description ${id}`,
  price: 100 * id,
  image_paths: [],
  featured: false,
  active: true,
  created_at: '2026-07-23T00:00:00Z',
  updated_at: '2026-07-23T00:00:00Z',
});

const sampleProducts: Product[] = Array.from({ length: 15 }, (_, i) => createDummyProduct(i + 1));

describe('paginateProducts utility', () => {
  it('should slice the first page of products correctly', () => {
    const result = paginateProducts(sampleProducts, 1, 6);
    expect(result.items).toHaveLength(6);
    expect(result.items[0].id).toBe('prod-1');
    expect(result.items[5].id).toBe('prod-6');
    expect(result.hasMore).toBe(true);
    expect(result.totalPages).toBe(3);
  });

  it('should slice cumulative products up to the specified page', () => {
    const result = paginateProducts(sampleProducts, 2, 6);
    expect(result.items).toHaveLength(12);
    expect(result.items[11].id).toBe('prod-12');
    expect(result.hasMore).toBe(true);
  });

  it('should set hasMore to false on the last page', () => {
    const result = paginateProducts(sampleProducts, 3, 6);
    expect(result.items).toHaveLength(15);
    expect(result.hasMore).toBe(false);
  });
});
