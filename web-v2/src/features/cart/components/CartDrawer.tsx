import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Drawer, Stack, Text, Group, Button, Box, Divider, Center } from '@mantine/core';
import { IconShoppingCart, IconShoppingCartOff, IconBrandGoogle } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { useCart } from '../context/CartContext';
import { useAuth } from '../../auth/context/AuthContext';
import { createDemoOrder } from '../../checkout/api/checkoutApi';
import { CartItemRow } from './CartItemRow';

export function CartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, removeItem, clearCart, cartTotal, validItems } = useCart();
  const { user, signInWithGoogle } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleCheckout = async () => {
    if (!user) {
      notifications.show({
        title: 'Authentication Required',
        message: 'Please sign in with Google to complete your order.',
        color: 'yellow',
      });
      signInWithGoogle();
      return;
    }

    if (validItems.length === 0) return;

    try {
      setSubmitting(true);
      const orderId = await createDemoOrder(validItems);
      clearCart();
      closeCart();
      notifications.show({
        title: 'Order Created!',
        message: 'Your demo order was created successfully.',
        color: 'green',
      });
      navigate(`/orders/success/${orderId}`);
    } catch (err: any) {
      notifications.show({
        title: 'Checkout Failed',
        message: err.message || 'An error occurred while creating your order.',
        color: 'red',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer
      opened={isOpen}
      onClose={closeCart}
      title={
        <Group gap="xs">
          <IconShoppingCart size={20} color="#228be6" />
          <Text fw={700} size="lg">
            Shopping Cart
          </Text>
        </Group>
      }
      position="right"
      size="md"
    >
      <Box style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
        {items.length === 0 ? (
          <Center style={{ flex: 1 }}>
            <Stack align="center" gap="xs">
              <IconShoppingCartOff size={48} color="#adb5bd" />
              <Text c="dimmed" fw={500}>
                Your cart is currently empty.
              </Text>
            </Stack>
          </Center>
        ) : (
          <>
            <Box style={{ flex: 1, overflowY: 'auto' }} pr="xs">
              <Stack gap="sm">
                {items.map((item) => (
                  <CartItemRow
                    key={item.product_id}
                    item={item}
                    onUpdateQuantity={updateQuantity}
                    onRemove={removeItem}
                  />
                ))}
              </Stack>
            </Box>

            <Box mt="md">
              <Divider mb="md" />

              <Group justify="space-between" mb="xs">
                <Text size="sm" c="dimmed">
                  Subtotal ({validItems.length} items)
                </Text>
                <Text fw={700} size="xl" c="blue">
                  NT$ {cartTotal.toLocaleString()}
                </Text>
              </Group>

              {!user && (
                <Text size="xs" c="orange" mb="xs" ta="center">
                  * You will be prompted to sign in with Google upon checkout.
                </Text>
              )}

              <Group gap="xs" mt="md">
                <Button variant="subtle" color="red" size="sm" onClick={clearCart} disabled={submitting}>
                  Clear All
                </Button>
                <Button
                  color={user ? 'blue' : 'dark'}
                  size="md"
                  style={{ flex: 1 }}
                  disabled={validItems.length === 0}
                  loading={submitting}
                  leftSection={!user ? <IconBrandGoogle size={18} /> : undefined}
                  onClick={handleCheckout}
                >
                  {user ? 'Place Demo Order' : 'Sign in to Checkout'}
                </Button>
              </Group>
            </Box>
          </>
        )}
      </Box>
    </Drawer>
  );
}
