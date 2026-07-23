import type { Product } from '../../../types/product';

export interface PaginatedResult {
  items: Product[];
  hasMore: boolean;
  totalPages: number;
}

export function paginateProducts(
  products: Product[],
  page: number,
  pageSize: number = 6
): PaginatedResult {
  const totalItems = products.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const countToShow = Math.min(page * pageSize, totalItems);

  const items = products.slice(0, countToShow);
  const hasMore = countToShow < totalItems;

  return {
    items,
    hasMore,
    totalPages,
  };
}
