'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Settings, 
  X,
  Shield,
  Gift,
  Star,
  AlertTriangle,
  TrendingUp,
  Activity
} from 'lucide-react';
import { RootState } from '../../redux/store';

interface AdminSidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const sidebarItems = [
  {
    label: 'Dashboard',
    href: '/admin',
    icon: LayoutDashboard,
  },
  {
    label: 'Advanced Analytics',
    href: '/admin/analytics',
    icon: TrendingUp,
  },
  {
    label: 'User Management',
    href: '/admin/users',
    icon: Users,
  },
  {
    label: 'Donations',
    href: '/admin/donations',
    icon: Gift,
  },
  {
    label: 'Claims',
    href: '/admin/claims',
    icon: FileText,
  },
  {
    label: 'Ratings',
    href: '/admin/ratings',
    icon: Star,
  },
  {
    label: 'Reports',
    href: '/admin/reports',
    icon: AlertTriangle,
  },
  {
    label: 'Moderation',
    href: '/admin/moderation',
    icon: Shield,
  },
  {
    label: 'System Health',
    href: '/admin/health',
    icon: Activity,
  },
  {
    label: 'Settings',
    href: '/admin/settings',
    icon: Settings,
  },
  // Development testing (only show in development)
  ...(process.env.NODE_ENV === 'development' ? [{
    label: 'API Tests',
    href: '/admin/test',
    icon: Shield,
  }] : []),
];

export function AdminSidebar({ sidebarOpen, setSidebarOpen }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);

  const handleReturnToMainApp = () => {
    setSidebarOpen(false);
    // For admin users, go to a different route that doesn't redirect back to admin
    if (user?.role === 'ADMIN') {
      router.push('/donations'); // Go to donations page instead of dashboard
    } else {
      router.push('/dashboard');
    }
  };

  const sidebarVariants = {
    open: { x: 0 },
    closed: { x: '-100%' },
  };

  return (
    <>
      {/* Desktop Sidebar - Fixed */}
      <div className="hidden lg:block">
        <div className="w-64 bg-surface shadow-lg border-r border-border h-screen flex flex-col fixed left-0 top-0 z-40">
          {/* Header */}
          <div className="flex items-center h-16 px-6 border-b border-border bg-gradient-to-r from-primary to-primary-dark text-on-primary">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/10 rounded-lg">
                <Shield className="h-5 w-5" />
              </div>
              <span className="text-lg font-semibold">Admin Panel</span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 pt-4 pb-20 overflow-y-auto">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href + '/'));
              
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 mx-3 px-3 py-2.5 mb-1 rounded-lg text-sm font-medium transition-all duration-200 group relative border border-transparent ${
                    isActive
                      ? 'text-primary bg-primary/10 border-primary/20 shadow-sm'
                      : 'text-foreground hover:text-primary hover:bg-primary/5 hover:border-primary/10'
                  }`}
                >
                  <Icon className={`h-4 w-4 transition-colors duration-200 ${
                    isActive 
                      ? 'text-primary' 
                      : 'text-muted-foreground group-hover:text-primary'
                  }`} />
                  <span className="transition-colors duration-200">{item.label}</span>
                  {isActive && (
                    <div className="absolute right-2 w-2 h-2 bg-primary rounded-full"></div>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Return to Main App */}
          <div className="p-3 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={handleReturnToMainApp}
              className="flex items-center justify-center gap-2 w-full px-3 py-2 text-xs font-medium text-on-primary bg-primary rounded-md hover:bg-primary/90 transition-all duration-200 shadow-sm"
            >
              <LayoutDashboard className="h-3 w-3" />
              <span>Return to Main App</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <motion.div
        initial="closed"
        animate={sidebarOpen ? 'open' : 'closed'}
        variants={sidebarVariants}
        className="fixed inset-y-0 left-0 z-50 w-64 bg-surface shadow-xl transform transition-transform duration-300 ease-in-out lg:hidden border-r border-border flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-border bg-gradient-to-r from-primary to-primary-dark text-on-primary">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <Shield className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold">Admin Panel</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 pt-4 pb-20 overflow-y-auto">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href + '/'));
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 mx-3 px-3 py-2.5 mb-1 rounded-lg text-sm font-medium transition-all duration-200 group relative border border-transparent ${
                  isActive
                    ? 'text-primary bg-primary/10 border-primary/20 shadow-sm'
                    : 'text-foreground hover:text-primary hover:bg-primary/5 hover:border-primary/10'
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className={`h-4 w-4 transition-colors duration-200 ${
                  isActive 
                    ? 'text-primary' 
                    : 'text-muted-foreground group-hover:text-primary'
                }`} />
                <span className="transition-colors duration-200">{item.label}</span>
                {isActive && (
                  <div className="absolute right-2 w-2 h-2 bg-primary rounded-full"></div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Return to Main App */}
        <div className="p-3 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleReturnToMainApp}
            className="flex items-center justify-center gap-2 w-full px-3 py-2 text-xs font-medium text-on-primary bg-primary rounded-md hover:bg-primary/90 transition-all duration-200 shadow-sm"
          >
            <LayoutDashboard className="h-3 w-3" />
            <span>Return to Main App</span>
          </button>
        </div>
      </motion.div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </>
  );
}

export default AdminSidebar;
