import { motion } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard';
import { useFeeRecordStats } from '../../hooks/useFeeRecords';
import { LoadingSpinner } from '../common/LoadingSpinner';

export function FeesSummaryCard() {
  // Get fee statistics for all parent's children
  const { data: stats, isLoading } = useFeeRecordStats();

  if (isLoading) {
    return (
      <GlassCard className="h-full">
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner />
        </div>
      </GlassCard>
    );
  }

  const totalDue = stats?.total_due || 0;
  const totalPaid = stats?.total_paid || 0;
  const totalPending = stats?.total_pending || 0;
  const totalOverdue = stats?.total_overdue || 0;

  const paymentPercentage = totalDue > 0 ? (totalPaid / totalDue) * 100 : 0;

  return (
    <GlassCard className="h-full">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Fee Summary</h2>
        <p className="text-gray-600">Overview of all school fees across your children</p>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Payment Progress</span>
          <span className="text-sm font-semibold text-purple-600">
            {paymentPercentage.toFixed(1)}%
          </span>
        </div>
        <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${paymentPercentage}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
          />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <StatCard
          label="Total Due"
          value={totalDue}
          color="blue"
          icon="💰"
          delay={0.1}
        />
        <StatCard
          label="Total Paid"
          value={totalPaid}
          color="green"
          icon="✅"
          delay={0.2}
        />
        <StatCard
          label="Pending"
          value={totalPending}
          color="yellow"
          icon="⏳"
          delay={0.3}
        />
        <StatCard
          label="Overdue"
          value={totalOverdue}
          color="red"
          icon="⚠️"
          delay={0.4}
        />
      </div>

      {/* Payment Status Breakdown */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Payment Status</h3>
        <div className="space-y-3">
          <StatusRow
            label="Paid"
            count={stats?.paid_count || 0}
            color="green"
          />
          <StatusRow
            label="Pending"
            count={stats?.pending_count || 0}
            color="yellow"
          />
          <StatusRow
            label="Partial"
            count={stats?.partial_count || 0}
            color="blue"
          />
          <StatusRow
            label="Overdue"
            count={stats?.overdue_count || 0}
            color="red"
          />
        </div>
      </div>
    </GlassCard>
  );
}

interface StatCardProps {
  label: string;
  value: number;
  color: 'blue' | 'green' | 'yellow' | 'red';
  icon: string;
  delay: number;
}

function StatCard({ label, value, color, icon, delay }: StatCardProps) {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    yellow: 'from-yellow-500 to-yellow-600',
    red: 'from-red-500 to-red-600',
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay }}
      whileHover={{ scale: 1.05, y: -3 }}
      className={`p-4 rounded-xl bg-gradient-to-br ${colorClasses[color]} text-white shadow-lg`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-2xl">{icon}</span>
        <span className="text-xs font-medium opacity-90">{label}</span>
      </div>
      <p className="text-2xl font-bold">
        ₹{value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
      </p>
    </motion.div>
  );
}

interface StatusRowProps {
  label: string;
  count: number;
  color: 'green' | 'yellow' | 'blue' | 'red';
}

function StatusRow({ label, count, color }: StatusRowProps) {
  const colorClasses = {
    green: 'bg-green-100 text-green-800',
    yellow: 'bg-yellow-100 text-yellow-800',
    blue: 'bg-blue-100 text-blue-800',
    red: 'bg-red-100 text-red-800',
  };

  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-gray-700">{label}</span>
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${colorClasses[color]}`}>
        {count} {count === 1 ? 'fee' : 'fees'}
      </span>
    </div>
  );
}
