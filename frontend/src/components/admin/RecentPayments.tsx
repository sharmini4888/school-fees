import { motion } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { Receipt, CreditCard, ArrowRight } from 'lucide-react';
import { RecentPaymentItem } from '../../types';

interface RecentPaymentsProps {
  payments: RecentPaymentItem[];
  isLoading?: boolean;
  onViewAll?: () => void;
}

const paymentMethodIcons = {
  cash: '💵',
  bank_transfer: '🏦',
  cheque: '📝',
  online: '💳',
};

const paymentMethodColors = {
  cash: 'bg-green-100 text-green-700',
  bank_transfer: 'bg-blue-100 text-blue-700',
  cheque: 'bg-orange-100 text-orange-700',
  online: 'bg-purple-100 text-purple-700',
};

export function RecentPayments({ payments, isLoading, onViewAll }: RecentPaymentsProps) {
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
            <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />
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
          <Receipt className="w-5 h-5 text-purple-600" />
          <h3 className="text-lg font-semibold text-gray-900">Recent Payments</h3>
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
        {payments.length === 0 ? (
          <div className="text-center py-8">
            <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No recent payments</p>
          </div>
        ) : (
          payments.map((payment, index) => (
            <motion.div
              key={payment.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.02, x: 5 }}
              className="p-4 rounded-xl bg-gradient-to-r from-gray-50 to-white hover:from-purple-50 hover:to-pink-50 border border-gray-100 hover:border-purple-200 transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold text-gray-900">{payment.student_name}</h4>
                    <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
                      {payment.class_grade}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mb-2">Receipt: {payment.receipt_number}</p>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium ${
                        paymentMethodColors[
                          payment.payment_method as keyof typeof paymentMethodColors
                        ]
                      }`}
                    >
                      {paymentMethodIcons[
                        payment.payment_method as keyof typeof paymentMethodIcons
                      ]}{' '}
                      {payment.payment_method.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-gray-500">
                      {format(parseISO(payment.payment_date), 'MMM dd, yyyy')}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-purple-600">
                    ₹{payment.amount.toLocaleString()}
                  </p>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
}
