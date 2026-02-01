import { motion } from 'framer-motion';
import { FeeRecord, PaymentStatus } from '../../types/feeRecord';
import { GlassCard } from '../ui/GlassCard';
import { GradientButton } from '../ui/GradientButton';

interface FeeRecordCardProps {
  feeRecord: FeeRecord;
  onMarkPaid?: (feeRecord: FeeRecord) => void;
  onViewDetails?: (feeRecord: FeeRecord) => void;
  showActions?: boolean;
  showStudent?: boolean;
}

export function FeeRecordCard({
  feeRecord,
  onMarkPaid,
  onViewDetails,
  showActions = true,
  showStudent = false,
}: FeeRecordCardProps) {
  const getStatusColor = (status: PaymentStatus): string => {
    switch (status) {
      case PaymentStatus.PAID:
        return 'text-green-600 bg-green-100';
      case PaymentStatus.PENDING:
        return 'text-yellow-600 bg-yellow-100';
      case PaymentStatus.OVERDUE:
        return 'text-red-600 bg-red-100';
      case PaymentStatus.PARTIAL:
        return 'text-blue-600 bg-blue-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusBadge = (status: PaymentStatus): string => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const isOverdue = feeRecord.payment_status === PaymentStatus.OVERDUE;
  const isPaid = feeRecord.payment_status === PaymentStatus.PAID;
  const remainingAmount = feeRecord.amount_due - feeRecord.amount_paid;
  const paidPercentage = (feeRecord.amount_paid / feeRecord.amount_due) * 100;

  return (
    <GlassCard className="relative overflow-hidden">
      {/* Status indicator stripe */}
      <div
        className={`absolute top-0 left-0 right-0 h-1 ${
          isPaid
            ? 'bg-green-500'
            : isOverdue
            ? 'bg-red-500'
            : feeRecord.payment_status === PaymentStatus.PARTIAL
            ? 'bg-blue-500'
            : 'bg-yellow-500'
        }`}
      />

      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900">
              {feeRecord.fee_structure?.fee_name || 'Fee Record'}
            </h3>
            {showStudent && feeRecord.student && (
              <p className="text-sm text-gray-600 mt-1">
                {feeRecord.student.student_name} - {feeRecord.student.roll_number}
              </p>
            )}
            <p className="text-xs text-gray-500 mt-1">
              {feeRecord.fee_structure?.academic_term} | {feeRecord.fee_structure?.fee_type}
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
              feeRecord.payment_status
            )}`}
          >
            {getStatusBadge(feeRecord.payment_status)}
          </span>
        </div>

        {/* Fee details */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-500">Amount Due</p>
            <p className="text-lg font-semibold text-gray-900">
              {formatCurrency(feeRecord.amount_due)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Amount Paid</p>
            <p className="text-lg font-semibold text-green-600">
              {formatCurrency(feeRecord.amount_paid)}
            </p>
          </div>
        </div>

        {/* Payment progress bar */}
        {feeRecord.payment_status !== PaymentStatus.PENDING && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-gray-600">
              <span>Payment Progress</span>
              <span>{paidPercentage.toFixed(0)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${paidPercentage}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className={`h-2 rounded-full ${
                  isPaid ? 'bg-green-500' : 'bg-blue-500'
                }`}
              />
            </div>
          </div>
        )}

        {/* Remaining amount for partial payments */}
        {feeRecord.payment_status === PaymentStatus.PARTIAL && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-xs text-blue-800 font-medium">Remaining Balance</p>
            <p className="text-xl font-bold text-blue-900">{formatCurrency(remainingAmount)}</p>
          </div>
        )}

        {/* Due date */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Due Date</span>
          <span className={`font-medium ${isOverdue ? 'text-red-600' : 'text-gray-900'}`}>
            {formatDate(feeRecord.due_date)}
            {isOverdue && ' (Overdue)'}
          </span>
        </div>

        {/* Payment date for paid fees */}
        {feeRecord.paid_date && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Paid Date</span>
            <span className="font-medium text-gray-900">{formatDate(feeRecord.paid_date)}</span>
          </div>
        )}

        {/* Payment method */}
        {feeRecord.payment_method && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Payment Method</span>
            <span className="font-medium text-gray-900 capitalize">
              {feeRecord.payment_method.replace('_', ' ')}
            </span>
          </div>
        )}

        {/* Transaction reference */}
        {feeRecord.transaction_reference && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Transaction Ref</span>
            <span className="font-mono text-xs text-gray-900">
              {feeRecord.transaction_reference}
            </span>
          </div>
        )}

        {/* Remarks */}
        {feeRecord.remarks && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
            <p className="text-xs text-gray-600 font-medium mb-1">Remarks</p>
            <p className="text-sm text-gray-800">{feeRecord.remarks}</p>
          </div>
        )}

        {/* Action buttons */}
        {showActions && (
          <div className="flex gap-2 pt-2">
            {onViewDetails && (
              <button
                onClick={() => onViewDetails(feeRecord)}
                className="flex-1 px-4 py-2 text-sm font-medium text-purple-600 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
              >
                View Details
              </button>
            )}
            {onMarkPaid && feeRecord.payment_status !== PaymentStatus.PAID && (
              <GradientButton
                onClick={() => onMarkPaid(feeRecord)}
                className="flex-1 text-sm py-2"
              >
                {feeRecord.payment_status === PaymentStatus.PARTIAL
                  ? 'Record Payment'
                  : 'Mark as Paid'}
              </GradientButton>
            )}
          </div>
        )}
      </div>
    </GlassCard>
  );
}
