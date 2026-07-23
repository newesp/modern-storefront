import type { Product } from '../../../types/product';

export function filterProducts(
  products: Product[],
  query: string,
  status: string
): Product[] {
  const cleanQuery = query.trim().toLowerCase();

  return products.filter((p) => {
    const matchesQuery =
      !cleanQuery ||
      p.name.toLowerCase().includes(cleanQuery) ||
      p.slug.toLowerCase().includes(cleanQuery);

    let matchesStatus = true;
    if (status === 'active') {
      matchesStatus = p.active === true;
    } else if (status === 'inactive') {
      matchesStatus = p.active === false;
    } else if (status === 'featured') {
      matchesStatus = p.featured === true;
    }

    return matchesQuery && matchesStatus;
  });
}
