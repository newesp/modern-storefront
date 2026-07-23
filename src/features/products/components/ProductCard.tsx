import { Card, Image, Text, Badge, Button, Group, Box, Stack } from '@mantine/core';
import { IconPackage, IconShoppingCart } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import type { Product } from '../../../types/product';
import { useCart } from '../../cart/context/CartContext';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const hasImage = product.image_paths && product.image_paths.length > 0;

  return (
    <Card
      shadow="sm"
      padding="lg"
      radius="md"
      withBorder
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      }}
    >
      <Card.Section>
        {hasImage ? (
          <Image src={product.image_paths[0]} height={180} alt={product.name} />
        ) : (
          <Box
            h={180}
            style={{
              background: 'linear-gradient(135deg, #e7f5ff 0%, #d0ebff 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <IconPackage size={48} color="#228be6" opacity={0.7} />
          </Box>
        )}
      </Card.Section>

      <Stack justify="space-between" mt="md" style={{ flex: 1 }}>
        <Box component={Link} to={`/products/${product.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
          <Group justify="space-between" align="flex-start" mb="xs">
            <Text fw={600} size="lg" lineClamp={1}>
              {product.name}
            </Text>
            {product.featured && (
              <Badge color="pink" variant="light" size="sm">
                Featured
              </Badge>
            )}
          </Group>

          <Text size="sm" c="dimmed" lineClamp={2} mb="md">
            {product.description || 'No description available.'}
          </Text>
        </Box>

        <Box>
          <Text size="xl" fw={700} c="blue" mb="md">
            NT$ {product.price.toLocaleString()}
          </Text>

          <Group gap="xs">
            <Button
              component={Link}
              to={`/products/${product.slug}`}
              variant="light"
              color="gray"
              style={{ flex: 1 }}
              radius="md"
            >
              Details
            </Button>
            <Button
              variant="filled"
              color="blue"
              style={{ flex: 1 }}
              radius="md"
              leftSection={<IconShoppingCart size={16} />}
              onClick={() => addItem(product)}
            >
              Add
            </Button>
          </Group>
        </Box>
      </Stack>
    </Card>
  );
}
