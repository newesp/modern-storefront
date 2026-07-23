import { useParams, Link } from 'react-router-dom';
import { Container, Paper, Title, Text, Button, Group, Stack, ThemeIcon, Code } from '@mantine/core';
import { IconCheck, IconReceipt, IconShoppingBag } from '@tabler/icons-react';

export function OrderSuccessPage() {
  const { orderId } = useParams<{ orderId: string }>();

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

          {orderId && (
            <Paper p="xs" bg="gray.0" radius="md" style={{ border: '1px border #e9ecef' }}>
              <Text size="xs" c="dimmed" mb={4}>
                Order ID
              </Text>
              <Code fw={700} color="blue">
                {orderId}
              </Code>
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
