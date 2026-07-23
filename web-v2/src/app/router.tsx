import { createBrowserRouter } from 'react-router-dom';
import { MainLayout } from '../layouts/MainLayout';
import { HomePage } from '../pages/HomePage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { OrderSuccessPage } from '../pages/OrderSuccessPage';
import { OrderHistoryPage } from '../pages/OrderHistoryPage';
import { AdminProductsPage } from '../pages/AdminProductsPage';
import { AdminOrdersPage } from '../pages/AdminOrdersPage';
import { AdminRoute } from '../components/AdminRoute';
import { NotFoundPage } from '../pages/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        path: '',
        element: <HomePage />,
      },
      {
        path: 'products/:slug',
        element: <ProductDetailPage />,
      },
      {
        path: 'orders',
        element: <OrderHistoryPage />,
      },
      {
        path: 'orders/success/:orderId',
        element: <OrderSuccessPage />,
      },
      {
        path: 'admin',
        element: <AdminRoute />,
        children: [
          {
            path: 'products',
            element: <AdminProductsPage />,
          },
          {
            path: 'orders',
            element: <AdminOrdersPage />,
          },
        ],
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);
