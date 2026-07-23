import { describe, it, expect } from 'vitest';
import type { Product } from '../../../types/product';
import { filterProducts } from './productFilters';

const sampleProducts: Product[] = [
  {
    id: '1',
    name: 'Ergonomic Office Chair',
    slug: 'ergonomic-office-chair',
    description: 'Comfortable mesh chair',
    price: 3500,
    image_paths: [],
    featured: true,
    active: true,
    created_at: '2026-07-20T00:00:00Z',
    updated_at: '2026-07-20T00:00:00Z',
  },
  {
    id: '2',
    name: 'Mechanical Keyboard',
    slug: 'mechanical-keyboard',
    description: 'RGB mechanical keyboard',
    price: 2200,
    image_paths: [],
    featured: false,
    active: true,
    created_at: '2026-07-21T00:00:00Z',
    updated_at: '2026-07-21T00:00:00Z',
  },
  {
    id: '3',
    name: 'Discontinued Desk Lamp',
    slug: 'discontinued-lamp',
    description: 'LED lamp',
    price: 800,
    image_paths: [],
    featured: false,
    active: false,
    created_at: '2026-07-19T00:00:00Z',
    updated_at: '2026-07-19T00:00:00Z',
  },
];

describe('productFilters utility', () => {
  it('should return all products when query and status are empty/all', () => {
    const result = filterProducts(sampleProducts, '', 'all');
    expect(result).toHaveLength(3);
  });

  it('should filter products by name/slug query case-insensitively', () => {
    const result = filterProducts(sampleProducts, 'KEYBOARD', 'all');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('2');
  });

  it('should filter products by active status', () => {
    const activeOnly = filterProducts(sampleProducts, '', 'active');
    expect(activeOnly).toHaveLength(2);

    const inactiveOnly = filterProducts(sampleProducts, '', 'inactive');
    expect(inactiveOnly).toHaveLength(1);
    expect(inactiveOnly[0].id).toBe('3');
  });

  it('should filter featured products', () => {
    const featured = filterProducts(sampleProducts, '', 'featured');
    expect(featured).toHaveLength(1);
    expect(featured[0].id).toBe('1');
  });
});
