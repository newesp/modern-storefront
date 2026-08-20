import { useEffect, useState } from 'react';
import {
  Container,
  Title,
  Text,
  Button,
  Group,
  Paper,
  Stack,
  Table,
  Box,
  Alert,
  Center,
  Divider,
  TextInput,
  Select,
  Pagination,
} from '@mantine/core';
import { IconReceipt, IconX, IconAlertCircle, IconReceiptOff, IconDownload, IconSearch, IconCheck } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import type { Order } from '../types/order';
import { getCustomerOrders, cancelOrder, confirmOrderReceived, downloadDigitalProduct } from '../features/orders/api/ordersApi';
import { LoadingScreen } from '../components/LoadingScreen';

import { getOrderStatusBadge, getOrderStatusOptions } from '../features/orders/utils/orderPresenter';
import { filterOrders } from '../features/orders/utils/orderFilters';

const PAGE_SIZE = 15;

export function OrderHistoryPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  const filteredOrders = filterOrders(orders, searchQuery, statusFilter, 2);
  const totalPages = Math.ceil(filteredOrders.length / PAGE_SIZE) || 1;
  const paginatedOrders = filteredOrders.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter]);

  const handleDownload = async (itemId: string, path: string, productName: string) => {
    try {
      setDownloadingId(itemId);
      const ext = path.split('.').pop() || 'zip';
      const fileName = `${productName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.${ext}`;
      await downloadDigitalProduct(path, fileName);
    } catch (err: any) {
      notifications.show({
        title: 'Download Failed',
        message: err.message || 'Failed to download file.',
        color: 'red',
      });
    } finally {
      setDownloadingId(null);
    }
  };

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

  const handleConfirmReceived = async (orderId: string) => {
    try {
      setConfirmingId(orderId);
      await confirmOrderReceived(orderId);
      notifications.show({
        title: 'Receipt Confirmed',
        message: 'Your order has been marked as received.',
        color: 'green',
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'received' } : o))
      );
    } catch (err: any) {
      notifications.show({
        title: 'Unable to confirm receipt.',
        message: err.message || 'Failed to confirm order receipt.',
        color: 'red',
      });
    } finally {
      setConfirmingId(null);
    }
  };

  if (loading) {
    return <LoadingScreen message="Loading your order history..." />;
  }

  return (
    <Container size="lg" py="xl">
      <Group justify="space-between" align="center" mb="md">
        <Box>
          <Title order={1} fw={700}>
            My Orders
          </Title>
          <Text size="sm" c="dimmed">
            View your order history from the past 2 years and manage pending orders
          </Text>
        </Box>
      </Group>

      <Group justify="space-between" align="center" mb="lg">
        <TextInput
          placeholder="Search orders by Order ID or Product Name..."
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
            ...getOrderStatusOptions().map((opt) => ({ value: opt.value, label: `${opt.label} Only` })),
          ]}
          w={180}
        />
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
              You haven't placed any orders in the past 2 years.
            </Text>
          </Stack>
        </Center>
      )}

      {!error && orders.length > 0 && filteredOrders.length === 0 && (
        <Center py={60}>
          <Stack align="center" gap="xs">
            <IconReceiptOff size={54} color="#adb5bd" />
            <Text fw={500} c="dimmed">
              No orders found matching search criteria.
            </Text>
          </Stack>
        </Center>
      )}

      <Stack gap="lg">
        {paginatedOrders.map((order) => (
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
                  Placed on {new Date(order.created_at).toLocaleString()}
                </Text>
              </Box>

              <Group align="center">
                <Text fw={800} size="lg" c="blue">
                  NT$ {order.total?.toLocaleString()}
                </Text>

                {['processing', 'received', 'completed'].includes(order.status) &&
                  order.order_items?.map((item) => {
                    if (item.product?.is_digital && item.product.digital_file_path) {
                      return (
                        <Button
                          key={`dl-${item.id}`}
                          size="xs"
                          variant="light"
                          leftSection={<IconDownload size={14} />}
                          loading={downloadingId === item.id}
                          onClick={() => handleDownload(item.id, item.product!.digital_file_path!, item.product_name)}
                        >
                          Download
                        </Button>
                      );
                    }
                    return null;
                  })}

                {order.status === 'processing' && (
                  <Button
                    size="xs"
                    color="teal"
                    variant="light"
                    leftSection={<IconCheck size={14} />}
                    loading={confirmingId === order.id}
                    onClick={() => handleConfirmReceived(order.id)}
                  >
                    Confirm Receipt
                  </Button>
                )}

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
                    <Table.Td style={{ textAlign: 'right' }}>NT$ {item.unit_price?.toLocaleString()}</Table.Td>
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

      {totalPages > 1 && (
        <Group justify="center" mt="xl">
          <Pagination total={totalPages} value={page} onChange={setPage} color="blue" />
        </Group>
      )}
    </Container>
  );
}
