import { motion } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard';
import { useFeeRecords } from '../../hooks/useFeeRecords';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { PaymentStatus } from '../../types/feeRecord';
import { formatDistance } from 'date-fns';

export function UpcomingDueDates() {
  // Fetch all fee records for the parent
  const { data: feeRecords, isLoading } = useFeeRecords();

  if (isLoading) {
    return (
      <GlassCard className="h-full">
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner />
        </div>
      </GlassCard>
    );
  }

  // Filter and sort upcoming dues (pending and partial payments)
  const upcomingDues = (feeRecords || [])
    .filter(
      (record) =>
        record.payment_status === PaymentStatus.PENDING ||
        record.payment_status === PaymentStatus.PARTIAL ||
        record.payment_status === PaymentStatus.OVERDUE
    )
    .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())
    .slice(0, 5); // Show only top 5 upcoming dues

  const hasUpcomingDues = upcomingDues.length > 0;

  return (
    <GlassCard className="h-full">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Upcoming Due Dates</h2>
        <p className="text-gray-600">Next fees due for payment</p>
      </div>

      {!hasUpcomingDues ? (
        <div className="text-center py-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <span className="text-6xl mb-4 block">🎉</span>
            <p className="text-gray-600 font-medium">All caught up!</p>
            <p className="text-sm text-gray-500 mt-2">No pending payments at the moment</p>
          </motion.div>
        </div>
      ) : (
        <div className="space-y-3">
          {upcomingDues.map((record, index) => (
            <DueItem
              key={record.id}
              feeName={record.fee_structure?.fee_name || 'Fee'}
              studentName={record.student?.student_name || 'Student'}
              dueDate={record.due_date}
              amount={record.amount_due - record.amount_paid}
              status={record.payment_status}
              delay={index * 0.1}
            />
          ))}
        </div>
      )}

      {hasUpcomingDues && upcomingDues.length === 5 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-4 pt-4 border-t border-gray-200 text-center"
        >
          <a
            href="/fees"
            className="text-sm text-purple-600 hover:text-purple-700 font-medium hover:underline"
          >
            View all fees →
          </a>
        </motion.div>
      )}
    </GlassCard>
  );
}

interface DueItemProps {
  feeName: string;
  studentName: string;
  dueDate: string;
  amount: number;
  status: PaymentStatus;
  delay: number;
}

function DueItem({ feeName, studentName, dueDate, amount, status, delay }: DueItemProps) {
  const dueDateTime = new Date(dueDate);
  const isOverdue = status === PaymentStatus.OVERDUE;
  const today = new Date();

  // Calculate time until/since due date
  const timeLabel = isOverdue
    ? `Overdue by ${formatDistance(dueDateTime, today)}`
    : `Due ${formatDistance(today, dueDateTime, { addSuffix: true })}`;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay }}
      whileHover={{ scale: 1.02, x: 5 }}
      className={`p-4 rounded-xl border-2 ${
        isOverdue
          ? 'border-red-200 bg-red-50/50'
          : status === PaymentStatus.PARTIAL
          ? 'border-yellow-200 bg-yellow-50/50'
          : 'border-purple-200 bg-purple-50/50'
      } transition-all`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <h4 className="font-semibold text-gray-800 text-sm mb-1">{feeName}</h4>
          <p className="text-xs text-gray-600">{studentName}</p>
        </div>
        <div className="text-right">
          <p className="font-bold text-gray-800">
            ₹{amount.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-200">
        <span
          className={`text-xs font-medium ${
            isOverdue ? 'text-red-600' : 'text-gray-600'
          }`}
        >
          {timeLabel}
        </span>
        <StatusBadge status={status} />
      </div>
    </motion.div>
  );
}

interface StatusBadgeProps {
  status: PaymentStatus;
}

function StatusBadge({ status }: StatusBadgeProps) {
  const statusConfig = {
    [PaymentStatus.PENDING]: {
      label: 'Pending',
      className: 'bg-blue-100 text-blue-700',
    },
    [PaymentStatus.PARTIAL]: {
      label: 'Partial',
      className: 'bg-yellow-100 text-yellow-700',
    },
    [PaymentStatus.PAID]: {
      label: 'Paid',
      className: 'bg-green-100 text-green-700',
    },
    [PaymentStatus.OVERDUE]: {
      label: 'Overdue',
      className: 'bg-red-100 text-red-700',
    },
  };

  const config = statusConfig[status];

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${config.className}`}>
      {config.label}
    </span>
  );
}
