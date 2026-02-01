import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PaymentFormData, PaymentMethod } from '../../types/payment';
import { GradientButton } from '../ui/GradientButton';
import { useRecordPayment } from '../../hooks/usePayments';

interface RecordPaymentFormProps {
  feeRecordId: number;
  amountDue: number;
  amountAlreadyPaid?: number;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function RecordPaymentForm({
  feeRecordId,
  amountDue,
  amountAlreadyPaid = 0,
  onSuccess,
  onCancel,
}: RecordPaymentFormProps) {
  const recordPaymentMutation = useRecordPayment();

  const remainingAmount = amountDue - amountAlreadyPaid;

  const [formData, setFormData] = useState<PaymentFormData>({
    fee_record_id: feeRecordId,
    amount_paid: remainingAmount,
    payment_date: new Date().toISOString().split('T')[0] || '',
    payment_method: PaymentMethod.CASH,
    transaction_reference: '',
    remarks: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setFormData((prev) => ({ ...prev, fee_record_id: feeRecordId }));
  }, [feeRecordId]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.amount_paid || formData.amount_paid <= 0) {
      newErrors.amount_paid = 'Amount must be greater than 0';
    }

    if (formData.amount_paid > remainingAmount) {
      newErrors.amount_paid = `Amount cannot exceed remaining balance of $${remainingAmount.toFixed(2)}`;
    }

    if (!formData.payment_date) {
      newErrors.payment_date = 'Payment date is required';
    }

    if (!formData.payment_method) {
      newErrors.payment_method = 'Payment method is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      await recordPaymentMutation.mutateAsync(formData);

      // Reset form
      setFormData({
        fee_record_id: feeRecordId,
        amount_paid: remainingAmount,
        payment_date: new Date().toISOString().split('T')[0] || '',
        payment_method: PaymentMethod.CASH,
        transaction_reference: '',
        remarks: '',
      });
      setErrors({});

      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error('Failed to record payment:', error);
      alert('Failed to record payment. Please try again.');
    }
  };

  const handleChange = (field: keyof PaymentFormData, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-xl p-6"
    >
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Record Payment</h2>

      {/* Payment Summary */}
      <div className="mb-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-sm text-gray-600">Total Due</p>
            <p className="text-lg font-bold text-gray-900">{formatCurrency(amountDue)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Already Paid</p>
            <p className="text-lg font-bold text-green-600">{formatCurrency(amountAlreadyPaid)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Remaining</p>
            <p className="text-lg font-bold text-purple-600">{formatCurrency(remainingAmount)}</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Amount Paid */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Amount Paid <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            max={remainingAmount}
            value={formData.amount_paid}
            onChange={(e) => handleChange('amount_paid', parseFloat(e.target.value))}
            className={`w-full px-4 py-3 rounded-xl border-2 ${
              errors.amount_paid ? 'border-red-500' : 'border-gray-200'
            } focus:border-purple-500 outline-none transition-all duration-200`}
            placeholder="0.00"
          />
          {errors.amount_paid && (
            <p className="text-red-500 text-sm mt-1">{errors.amount_paid}</p>
          )}
          <button
            type="button"
            onClick={() => handleChange('amount_paid', remainingAmount)}
            className="text-sm text-purple-600 hover:text-purple-700 mt-1"
          >
            Pay full remaining amount
          </button>
        </div>

        {/* Payment Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={formData.payment_date}
            onChange={(e) => handleChange('payment_date', e.target.value)}
            max={new Date().toISOString().split('T')[0]}
            className={`w-full px-4 py-3 rounded-xl border-2 ${
              errors.payment_date ? 'border-red-500' : 'border-gray-200'
            } focus:border-purple-500 outline-none transition-all duration-200`}
          />
          {errors.payment_date && (
            <p className="text-red-500 text-sm mt-1">{errors.payment_date}</p>
          )}
        </div>

        {/* Payment Method */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Method <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.payment_method}
            onChange={(e) => handleChange('payment_method', e.target.value as PaymentMethod)}
            className={`w-full px-4 py-3 rounded-xl border-2 ${
              errors.payment_method ? 'border-red-500' : 'border-gray-200'
            } focus:border-purple-500 outline-none transition-all duration-200`}
          >
            <option value={PaymentMethod.CASH}>Cash</option>
            <option value={PaymentMethod.BANK_TRANSFER}>Bank Transfer</option>
            <option value={PaymentMethod.CHEQUE}>Cheque</option>
            <option value={PaymentMethod.ONLINE}>Online</option>
          </select>
          {errors.payment_method && (
            <p className="text-red-500 text-sm mt-1">{errors.payment_method}</p>
          )}
        </div>

        {/* Transaction Reference */}
        {(formData.payment_method === PaymentMethod.BANK_TRANSFER ||
          formData.payment_method === PaymentMethod.CHEQUE ||
          formData.payment_method === PaymentMethod.ONLINE) && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Transaction Reference
            </label>
            <input
              type="text"
              value={formData.transaction_reference}
              onChange={(e) => handleChange('transaction_reference', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none transition-all duration-200"
              placeholder={
                formData.payment_method === PaymentMethod.CHEQUE
                  ? 'Cheque number'
                  : 'Transaction ID or reference number'
              }
            />
          </div>
        )}

        {/* Remarks */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Remarks (Optional)
          </label>
          <textarea
            value={formData.remarks}
            onChange={(e) => handleChange('remarks', e.target.value)}
            rows={3}
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none transition-all duration-200 resize-none"
            placeholder="Add any additional notes about this payment..."
          />
        </div>

        {/* Form Actions */}
        <div className="flex gap-3 pt-4">
          <GradientButton
            type="submit"
            disabled={recordPaymentMutation.isPending}
            className="flex-1"
          >
            {recordPaymentMutation.isPending ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Recording Payment...
              </span>
            ) : (
              'Record Payment'
            )}
          </GradientButton>

          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 rounded-full font-semibold text-gray-700 bg-gray-200 hover:bg-gray-300 transition-colors duration-200"
            >
              Cancel
            </button>
          )}
        </div>

        {/* Error Message */}
        {recordPaymentMutation.isError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700"
          >
            Failed to record payment. Please try again.
          </motion.div>
        )}

        {/* Success Message */}
        {recordPaymentMutation.isSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-green-50 border border-green-200 rounded-xl text-green-700"
          >
            Payment recorded successfully! Receipt will be generated automatically.
          </motion.div>
        )}
      </form>
    </motion.div>
  );
}
