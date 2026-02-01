import { motion } from 'framer-motion';
import { PaymentHistory, PaymentMethod } from '../../types/payment';
import { GlassCard } from '../ui/GlassCard';
import { GradientButton } from '../ui/GradientButton';
import { useDownloadReceipt } from '../../hooks/usePayments';
import { useState } from 'react';

interface PaymentCardProps {
  payment: PaymentHistory;
  showStudentInfo?: boolean;
  onDownloadReceipt?: (paymentId: number) => void;
}

const paymentMethodLabels: Record<PaymentMethod, string> = {
  [PaymentMethod.CASH]: 'Cash',
  [PaymentMethod.BANK_TRANSFER]: 'Bank Transfer',
  [PaymentMethod.CHEQUE]: 'Cheque',
  [PaymentMethod.ONLINE]: 'Online',
};

const paymentMethodColors: Record<PaymentMethod, string> = {
  [PaymentMethod.CASH]: 'bg-green-100 text-green-800',
  [PaymentMethod.BANK_TRANSFER]: 'bg-blue-100 text-blue-800',
  [PaymentMethod.CHEQUE]: 'bg-yellow-100 text-yellow-800',
  [PaymentMethod.ONLINE]: 'bg-purple-100 text-purple-800',
};

export function PaymentCard({ payment, showStudentInfo = true, onDownloadReceipt }: PaymentCardProps) {
  const downloadReceiptMutation = useDownloadReceipt();
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadReceipt = async () => {
    setIsDownloading(true);
    try {
      await downloadReceiptMutation.mutateAsync({
        paymentId: payment.id,
        receiptNumber: payment.receipt_number,
      });
      if (onDownloadReceipt) {
        onDownloadReceipt(payment.id);
      }
    } catch (error) {
      console.error('Failed to download receipt:', error);
      alert('Failed to download receipt. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <GlassCard className="hover:shadow-2xl transition-shadow duration-300">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Left Section - Payment Details */}
        <div className="flex-1 space-y-3">
          {/* Receipt Number and Date */}
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-semibold rounded-full">
              {payment.receipt_number}
            </span>
            <span className="text-gray-600 text-sm">
              {formatDate(payment.payment_date)}
            </span>
          </div>

          {/* Student Info (if available and enabled) */}
          {showStudentInfo && payment.fee_record?.student && (
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white font-semibold">
                {payment.fee_record.student.student_name.charAt(0)}
              </div>
              <div>
                <p className="font-semibold text-gray-900">
                  {payment.fee_record.student.student_name}
                </p>
                <p className="text-sm text-gray-600">
                  {payment.fee_record.student.roll_number} - Grade {payment.fee_record.student.class_grade}
                  {payment.fee_record.student.section && ` (${payment.fee_record.student.section})`}
                </p>
              </div>
            </div>
          )}

          {/* Fee Structure Info */}
          {payment.fee_record?.fee_structure && (
            <div className="text-sm text-gray-700">
              <p className="font-medium">{payment.fee_record.fee_structure.fee_name}</p>
              <p className="text-gray-600">
                {payment.fee_record.fee_structure.academic_term} - {payment.fee_record.fee_structure.fee_type}
              </p>
            </div>
          )}

          {/* Payment Method */}
          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${paymentMethodColors[payment.payment_method]}`}>
              {paymentMethodLabels[payment.payment_method]}
            </span>
            {payment.transaction_reference && (
              <span className="text-xs text-gray-600">
                Ref: {payment.transaction_reference}
              </span>
            )}
          </div>

          {/* Remarks */}
          {payment.remarks && (
            <p className="text-sm text-gray-600 italic">
              Note: {payment.remarks}
            </p>
          )}

          {/* Received By */}
          {payment.receiver && (
            <p className="text-xs text-gray-500">
              Received by: {payment.receiver.full_name}
            </p>
          )}
        </div>

        {/* Right Section - Amount and Actions */}
        <div className="flex flex-col items-end gap-3">
          {/* Amount */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 10 }}
            className="text-right"
          >
            <p className="text-sm text-gray-600">Amount Paid</p>
            <p className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              {formatCurrency(payment.amount_paid)}
            </p>
          </motion.div>

          {/* Download Receipt Button */}
          <GradientButton
            onClick={handleDownloadReceipt}
            disabled={isDownloading}
            className="text-sm px-4 py-2"
          >
            {isDownloading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Downloading...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download Receipt
              </span>
            )}
          </GradientButton>
        </div>
      </div>
    </GlassCard>
  );
}
