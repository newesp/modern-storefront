import { Container, Title, Text, Button, Group } from '@mantine/core';
import { supabase } from '../lib/supabase';
import { useState, useEffect } from 'react';

export function HomePage() {
  const [dbStatus, setDbStatus] = useState<string>('Checking DB connection...');

  useEffect(() => {
    async function checkDb() {
      if (!supabase.supabaseUrl) { setDbStatus('Supabase URL missing'); return; }
      const { data, error } = await supabase.from('products').select('id').limit(1);
      if (error) {
        setDbStatus("DB Error: " + error.message);
      } else {
        setDbStatus('DB Connected successfully! V2 is ready.');
      }
    }
    checkDb();
  }, []);

  return (
    <Container size="md" py="xl">
      <Title order={1}>Modern Storefront V2</Title>
      <Text mt="md" c="dimmed">
        This is a placeholder for the V2 homepage.
      </Text>
      <Group mt="xl">
        <Button variant="light" color="blue">
          DB Status: {dbStatus}
        </Button>
      </Group>
    </Container>
  );
}
