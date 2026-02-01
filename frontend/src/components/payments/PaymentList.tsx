import { motion } from 'framer-motion';
import { PaymentHistory } from '../../types/payment';
import { PaymentCard } from './PaymentCard';
import { useState } from 'react';

interface PaymentListProps {
  payments: PaymentHistory[];
  isLoading?: boolean;
  showStudentInfo?: boolean;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export function PaymentList({
  payments,
  isLoading = false,
  showStudentInfo = true,
}: PaymentListProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredPayments = payments.filter((payment) => {
    if (!searchTerm) return true;

    const searchLower = searchTerm.toLowerCase();
    return (
      payment.receipt_number.toLowerCase().includes(searchLower) ||
      payment.fee_record?.student?.student_name.toLowerCase().includes(searchLower) ||
      payment.fee_record?.student?.roll_number.toLowerCase().includes(searchLower) ||
      payment.transaction_reference?.toLowerCase().includes(searchLower)
    );
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const totalAmount = filteredPayments.reduce((sum, payment) => sum + payment.amount_paid, 0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-4">
          <svg className="animate-spin h-12 w-12 text-purple-600" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-gray-600">Loading payments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Payment History</h2>
          <p className="text-gray-600 mt-1">
            {filteredPayments.length} payment{filteredPayments.length !== 1 ? 's' : ''} found
          </p>
        </div>

        {/* Summary Card */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl text-white shadow-lg"
        >
          <p className="text-sm opacity-90">Total Amount</p>
          <p className="text-2xl font-bold">{formatCurrency(totalAmount)}</p>
        </motion.div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by receipt number, student name, or transaction reference..."
          className="w-full px-6 py-4 pl-12 rounded-2xl border-2 border-gray-200 focus:border-purple-500 outline-none transition-all duration-200 bg-white/80 backdrop-blur-sm"
        />
        <svg
          className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>

      {/* Empty State */}
      {filteredPayments.length === 0 && !isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-12"
        >
          <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No payments found</h3>
          <p className="text-gray-600">
            {searchTerm
              ? 'Try adjusting your search criteria'
              : 'No payment records available at the moment'}
          </p>
        </motion.div>
      )}

      {/* Payment Cards List */}
      {filteredPayments.length > 0 && (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-4"
        >
          {filteredPayments.map((payment) => (
            <motion.div key={payment.id} variants={itemVariants}>
              <PaymentCard payment={payment} showStudentInfo={showStudentInfo} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
