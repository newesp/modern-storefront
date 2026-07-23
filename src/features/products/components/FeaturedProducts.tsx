import { Box, Title, SimpleGrid, Paper, ThemeIcon, Text } from '@mantine/core';
import { IconSparkles } from '@tabler/icons-react';
import type { Product } from '../../../types/product';
import { ProductCard } from './ProductCard';

interface FeaturedProductsProps {
  products: Product[];
}

export function FeaturedProducts({ products }: FeaturedProductsProps) {
  if (products.length === 0) return null;

  return (
    <Paper
      p="xl"
      radius="lg"
      style={{
        background: 'linear-gradient(130deg, #e7f5ff 0%, #e6fcf5 100%)',
        border: '1px solid #bac8ff',
      }}
      mb="xxl"
    >
      <Box mb="lg" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <ThemeIcon size="lg" radius="md" color="blue" variant="filled">
          <IconSparkles size={20} />
        </ThemeIcon>
        <Box>
          <Title order={2} size="h3" fw={700}>
            Featured Recommendations
          </Title>
          <Text size="sm" c="dimmed">
            Hand-picked quality products tailored for you
          </Text>
        </Box>
      </Box>

      <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="lg">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </SimpleGrid>
    </Paper>
  );
}
