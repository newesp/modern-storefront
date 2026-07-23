import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../features/auth/context/AuthContext';
import { LoadingScreen } from './LoadingScreen';

export function AdminRoute() {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return <LoadingScreen message="Verifying admin credentials..." />;
  }

  if (!user || profile?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
