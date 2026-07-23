import { useEffect, useState } from 'react';
import { Container, Title, Text, Stack, Alert, Box, TextInput, Group, Button, Center } from '@mantine/core';
import { IconAlertCircle, IconSearch, IconChevronDown } from '@tabler/icons-react';
import type { Product } from '../types/product';
import { getActiveProducts, getFeaturedProducts } from '../features/products/api/productsApi';
import { FeaturedProducts } from '../features/products/components/FeaturedProducts';
import { ProductGrid } from '../features/products/components/ProductGrid';
import { searchProducts } from '../features/products/utils/searchProducts';
import { paginateProducts } from '../features/products/utils/paginateProducts';
import { LoadingScreen } from '../components/LoadingScreen';

const PAGE_SIZE = 6;

export function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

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

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setPage(1);
  };

  const filteredProducts = searchProducts(products, searchQuery);
  const { items: visibleProducts, hasMore } = paginateProducts(filteredProducts, page, PAGE_SIZE);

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

          <Box mt="lg" style={{ maxWidth: 500 }}>
            <TextInput
              size="md"
              radius="md"
              placeholder="Search products by name or description..."
              leftSection={<IconSearch size={18} />}
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.currentTarget.value)}
            />
          </Box>
        </Box>

        {error && (
          <Alert icon={<IconAlertCircle size={16} />} title="Error loading products" color="red">
            {error}
          </Alert>
        )}

        {!error && (
          <>
            {!searchQuery.trim() && <FeaturedProducts products={featured} />}

            <Box>
              <Group justify="space-between" align="center" mb="lg">
                <Title order={2} size="h3" fw={700}>
                  {searchQuery.trim()
                    ? `Search Results (${filteredProducts.length})`
                    : `All Products (${visibleProducts.length} of ${products.length})`}
                </Title>
              </Group>

              <ProductGrid products={visibleProducts} />

              {hasMore && (
                <Center mt="xl">
                  <Button
                    variant="light"
                    color="blue"
                    size="md"
                    radius="md"
                    rightSection={<IconChevronDown size={18} />}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Load More Products
                  </Button>
                </Center>
              )}
            </Box>
          </>
        )}
      </Stack>
    </Container>
  );
}
