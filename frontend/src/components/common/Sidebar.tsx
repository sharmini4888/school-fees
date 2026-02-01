import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  DollarSign,
  FileText,
  Receipt,
  Settings,
  Baby,
  CreditCard,
  X,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  label: string;
  icon: React.ElementType;
  path: string;
  roles: ('admin' | 'parent')[];
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    icon: LayoutDashboard,
    path: '/dashboard',
    roles: ['admin', 'parent'],
  },
  {
    label: 'Students',
    icon: Users,
    path: '/admin/students',
    roles: ['admin'],
  },
  {
    label: 'My Children',
    icon: Baby,
    path: '/parent/children',
    roles: ['parent'],
  },
  {
    label: 'Fee Structures',
    icon: DollarSign,
    path: '/admin/fee-structures',
    roles: ['admin'],
  },
  {
    label: 'Fee Records',
    icon: FileText,
    path: '/admin/fee-records',
    roles: ['admin'],
  },
  {
    label: 'Fee Details',
    icon: FileText,
    path: '/parent/fee-details',
    roles: ['parent'],
  },
  {
    label: 'Payments',
    icon: Receipt,
    path: '/admin/payments',
    roles: ['admin'],
  },
  {
    label: 'Payment History',
    icon: CreditCard,
    path: '/parent/payment-history',
    roles: ['parent'],
  },
  {
    label: 'Reports',
    icon: FileText,
    path: '/admin/reports',
    roles: ['admin'],
  },
  {
    label: 'Users',
    icon: Settings,
    path: '/admin/users',
    roles: ['admin'],
  },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user } = useAuth();
  const location = useLocation();

  const filteredNavItems = navItems.filter((item) =>
    user?.role ? item.roles.includes(user.role) : false
  );

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : -300 }}
        transition={{ type: 'spring', damping: 20 }}
        className={cn(
          'fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 shadow-lg z-50',
          'lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)]'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Mobile close button */}
          <div className="lg:hidden flex justify-end p-4">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              <X className="h-6 w-6 text-gray-600" />
            </motion.button>
          </div>

          {/* Navigation items */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            {filteredNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link key={item.path} to={item.path} onClick={onClose}>
                  <motion.div
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    className={cn(
                      'flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors',
                      isActive
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                        : 'text-gray-700 hover:bg-gray-100'
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="font-medium">{item.label}</span>
                  </motion.div>
                </Link>
              );
            })}
          </nav>
        </div>
      </motion.aside>
    </>
  );
}
