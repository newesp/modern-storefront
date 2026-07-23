import type { Product } from '../../../types/product';

export function searchProducts(products: Product[], query: string): Product[] {
  const cleanQuery = query.trim().toLowerCase();
  if (!cleanQuery) return products;

  return products.filter((p) => {
    const nameMatch = p.name.toLowerCase().includes(cleanQuery);
    const slugMatch = p.slug.toLowerCase().includes(cleanQuery);
    const descMatch = p.description ? p.description.toLowerCase().includes(cleanQuery) : false;

    return nameMatch || slugMatch || descMatch;
  });
}
