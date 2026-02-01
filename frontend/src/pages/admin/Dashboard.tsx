import { motion } from 'framer-motion';
import {
  Users,
  GraduationCap,
  FileText,
  TrendingUp,
  Clock,
  AlertCircle,
  Zap,
  DollarSign,
} from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { StatsCard } from '../../components/admin/StatsCard';
import { RevenueChart } from '../../components/admin/RevenueChart';
import { RecentPayments } from '../../components/admin/RecentPayments';
import { OverdueFees } from '../../components/admin/OverdueFees';
import {
  useAdminStats,
  useRevenueData,
  useRecentPayments,
  useOverdueFees,
} from '../../hooks/useAdminStats';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const navigate = useNavigate();

  // Fetch all dashboard data
  const { data: stats, isLoading: statsLoading } = useAdminStats();
  const { data: revenueData = [], isLoading: revenueLoading } = useRevenueData(30);
  const { data: recentPayments = [], isLoading: paymentsLoading } = useRecentPayments(5);
  const { data: overdueFees = [], isLoading: overdueLoading } = useOverdueFees(5);

  return (
    <PageWrapper>
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 p-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Admin Dashboard
          </h1>
          <p className="text-gray-600">
            Welcome back! Here's what's happening with your school fees management.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Students"
            value={stats?.total_students.toLocaleString() || '0'}
            icon={GraduationCap}
            color="purple"
            isLoading={statsLoading}
          />
          <StatsCard
            title="Total Parents"
            value={stats?.total_parents.toLocaleString() || '0'}
            icon={Users}
            color="blue"
            isLoading={statsLoading}
          />
          <StatsCard
            title="Fee Structures"
            value={stats?.total_fee_structures.toLocaleString() || '0'}
            icon={FileText}
            color="green"
            isLoading={statsLoading}
          />
          <StatsCard
            title="Total Revenue"
            value={`₹${(stats?.total_revenue || 0).toLocaleString()}`}
            icon={TrendingUp}
            color="orange"
            isLoading={statsLoading}
          />
        </div>

        {/* Secondary Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Pending Amount"
            value={`₹${(stats?.pending_amount || 0).toLocaleString()}`}
            icon={Clock}
            color="orange"
            isLoading={statsLoading}
          />
          <StatsCard
            title="Overdue Amount"
            value={`₹${(stats?.overdue_amount || 0).toLocaleString()}`}
            icon={AlertCircle}
            color="red"
            isLoading={statsLoading}
          />
          <StatsCard
            title="Today's Payments"
            value={stats?.payment_count_today.toLocaleString() || '0'}
            icon={Zap}
            color="pink"
            isLoading={statsLoading}
          />
          <StatsCard
            title="Today's Revenue"
            value={`₹${(stats?.revenue_today || 0).toLocaleString()}`}
            icon={DollarSign}
            color="green"
            isLoading={statsLoading}
          />
        </div>

        {/* Revenue Chart */}
        <div className="mb-8">
          <RevenueChart data={revenueData} isLoading={revenueLoading} />
        </div>

        {/* Recent Activity Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentPayments
            payments={recentPayments}
            isLoading={paymentsLoading}
            onViewAll={() => navigate('/admin/payments')}
          />
          <OverdueFees
            fees={overdueFees}
            isLoading={overdueLoading}
            onViewAll={() => navigate('/admin/fee-records?status=overdue')}
          />
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/admin/students')}
            className="p-6 rounded-2xl bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg hover:shadow-xl transition-all"
          >
            <GraduationCap className="w-8 h-8 mb-3" />
            <h3 className="text-lg font-semibold mb-1">Manage Students</h3>
            <p className="text-sm text-purple-100">Add or update student records</p>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/admin/fee-structures')}
            className="p-6 rounded-2xl bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg hover:shadow-xl transition-all"
          >
            <FileText className="w-8 h-8 mb-3" />
            <h3 className="text-lg font-semibold mb-1">Fee Structures</h3>
            <p className="text-sm text-blue-100">Configure fee types and amounts</p>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/admin/payments')}
            className="p-6 rounded-2xl bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg hover:shadow-xl transition-all"
          >
            <DollarSign className="w-8 h-8 mb-3" />
            <h3 className="text-lg font-semibold mb-1">Record Payment</h3>
            <p className="text-sm text-green-100">Process student fee payments</p>
          </motion.button>
        </motion.div>
      </div>
    </PageWrapper>
  );
}
