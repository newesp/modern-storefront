import { useSearchParams, Link } from 'react-router-dom';
import { Container, Paper, Title, Text, Button, Group, Stack, ThemeIcon, Code } from '@mantine/core';
import { IconCheck, IconReceipt, IconShoppingBag } from '@tabler/icons-react';

export function OrderSuccessPage() {
  const [searchParams] = useSearchParams();
  const idsParam = searchParams.get('ids');
  const orderIds = idsParam ? idsParam.split(',') : [];

  return (
    <Container size="sm" py={60}>
      <Paper p="xl" radius="lg" withBorder style={{ textAlign: 'center' }}>
        <Stack align="center" gap="md">
          <ThemeIcon size={64} radius="xl" color="green" variant="light">
            <IconCheck size={36} />
          </ThemeIcon>

          <Title order={1} size="h2" fw={800}>
            Order Placed Successfully!
          </Title>

          <Text c="dimmed" size="md">
            Thank you for your purchase. Your demo order has been safely created in the database.
          </Text>

          {orderIds.length > 0 && (
            <Paper p="sm" bg="gray.0" radius="md" style={{ border: '1px solid #e9ecef', width: '100%' }}>
              <Text size="sm" c="dimmed" mb="xs">
                Order {orderIds.length > 1 ? 'IDs' : 'ID'}
              </Text>
              <Stack gap="xs">
                {orderIds.map(id => (
                  <Code key={id} fw={700} color="blue" style={{ display: 'block' }}>
                    {id}
                  </Code>
                ))}
              </Stack>
            </Paper>
          )}

          <Group gap="md" mt="lg">
            <Button component={Link} to="/orders" variant="outline" color="blue" leftSection={<IconReceipt size={18} />}>
              View My Orders
            </Button>
            <Button component={Link} to="/" color="blue" leftSection={<IconShoppingBag size={18} />}>
              Continue Shopping
            </Button>
          </Group>
        </Stack>
      </Paper>
    </Container>
  );
}
