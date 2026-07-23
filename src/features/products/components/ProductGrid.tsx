import { SimpleGrid, Text, Center, Stack } from '@mantine/core';
import { IconPackageOff } from '@tabler/icons-react';
import type { Product } from '../../../types/product';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
}

export function ProductGrid({ products }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <Center py={50}>
        <Stack align="center" gap="xs">
          <IconPackageOff size={48} color="#adb5bd" />
          <Text c="dimmed" fw={500}>
            No products available at the moment.
          </Text>
        </Stack>
      </Center>
    );
  }

  return (
    <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing="lg">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </SimpleGrid>
  );
}
