import { Card, Image, Text, Badge, Button, Group, Box, Stack } from '@mantine/core';
import { IconPackage } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { Product } from '../../../types/product';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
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
        cursor: 'pointer',
      }}
      styles={{
        root: {
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 12px 24px rgba(0,0,0,0.08)',
          },
        },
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
        <Box>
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

          <Button
            component={Link}
            to={`/products/${product.slug}`}
            variant="light"
            color="blue"
            fullWidth
            radius="md"
          >
            View Details
          </Button>
        </Box>
      </Stack>
    </Card>
  );
}
