import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { theme } from './theme';
import { CartProvider } from '../features/cart/context/CartContext';
import { CartDrawer } from '../features/cart/components/CartDrawer';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <MantineProvider theme={theme} defaultColorScheme="light">
      <Notifications position="top-right" />
      <CartProvider>
        {children}
        <CartDrawer />
      </CartProvider>
    </MantineProvider>
  );
}
