import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Container,
  Grid,
  Title,
  Text,
  Badge,
  Button,
  Group,
  Paper,
  Box,
  Image,
  Breadcrumbs,
  Anchor,
  Stack,
  Alert,
  NumberInput,
} from '@mantine/core';
import { IconPackage, IconArrowLeft, IconShoppingCart, IconAlertCircle } from '@tabler/icons-react';
import { Product } from '../types/product';
import { getProductBySlug } from '../features/products/api/productsApi';
import { LoadingScreen } from '../components/LoadingScreen';
import { useCart } from '../features/cart/context/CartContext';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const { addItem } = useCart();

  useEffect(() => {
    async function loadProduct() {
      if (!slug) return;
      try {
        setLoading(true);
        setError(null);
        const data = await getProductBySlug(slug);
        setProduct(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load product details');
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [slug]);

  if (loading) {
    return <LoadingScreen message="Loading product details..." />;
  }

  if (error) {
    return (
      <Container size="md" py="xl">
        <Alert icon={<IconAlertCircle size={16} />} title="Error" color="red" mb="md">
          {error}
        </Alert>
        <Button component={Link} to="/" leftSection={<IconArrowLeft size={16} />}>
          Back to Products
        </Button>
      </Container>
    );
  }

  if (!product) {
    return (
      <Container size="md" py="xl" ta="center">
        <Title order={2} mb="md">
          Product Not Found
        </Title>
        <Text c="dimmed" mb="xl">
          The product you are looking for does not exist or has been removed.
        </Text>
        <Button component={Link} to="/" leftSection={<IconArrowLeft size={16} />}>
          Back to Storefront
        </Button>
      </Container>
    );
  }

  const hasImage = product.image_paths && product.image_paths.length > 0;

  return (
    <Container size="lg" py="xl">
      <Breadcrumbs mb="xl">
        <Anchor component={Link} to="/">
          Home
        </Anchor>
        <Text size="sm" c="dimmed">
          {product.name}
        </Text>
      </Breadcrumbs>

      <Grid gutter="xl">
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Paper p="md" radius="md" withBorder style={{ overflow: 'hidden' }}>
            {hasImage ? (
              <Image src={product.image_paths[0]} radius="md" h={400} alt={product.name} fit="cover" />
            ) : (
              <Box
                h={400}
                style={{
                  background: 'linear-gradient(135deg, #e7f5ff 0%, #d0ebff 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '8px',
                }}
              >
                <IconPackage size={80} color="#228be6" opacity={0.6} />
              </Box>
            )}
          </Paper>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 6 }}>
          <Stack justify="space-between" h="100%">
            <Box>
              <Group justify="space-between" align="flex-start" mb="xs">
                <Title order={1} fw={700}>
                  {product.name}
                </Title>
                {product.featured && (
                  <Badge color="pink" variant="light" size="lg">
                    Featured Item
                  </Badge>
                )}
              </Group>

              <Text size="2rem" fw={800} c="blue" my="md">
                NT$ {product.price.toLocaleString()}
              </Text>

              <Text size="md" c="gray.7" style={{ lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                {product.description || 'No detailed description available for this item.'}
              </Text>
            </Box>

            <Box mt="xl">
              <Group gap="md">
                <NumberInput
                  value={quantity}
                  onChange={(val) => setQuantity(Number(val) || 1)}
                  min={1}
                  max={99}
                  size="lg"
                  w={110}
                />
                <Button
                  size="lg"
                  color="blue"
                  leftSection={<IconShoppingCart size={20} />}
                  style={{ flex: 1 }}
                  onClick={() => addItem(product, quantity)}
                >
                  Add to Cart
                </Button>
              </Group>

              <Button
                component={Link}
                to="/"
                variant="subtle"
                color="gray"
                leftSection={<IconArrowLeft size={16} />}
                mt="md"
              >
                Back to All Products
              </Button>
            </Box>
          </Stack>
        </Grid.Col>
      </Grid>
    </Container>
  );
}
