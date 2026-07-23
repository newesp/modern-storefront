import { Container, Group, Title, Button, Badge } from '@mantine/core';
import { IconShoppingCart, IconStore } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { useCart } from '../features/cart/context/CartContext';
import { UserMenu } from '../features/auth/components/UserMenu';

export function Header() {
  const { openCart, itemCount } = useCart();

  return (
    <header style={{ borderBottom: '1px solid #e9ecef', backgroundColor: '#ffffff', position: 'sticky', top: 0, zIndex: 100 }}>
      <Container size="lg" h={60}>
        <Group justify="space-between" h="100%">
          <Group component={Link} to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
            <IconStore size={28} color="#228be6" />
            <Title order={3} fw={700} style={{ fontFamily: 'Inter, sans-serif' }}>
              Modern Storefront
            </Title>
            <Badge variant="light" color="blue" size="sm">
              V2
            </Badge>
          </Group>

          <Group gap="md">
            <Button
              variant="light"
              color="blue"
              leftSection={<IconShoppingCart size={20} />}
              onClick={openCart}
            >
              Cart ({itemCount})
            </Button>
            <UserMenu />
          </Group>
        </Group>
      </Container>
    </header>
  );
}
