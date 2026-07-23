import { Group, Text, ActionIcon, NumberInput, Box, Image, Badge, Paper, Alert } from '@mantine/core';
import { IconTrash, IconPackage, IconAlertCircle } from '@tabler/icons-react';
import type { CartItem } from '../../../types/cart';

interface CartItemRowProps {
  item: CartItem;
  onUpdateQuantity: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
}

export function CartItemRow({ item, onUpdateQuantity, onRemove }: CartItemRowProps) {
  const isDiscontinued = item.disabled;

  return (
    <Paper
      p="sm"
      withBorder
      radius="md"
      style={{
        backgroundColor: isDiscontinued ? '#fff5f5' : '#ffffff',
        opacity: isDiscontinued ? 0.8 : 1,
      }}
    >
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <Group gap="sm" wrap="nowrap" style={{ flex: 1 }}>
          {item.image_url ? (
            <Image src={item.image_url} w={54} h={54} radius="sm" fit="cover" />
          ) : (
            <Box
              w={54}
              h={54}
              style={{
                background: '#e7f5ff',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <IconPackage size={24} color="#228be6" />
            </Box>
          )}

          <Box style={{ flex: 1, minWidth: 0 }}>
            <Group gap="xs" align="center">
              <Text fw={600} size="sm" truncate>
                {item.name}
              </Text>
              {isDiscontinued && (
                <Badge color="red" variant="filled" size="xs">
                  Unavailable
                </Badge>
              )}
            </Group>

            <Text size="xs" c="dimmed">
              NT$ {item.price.toLocaleString()} each
            </Text>
          </Box>
        </Group>

        <ActionIcon color="red" variant="subtle" size="sm" onClick={() => onRemove(item.product_id)}>
          <IconTrash size={16} />
        </ActionIcon>
      </Group>

      {item.disabledReason && (
        <Alert icon={<IconAlertCircle size={14} />} color={isDiscontinued ? 'red' : 'yellow'} p="xs" mt="xs">
          <Text size="xs">{item.disabledReason}</Text>
        </Alert>
      )}

      {!isDiscontinued && (
        <Group justify="space-between" align="center" mt="xs">
          <Text fw={700} size="sm" c="blue">
            NT$ {(item.price * item.quantity).toLocaleString()}
          </Text>

          <NumberInput
            value={item.quantity}
            onChange={(val) => onUpdateQuantity(item.product_id, Number(val) || 0)}
            min={1}
            max={99}
            size="xs"
            w={80}
          />
        </Group>
      )}
    </Paper>
  );
}
