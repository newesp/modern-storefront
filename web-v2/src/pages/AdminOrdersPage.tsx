import { useEffect, useState } from 'react';
import {
  Container,
  Title,
  Text,
  Group,
  Table,
  Badge,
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
import type { Order, OrderStatus } from '../types/order';
import { getAllOrdersAdmin, updateOrderStatusAdmin } from '../features/admin/api/adminOrdersApi';
import { filterOrders } from '../features/admin/utils/orderFilters';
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

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    try {
      setUpdatingId(orderId);
      await updateOrderStatusAdmin(orderId, newStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
      notifications.show({
        title: 'Status Updated',
        message: `Order status updated to ${newStatus}.`,
        color: 'green',
      });
    } catch (err: any) {
      notifications.show({
        title: 'Update Failed',
        message: err.message || 'Failed to update order status.',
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
            { value: 'pending', label: 'Pending Only' },
            { value: 'shipped', label: 'Shipped Only' },
            { value: 'delivered', label: 'Delivered Only' },
            { value: 'cancelled', label: 'Cancelled Only' },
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
                  {getStatusBadge(order.status)}
                </Group>
                <Text size="xs" c="dimmed" mt={4}>
                  Customer User ID: {order.user_id} | Placed on {new Date(order.created_at).toLocaleString()}
                </Text>
              </Box>

              <Group align="center">
                <Text fw={800} size="lg" c="blue" mr="md">
                  NT$ {order.total?.toLocaleString()}
                </Text>

                <Select
                  size="xs"
                  w={140}
                  value={order.status}
                  disabled={updatingId === order.id}
                  data={[
                    { value: 'pending', label: 'Pending' },
                    { value: 'shipped', label: 'Shipped' },
                    { value: 'delivered', label: 'Delivered' },
                    { value: 'cancelled', label: 'Cancelled' },
                  ]}
                  onChange={(val) => val && handleStatusChange(order.id, val as OrderStatus)}
                />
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
