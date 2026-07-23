import { Menu, Button, Avatar, Text, Group, UnstyledButton, Badge } from '@mantine/core';
import { IconLogout, IconShieldCheck, IconReceipt, IconBrandGoogle } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function UserMenu() {
  const { user, profile, isAdmin, signInWithGoogle, signOut, loading } = useAuth();

  if (loading) {
    return <Button variant="subtle" loading size="sm" />;
  }

  if (!user) {
    return (
      <Button
        variant="filled"
        color="dark"
        leftSection={<IconBrandGoogle size={18} />}
        onClick={signInWithGoogle}
        size="sm"
      >
        Sign in with Google
      </Button>
    );
  }

  const displayName = profile?.display_name || user.email?.split('@')[0] || 'User';
  const avatarUrl = user.user_metadata?.avatar_url;

  return (
    <Menu shadow="md" width={200} position="bottom-end">
      <Menu.Target>
        <UnstyledButton style={{ cursor: 'pointer' }}>
          <Group gap="xs">
            <Avatar src={avatarUrl} alt={displayName} color="blue" radius="xl">
              {displayName.charAt(0).toUpperCase()}
            </Avatar>
            <Text size="sm" fw={600} visibleFrom="xs">
              {displayName}
            </Text>
            {isAdmin && (
              <Badge color="red" size="xs">
                Admin
              </Badge>
            )}
          </Group>
        </UnstyledButton>
      </Menu.Target>

      <Menu.Dropdown>
        <Menu.Label>{user.email}</Menu.Label>

        {isAdmin && (
          <Menu.Item
            component={Link}
            to="/admin/products"
            leftSection={<IconShieldCheck size={16} color="#e03131" />}
          >
            Admin Dashboard
          </Menu.Item>
        )}

        <Menu.Item component={Link} to="/orders" leftSection={<IconReceipt size={16} />}>
          My Orders
        </Menu.Item>

        <Menu.Divider />

        <Menu.Item color="red" leftSection={<IconLogout size={16} />} onClick={signOut}>
          Sign Out
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
