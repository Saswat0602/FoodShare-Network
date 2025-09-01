import AdminGuard from '../../components/auth/AdminGuard';
import AdminLayout from '../../components/admin/AdminLayout';
import { AdminErrorBoundary } from '../../components/admin/ErrorBoundary';

export const metadata = {
  title: 'Admin Panel - FoodShare Network',
  description: 'Administrative dashboard for FoodShare Network',
};

export default function AdminLayoutPage({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminGuard>
      <AdminErrorBoundary>
        <AdminLayout>
          {children}
        </AdminLayout>
      </AdminErrorBoundary>
    </AdminGuard>
  );
}
