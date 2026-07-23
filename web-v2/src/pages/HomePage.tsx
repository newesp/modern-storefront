import { useEffect, useState } from 'react';
import { Container, Title, Text, Stack, Alert, Box } from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import type { Product } from '../types/product';
import { getActiveProducts, getFeaturedProducts } from '../features/products/api/productsApi';
import { FeaturedProducts } from '../features/products/components/FeaturedProducts';
import { ProductGrid } from '../features/products/components/ProductGrid';
import { LoadingScreen } from '../components/LoadingScreen';

export function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);
        setError(null);
        const [allData, featuredData] = await Promise.all([
          getActiveProducts(),
          getFeaturedProducts(),
        ]);
        setProducts(allData);
        setFeatured(featuredData);
      } catch (err: any) {
        setError(err.message || 'Failed to load products');
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  if (loading) {
    return <LoadingScreen message="Loading store products..." />;
  }

  return (
    <Container size="lg" py="xl">
      <Stack gap="xl">
        <Box py="md">
          <Title order={1} fw={800} style={{ fontSize: '2.5rem', letterSpacing: '-0.5px' }}>
            Discover Modern Essentials
          </Title>
          <Text size="lg" c="dimmed" mt="xs">
            Upgrade your workspace and everyday life with curated high-quality products.
          </Text>
        </Box>

        {error && (
          <Alert icon={<IconAlertCircle size={16} />} title="Error loading products" color="red">
            {error}
          </Alert>
        )}

        {!error && (
          <>
            <FeaturedProducts products={featured} />

            <Box>
              <Title order={2} size="h3" fw={700} mb="lg">
                All Products
              </Title>
              <ProductGrid products={products} />
            </Box>
          </>
        )}
      </Stack>
    </Container>
  );
}
