import { motion } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { AlertTriangle, Clock, ArrowRight } from 'lucide-react';
import { OverdueFeeItem } from '../../types';

interface OverdueFeesProps {
  fees: OverdueFeeItem[];
  isLoading?: boolean;
  onViewAll?: () => void;
}

const getOverdueSeverity = (daysOverdue: number) => {
  if (daysOverdue > 60) {
    return {
      color: 'bg-red-100 text-red-700 border-red-200',
      badge: 'bg-red-500 text-white',
      label: 'Critical',
    };
  }
  if (daysOverdue > 30) {
    return {
      color: 'bg-orange-100 text-orange-700 border-orange-200',
      badge: 'bg-orange-500 text-white',
      label: 'High',
    };
  }
  return {
    color: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    badge: 'bg-yellow-500 text-white',
    label: 'Medium',
  };
};

export function OverdueFees({ fees, isLoading, onViewAll }: OverdueFeesProps) {
  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="p-6 rounded-2xl bg-white shadow-lg border border-gray-100"
      >
        <div className="h-6 w-40 bg-gray-200 rounded mb-4 animate-pulse" />
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-2xl bg-white shadow-lg hover:shadow-xl transition-shadow border border-gray-100"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-red-600" />
          <h3 className="text-lg font-semibold text-gray-900">Overdue Fees</h3>
        </div>
        {onViewAll && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onViewAll}
            className="text-sm text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1"
          >
            View All
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        )}
      </div>

      <div className="space-y-3">
        {fees.length === 0 ? (
          <div className="text-center py-8">
            <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No overdue fees</p>
            <p className="text-xs text-gray-400 mt-1">All payments are up to date!</p>
          </div>
        ) : (
          fees.map((fee, index) => {
            const severity = getOverdueSeverity(fee.days_overdue);
            const remainingAmount = fee.amount_due - fee.amount_paid;

            return (
              <motion.div
                key={fee.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.02, x: 5 }}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${severity.color}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-gray-900">{fee.student_name}</h4>
                      <span className="text-xs px-2 py-1 rounded-full bg-white/70 text-gray-600">
                        {fee.roll_number}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 mb-1">{fee.fee_name}</p>
                    <p className="text-xs text-gray-600">Class: {fee.class_grade}</p>
                  </div>
                  <motion.span
                    whileHover={{ scale: 1.1 }}
                    className={`text-xs px-3 py-1 rounded-full font-bold ${severity.badge}`}
                  >
                    {fee.days_overdue}d
                  </motion.span>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="bg-white/70 rounded-lg p-2">
                    <p className="text-xs text-gray-600">Due Date</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {format(parseISO(fee.due_date), 'MMM dd, yyyy')}
                    </p>
                  </div>
                  <div className="bg-white/70 rounded-lg p-2">
                    <p className="text-xs text-gray-600">Remaining</p>
                    <p className="text-sm font-semibold text-red-600">
                      ₹{remainingAmount.toLocaleString()}
                    </p>
                  </div>
                </div>

                {fee.amount_paid > 0 && (
                  <div className="flex items-center gap-2 text-xs">
                    <div className="flex-1 bg-white/50 rounded-full h-2 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(fee.amount_paid / fee.amount_due) * 100}%` }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className="h-full bg-gradient-to-r from-green-400 to-green-600"
                      />
                    </div>
                    <span className="text-gray-700 font-medium">
                      {Math.round((fee.amount_paid / fee.amount_due) * 100)}%
                    </span>
                  </div>
                )}
              </motion.div>
            );
          })
        )}
      </div>
    </motion.div>
  );
}
