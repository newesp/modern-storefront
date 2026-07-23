import { useEffect, useState } from 'react';
import {
  Container,
  Title,
  Text,
  Badge,
  Button,
  Group,
  Paper,
  Stack,
  Table,
  Box,
  Alert,
  Center,
  Divider,
} from '@mantine/core';
import { IconReceipt, IconX, IconAlertCircle, IconReceiptOff } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import type { Order, OrderStatus } from '../types/order';
import { getCustomerOrders, cancelOrder } from '../features/orders/api/ordersApi';
import { LoadingScreen } from '../components/LoadingScreen';

function getStatusBadge(status: OrderStatus) {
  switch (status) {
    case 'pending':
      return <Badge color="yellow" variant="light">Pending</Badge>;
    case 'shipped':
      return <Badge color="blue" variant="light">Shipped</Badge>;
    case 'delivered':
      return <Badge color="green" variant="light">Delivered</Badge>;
    case 'cancelled':
      return <Badge color="red" variant="light">Cancelled</Badge>;
    default:
      return <Badge color="gray">{status}</Badge>;
  }
}

export function OrderHistoryPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getCustomerOrders();
      setOrders(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch order history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId: string) => {
    try {
      setCancellingId(orderId);
      await cancelOrder(orderId);
      notifications.show({
        title: 'Order Cancelled',
        message: 'Your order has been successfully cancelled.',
        color: 'green',
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o))
      );
    } catch (err: any) {
      notifications.show({
        title: 'Cancellation Failed',
        message: err.message || 'Failed to cancel the order.',
        color: 'red',
      });
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return <LoadingScreen message="Loading your order history..." />;
  }

  return (
    <Container size="lg" py="xl">
      <Group justify="space-between" align="center" mb="xl">
        <Box>
          <Title order={1} fw={700}>
            My Orders
          </Title>
          <Text size="sm" c="dimmed">
            View your order history and manage pending orders
          </Text>
        </Box>
      </Group>

      {error && (
        <Alert icon={<IconAlertCircle size={16} />} title="Error" color="red" mb="lg">
          {error}
        </Alert>
      )}

      {!error && orders.length === 0 && (
        <Center py={60}>
          <Stack align="center" gap="xs">
            <IconReceiptOff size={54} color="#adb5bd" />
            <Text fw={500} c="dimmed">
              You haven't placed any orders yet.
            </Text>
          </Stack>
        </Center>
      )}

      <Stack gap="lg">
        {orders.map((order) => (
          <Paper key={order.id} p="lg" radius="md" withBorder>
            <Group justify="space-between" align="flex-start" mb="sm">
              <Box>
                <Group gap="xs" align="center">
                  <IconReceipt size={20} color="#228be6" />
                  <Text fw={700} size="md">
                    Order #{order.id.slice(0, 8)}...
                  </Text>
                  {getStatusBadge(order.status)}
                </Group>
                <Text size="xs" c="dimmed" mt={4}>
                  Placed on {new Date(order.created_at).toLocaleString()}
                </Text>
              </Box>

              <Group align="center">
                <Text fw={800} size="lg" c="blue">
                  NT$ {order.total_amount.toLocaleString()}
                </Text>

                {order.status === 'pending' && (
                  <Button
                    size="xs"
                    color="red"
                    variant="light"
                    leftSection={<IconX size={14} />}
                    loading={cancellingId === order.id}
                    onClick={() => handleCancelOrder(order.id)}
                  >
                    Cancel Order
                  </Button>
                )}
              </Group>
            </Group>

            <Divider my="sm" />

            <Table verticalSpacing="xs">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Product</Table.Th>
                  <Table.Th style={{ textAlign: 'right' }}>Price</Table.Th>
                  <Table.Th style={{ textAlign: 'center' }}>Qty</Table.Th>
                  <Table.Th style={{ textAlign: 'right' }}>Subtotal</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {order.order_items?.map((item) => (
                  <Table.Tr key={item.id}>
                    <Table.Td>{item.product_name}</Table.Td>
                    <Table.Td style={{ textAlign: 'right' }}>NT$ {item.price.toLocaleString()}</Table.Td>
                    <Table.Td style={{ textAlign: 'center' }}>{item.quantity}</Table.Td>
                    <Table.Td style={{ textAlign: 'right' }}>
                      NT$ {(item.price * item.quantity).toLocaleString()}
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Paper>
        ))}
      </Stack>
    </Container>
  );
}
