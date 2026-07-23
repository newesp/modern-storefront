import { Container, Title, Text, Button } from '@mantine/core';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <Container size="md" py="xl" ta="center">
      <Title order={1}>404 - Not Found</Title>
      <Text mt="md">The page you are looking for does not exist.</Text>
      <Button component={Link} to="/" mt="xl">
        Return Home
      </Button>
    </Container>
  );
}
