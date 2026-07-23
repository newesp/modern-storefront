import { Drawer, Stack, Text, Group, Button, Box, Divider, Center } from '@mantine/core';
import { IconShoppingCart, IconShoppingCartOff } from '@tabler/icons-react';
import { useCart } from '../context/CartContext';
import { CartItemRow } from './CartItemRow';

export function CartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, removeItem, clearCart, cartTotal, validItems } = useCart();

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

              <Group gap="xs" mt="lg">
                <Button variant="subtle" color="red" size="sm" onClick={clearCart}>
                  Clear All
                </Button>
                <Button
                  color="blue"
                  size="md"
                  style={{ flex: 1 }}
                  disabled={validItems.length === 0}
                  title="Checkout will be implemented in Ticket 4"
                >
                  Proceed to Checkout
                </Button>
              </Group>
            </Box>
          </>
        )}
      </Box>
    </Drawer>
  );
}
