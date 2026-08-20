import { useEffect, useState } from 'react';
import {
  Container,
  Title,
  Text,
  Button,
  Group,
  Table,
  Select,
  Paper,
  Box,
  Alert,
  Stack,
  Divider,
  Tabs,
  TextInput,
} from '@mantine/core';
import { useNavigate } from 'react-router-dom';
import { notifications } from '@mantine/notifications';
import { IconReceipt, IconAlertCircle, IconPackage, IconShoppingBag, IconSearch } from '@tabler/icons-react';
import type { Order } from '../types/order';
import { getAllOrdersAdmin, processOrderAdmin, completeOrderAdmin } from '../features/admin/api/adminOrdersApi';
import { filterOrders } from '../features/orders/utils/orderFilters';
import { LoadingScreen } from '../components/LoadingScreen';

import { getOrderStatusBadge, getOrderStatusOptions } from '../features/orders/utils/orderPresenter';

export function AdminOrdersPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredOrders = filterOrders(orders, searchQuery, statusFilter);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllOrdersAdmin();
      setOrders(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch admin orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleProcessOrder = async (orderId: string) => {
    try {
      setUpdatingId(orderId);
      await processOrderAdmin(orderId);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'processing' } : o))
      );
      notifications.show({
        title: 'Order Processing',
        message: 'Order status updated to processing.',
        color: 'green',
      });
    } catch (err: any) {
      notifications.show({
        title: 'Action Failed',
        message: err.message || 'Failed to process order.',
        color: 'red',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCompleteOrder = async (orderId: string) => {
    try {
      setUpdatingId(orderId);
      await completeOrderAdmin(orderId);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'completed' } : o))
      );
      notifications.show({
        title: 'Order Completed',
        message: 'Order status updated to completed.',
        color: 'green',
      });
    } catch (err: any) {
      notifications.show({
        title: 'Action Failed',
        message: err.message || 'Failed to complete order.',
        color: 'red',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <LoadingScreen message="Loading admin orders..." />;
  }

  return (
    <Container size="xl" py="xl">
      <Group justify="space-between" align="center" mb="md">
        <Box>
          <Title order={1} fw={700}>
            Admin Dashboard
          </Title>
          <Text size="sm" c="dimmed">
            Manage customer orders and store inventory
          </Text>
        </Box>
      </Group>

      <Tabs defaultValue="orders" mb="xl">
        <Tabs.List>
          <Tabs.Tab
            value="products"
            leftSection={<IconPackage size={16} />}
            onClick={() => navigate('/admin/products')}
          >
            Product Management
          </Tabs.Tab>
          <Tabs.Tab
            value="orders"
            leftSection={<IconShoppingBag size={16} />}
            onClick={() => navigate('/admin/orders')}
          >
            Order Management
          </Tabs.Tab>
        </Tabs.List>
      </Tabs>

      {error && (
        <Alert icon={<IconAlertCircle size={16} />} title="Error" color="red" mb="lg">
          {error}
        </Alert>
      )}

      <Group justify="space-between" align="center" mb="md">
        <TextInput
          placeholder="Search orders by Order ID, User ID, or Product Name..."
          leftSection={<IconSearch size={16} />}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.currentTarget.value)}
          style={{ flex: 1, maxWidth: 450 }}
        />
        <Select
          value={statusFilter}
          onChange={(val) => val && setStatusFilter(val)}
          data={[
            { value: 'all', label: 'All Statuses' },
            ...getOrderStatusOptions().map(opt => ({ value: opt.value, label: `${opt.label} Only` }))
          ]}
          w={180}
        />
      </Group>

      <Stack gap="lg">
        {filteredOrders.map((order) => (
          <Paper key={order.id} p="lg" radius="md" withBorder>
            <Group justify="space-between" align="flex-start" mb="sm">
              <Box>
                <Group gap="xs" align="center">
                  <IconReceipt size={20} color="#228be6" />
                  <Text fw={700} size="md">
                    Order #{order.id}
                  </Text>
                  {getOrderStatusBadge(order.status)}
                </Group>
                <Text size="xs" c="dimmed" mt={4}>
                  Customer User ID: {order.user_id} | Placed on {new Date(order.created_at).toLocaleString()}
                </Text>
              </Box>

              <Group align="center">
                <Text fw={800} size="lg" c="blue" mr="md">
                  NT$ {order.total?.toLocaleString()}
                </Text>

                {order.status === 'pending' && (
                  <Button
                    size="xs"
                    color="blue"
                    variant="light"
                    loading={updatingId === order.id}
                    onClick={() => handleProcessOrder(order.id)}
                  >
                    Mark Processing
                  </Button>
                )}

                {order.status === 'processing' && (
                  <Text size="xs" c="dimmed" fs="italic">
                    Waiting for customer confirmation
                  </Text>
                )}

                {order.status === 'received' && (
                  <Button
                    size="xs"
                    color="green"
                    variant="light"
                    loading={updatingId === order.id}
                    onClick={() => handleCompleteOrder(order.id)}
                  >
                    Mark Completed
                  </Button>
                )}

                {order.status === 'completed' && (
                  <Text size="xs" c="dimmed">
                    Completed
                  </Text>
                )}

                {order.status === 'cancelled' && (
                  <Text size="xs" c="dimmed">
                    Cancelled
                  </Text>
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
                    <Table.Td style={{ textAlign: 'right' }}>
                      NT$ {item.unit_price?.toLocaleString()}
                    </Table.Td>
                    <Table.Td style={{ textAlign: 'center' }}>{item.quantity}</Table.Td>
                    <Table.Td style={{ textAlign: 'right' }}>
                      NT$ {item.line_total?.toLocaleString()}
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
