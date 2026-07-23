import { useEffect, useState } from 'react';
import {
  Container,
  Title,
  Text,
  Button,
  Group,
  Table,
  Badge,
  Switch,
  ActionIcon,
  Modal,
  TextInput,
  NumberInput,
  Textarea,
  Checkbox,
  Stack,
  Image,
  FileInput,
  Paper,
  Box,
  Alert,
  Popover,
  Tabs,
  Select,
} from '@mantine/core';
import { useNavigate } from 'react-router-dom';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconPlus, IconEdit, IconUpload, IconAlertCircle, IconPackage, IconTrash, IconShoppingBag, IconSearch } from '@tabler/icons-react';
import type { Product } from '../types/product';
import {
  getAllProductsAdmin,
  createProductAdmin,
  updateProductAdmin,
  toggleProductActiveAdmin,
  uploadProductImageAdmin,
  deleteProductAdmin,
  uploadProductFileAdmin,
} from '../features/admin/api/adminProductsApi';
import { filterProducts } from '../features/admin/utils/productFilters';
import { LoadingScreen } from '../components/LoadingScreen';

interface FormValues {
  name: string;
  slug: string;
  description: string;
  price: number;
  featured: boolean;
  active: boolean;
  imageUrl: string;
  is_digital: boolean;
  digital_file_path: string;
}

export function AdminProductsPage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);

  const filteredProducts = filterProducts(products, searchQuery, statusFilter);

  const form = useForm<FormValues>({
    initialValues: {
      name: '',
      slug: '',
      description: '',
      price: 0,
      featured: false,
      active: true,
      imageUrl: '',
      is_digital: false,
      digital_file_path: '',
    },
    validate: {
      name: (val) => (val.trim() ? null : 'Name is required'),
      price: (val) => (val >= 0 ? null : 'Price must be >= 0'),
    },
  });

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllProductsAdmin();
      setProducts(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch admin products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleOpenCreateModal = () => {
    setEditingProduct(null);
    form.reset();
    setModalOpen(true);
  };

  const handleOpenEditModal = (product: Product) => {
    setEditingProduct(product);
    form.setValues({
      name: product.name,
      slug: product.slug,
      description: product.description || '',
      price: product.price,
      featured: product.featured,
      active: product.active,
      imageUrl: product.image_paths?.[0] || '',
      is_digital: product.is_digital || false,
      digital_file_path: product.digital_file_path || '',
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (file: File | null) => {
    if (!file) return;
    try {
      setUploadingImage(true);
      const url = await uploadProductImageAdmin(file);
      form.setFieldValue('imageUrl', url);
      notifications.show({
        title: 'Image Uploaded',
        message: 'Product image uploaded successfully!',
        color: 'green',
      });
    } catch (err: any) {
      notifications.show({
        title: 'Upload Failed',
        message: err.message || 'Failed to upload image.',
        color: 'red',
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleFileUpload = async (file: File | null) => {
    if (!file) return;
    try {
      setUploadingFile(true);
      const path = await uploadProductFileAdmin(file);
      form.setFieldValue('digital_file_path', path);
      notifications.show({
        title: 'File Uploaded',
        message: 'Digital product file uploaded successfully!',
        color: 'green',
      });
    } catch (err: any) {
      notifications.show({
        title: 'Upload Failed',
        message: err.message || 'Failed to upload digital file.',
        color: 'red',
      });
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = async (values: FormValues) => {
    try {
      setSubmitting(true);
      const generatedSlug =
        values.slug.trim() || values.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const imagePaths = values.imageUrl ? [values.imageUrl] : [];

      if (editingProduct) {
        const updated = await updateProductAdmin(editingProduct.id, {
          name: values.name,
          slug: generatedSlug,
          description: values.description,
          price: values.price,
          featured: values.featured,
          active: values.active,
          image_paths: imagePaths,
          is_digital: values.is_digital,
          digital_file_path: values.digital_file_path || null,
        });

        setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        notifications.show({
          title: 'Product Updated',
          message: `${updated.name} has been updated successfully.`,
          color: 'green',
        });
      } else {
        const created = await createProductAdmin({
          name: values.name,
          slug: generatedSlug,
          description: values.description,
          price: values.price,
          featured: values.featured,
          active: values.active,
          image_paths: imagePaths,
          is_digital: values.is_digital,
          digital_file_path: values.digital_file_path || null,
        });

        setProducts((prev) => [created, ...prev]);
        notifications.show({
          title: 'Product Created',
          message: `${created.name} has been created successfully.`,
          color: 'green',
        });
      }

      setModalOpen(false);
    } catch (err: any) {
      notifications.show({
        title: 'Operation Failed',
        message: err.message || 'Failed to save product.',
        color: 'red',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (product: Product, newActive: boolean) => {
    try {
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, active: newActive } : p))
      );
      await toggleProductActiveAdmin(product.id, newActive);
      notifications.show({
        title: 'Status Updated',
        message: `${product.name} is now ${newActive ? 'Active' : 'Inactive'}.`,
        color: newActive ? 'green' : 'gray',
      });
    } catch (err: any) {
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, active: !newActive } : p))
      );
      notifications.show({
        title: 'Update Failed',
        message: err.message || 'Failed to update status.',
        color: 'red',
      });
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    try {
      await deleteProductAdmin(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      notifications.show({
        title: 'Product Deleted',
        message: `${product.name} has been deleted.`,
        color: 'red',
      });
    } catch (err: any) {
      notifications.show({
        title: 'Delete Failed',
        message: err.message || 'Failed to delete product.',
        color: 'red',
      });
    }
  };

  if (loading) {
    return <LoadingScreen message="Loading admin products management..." />;
  }

  return (
    <Container size="xl" py="xl">
      <Group justify="space-between" align="center" mb="md">
        <Box>
          <Title order={1} fw={700}>
            Admin Dashboard
          </Title>
          <Text size="sm" c="dimmed">
            Manage store inventory and product listings
          </Text>
        </Box>
        <Button
          leftSection={<IconPlus size={16} />}
          color="blue"
          onClick={handleOpenCreateModal}
        >
          Add Product
        </Button>
      </Group>

      <Tabs defaultValue="products" mb="xl">
        <Tabs.List>
          <Tabs.Tab
            value="products"
            leftSection={<IconPackage size={16} />}
            onClick={() => navigate('/admin/products')}
          >
            Product Management
          </Tabs.Tab>
          <Tabs.Tab
            value="orders"
            leftSection={<IconShoppingBag size={16} />}
            onClick={() => navigate('/admin/orders')}
          >
            Order Management
          </Tabs.Tab>
        </Tabs.List>
      </Tabs>

      {error && (
        <Alert icon={<IconAlertCircle size={16} />} title="Error" color="red" mb="lg">
          {error}
        </Alert>
      )}

      <Group justify="space-between" align="center" mb="md">
        <TextInput
          placeholder="Search products by name or slug..."
          leftSection={<IconSearch size={16} />}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.currentTarget.value)}
          style={{ flex: 1, maxWidth: 400 }}
        />
        <Select
          value={statusFilter}
          onChange={(val) => val && setStatusFilter(val)}
          data={[
            { value: 'all', label: 'All Statuses' },
            { value: 'active', label: 'Active Only' },
            { value: 'inactive', label: 'Inactive Only' },
            { value: 'featured', label: 'Featured Only' },
          ]}
          w={180}
        />
      </Group>

      <Paper withBorder radius="md">
        <Table verticalSpacing="md" horizontalSpacing="md">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Image</Table.Th>
              <Table.Th>Name & Slug</Table.Th>
              <Table.Th>Price</Table.Th>
              <Table.Th>Featured</Table.Th>
              <Table.Th>Active Status</Table.Th>
              <Table.Th style={{ textAlign: 'right' }}>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {filteredProducts.map((product) => (
              <Table.Tr key={product.id}>
                <Table.Td>
                  {product.image_paths?.[0] ? (
                    <Image
                      src={product.image_paths[0]}
                      w={48}
                      h={48}
                      radius="sm"
                      fit="cover"
                      fallbackSrc="https://placehold.co/100x100?text=No+Img"
                    />
                  ) : (
                    <Paper
                      w={48}
                      h={48}
                      radius="sm"
                      withBorder
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <IconPackage size={20} color="#adb5bd" />
                    </Paper>
                  )}
                </Table.Td>
                <Table.Td>
                  <Text fw={600} size="sm">
                    {product.name}
                  </Text>
                  <Text size="xs" c="dimmed">
                    /{product.slug}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Text fw={700} size="sm">
                    NT$ {product.price.toLocaleString()}
                  </Text>
                </Table.Td>
                <Table.Td>
                  {product.featured ? (
                    <Badge color="yellow" variant="light">
                      Featured
                    </Badge>
                  ) : (
                    <Text size="xs" c="dimmed">
                      -
                    </Text>
                  )}
                </Table.Td>
                <Table.Td>
                  <Switch
                    checked={product.active}
                    onChange={(e) => handleToggleActive(product, e.currentTarget.checked)}
                    label={product.active ? 'Active' : 'Inactive'}
                    color="green"
                    size="sm"
                  />
                </Table.Td>
                <Table.Td style={{ textAlign: 'right' }}>
                  <Group gap="xs" justify="flex-end">
                    <ActionIcon
                      variant="subtle"
                      color="blue"
                      onClick={() => handleOpenEditModal(product)}
                    >
                      <IconEdit size={18} />
                    </ActionIcon>

                    <Popover width={220} position="bottom-end" withArrow shadow="md">
                      <Popover.Target>
                        <ActionIcon variant="subtle" color="red">
                          <IconTrash size={18} />
                        </ActionIcon>
                      </Popover.Target>
                      <Popover.Dropdown>
                        <Text size="xs" fw={500} mb="xs">
                          Delete "{product.name}"?
                        </Text>
                        <Button
                          size="xs"
                          color="red"
                          fullWidth
                          onClick={() => handleDeleteProduct(product)}
                        >
                          Confirm Delete
                        </Button>
                      </Popover.Dropdown>
                    </Popover>
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>

      <Modal
        opened={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          <Text fw={700} size="lg">
            {editingProduct ? 'Edit Product' : 'Create New Product'}
          </Text>
        }
        size="lg"
      >
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack gap="md">
            <TextInput
              label="Product Name"
              placeholder="e.g. Wireless Ergonomic Mouse"
              required
              {...form.getInputProps('name')}
            />

            <TextInput
              label="Slug (URL Path)"
              placeholder="e.g. wireless-ergonomic-mouse (leave blank to auto-generate)"
              {...form.getInputProps('slug')}
            />

            <NumberInput
              label="Price (NT$)"
              placeholder="0"
              min={0}
              required
              {...form.getInputProps('price')}
            />

            <Textarea
              label="Description"
              placeholder="Product details and specifications..."
              rows={3}
              {...form.getInputProps('description')}
            />

            <FileInput
              label="Product Image"
              placeholder="Click to upload image to Supabase Storage"
              accept="image/*"
              leftSection={<IconUpload size={16} />}
              disabled={uploadingImage}
              onChange={handleImageUpload}
            />

            {form.values.imageUrl && (
              <Box>
                <Text size="xs" c="dimmed" mb={4}>
                  Image Preview:
                </Text>
                <Image
                  src={form.values.imageUrl}
                  h={120}
                  w="auto"
                  radius="md"
                  fit="contain"
                />
              </Box>
            )}

            <Group gap="xl" mt="xs">
              <Checkbox
                label="Is Digital Product?"
                {...form.getInputProps('is_digital', { type: 'checkbox' })}
              />
              <Checkbox
                label="Featured Product (Show on homepage)"
                {...form.getInputProps('featured', { type: 'checkbox' })}
              />
              <Checkbox
                label="Active (Visible to customers)"
                {...form.getInputProps('active', { type: 'checkbox' })}
              />
            </Group>

            {form.values.is_digital && (
              <FileInput
                label="Digital Product File (.pdf, .zip, .rar)"
                placeholder="Click to upload digital file"
                accept=".pdf,.zip,.rar,application/pdf,application/zip,application/vnd.rar,application/x-rar-compressed"
                leftSection={<IconUpload size={16} />}
                disabled={uploadingFile}
                onChange={handleFileUpload}
                description={form.values.digital_file_path ? `Current file: ${form.values.digital_file_path.split('/').pop()}` : ''}
              />
            )}

            <Group justify="flex-end" mt="md">
              <Button variant="default" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={submitting} color="blue">
                {editingProduct ? 'Save Changes' : 'Create Product'}
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Container>
  );
}
