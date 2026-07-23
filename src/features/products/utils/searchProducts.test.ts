import { describe, it, expect } from 'vitest';
import type { Product } from '../../../types/product';
import { searchProducts } from './searchProducts';

const sampleProducts: Product[] = [
  {
    id: '1',
    name: 'Ergonomic Standing Desk',
    slug: 'ergonomic-standing-desk',
    description: 'Electric height adjustable desk',
    price: 12000,
    image_paths: [],
    featured: true,
    active: true,
    created_at: '2026-07-20T00:00:00Z',
    updated_at: '2026-07-20T00:00:00Z',
  },
  {
    id: '2',
    name: '4K Ultra HD Monitor',
    slug: '4k-monitor',
    description: '27-inch IPS display with USB-C',
    price: 15000,
    image_paths: [],
    featured: false,
    active: true,
    created_at: '2026-07-21T00:00:00Z',
    updated_at: '2026-07-21T00:00:00Z',
  },
  {
    id: '3',
    name: 'Wireless Mechanical Keyboard',
    slug: 'wireless-keyboard',
    description: 'Bluetooth compact keyboard',
    price: 3200,
    image_paths: [],
    featured: false,
    active: true,
    created_at: '2026-07-19T00:00:00Z',
    updated_at: '2026-07-19T00:00:00Z',
  },
];

describe('searchProducts utility', () => {
  it('should return all products when search query is empty', () => {
    const result = searchProducts(sampleProducts, '');
    expect(result).toHaveLength(3);
  });

  it('should filter products matching query against name, description, or slug case-insensitively', () => {
    const byName = searchProducts(sampleProducts, 'desk');
    expect(byName).toHaveLength(1);
    expect(byName[0].id).toBe('1');

    const byDesc = searchProducts(sampleProducts, 'bluetooth');
    expect(byDesc).toHaveLength(1);
    expect(byDesc[0].id).toBe('3');

    const bySlug = searchProducts(sampleProducts, '4k-monitor');
    expect(bySlug).toHaveLength(1);
    expect(bySlug[0].id).toBe('2');
  });

  it('should return empty array if no products match', () => {
    const result = searchProducts(sampleProducts, 'nonexistent product query');
    expect(result).toEqual([]);
  });
});
