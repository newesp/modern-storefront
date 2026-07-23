import { Box } from '@mantine/core';
import { Outlet } from 'react-router-dom';
import { Header } from '../components/Header';
import { CartDrawer } from '../features/cart/components/CartDrawer';

export function MainLayout() {
  return (
    <Box style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f8f9fa' }}>
      <Header />
      <Box style={{ flex: 1 }}>
        <Outlet />
      </Box>
      <Box component="footer" py="md" style={{ borderTop: '1px solid #e9ecef', textAlign: 'center', backgroundColor: '#ffffff' }}>
        <small style={{ color: '#868e96' }}>© 2026 Modern Storefront V2. All rights reserved.</small>
      </Box>
      <CartDrawer />
    </Box>
  );
}
