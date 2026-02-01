import { useState } from 'react';
import { motion } from 'framer-motion';
import { usePayments } from '../../hooks/usePayments';
import { PaymentList } from '../../components/payments/PaymentList';
import { RecordPaymentForm } from '../../components/payments/RecordPaymentForm';
import { PaymentFilters, PaymentMethod } from '../../types/payment';
import { GlassCard } from '../../components/ui/GlassCard';
import { GradientButton } from '../../components/ui/GradientButton';

export default function AdminPaymentsPage() {
  const [filters, setFilters] = useState<PaymentFilters>({});
  const [page, setPage] = useState(1);
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [selectedFeeRecordId, setSelectedFeeRecordId] = useState<number | null>(null);

  const { data, isLoading, error } = usePayments(filters, page, 20);

  const handleFilterChange = (newFilters: PaymentFilters) => {
    setFilters(newFilters);
    setPage(1); // Reset to first page when filters change
  };

  const handleRecordSuccess = () => {
    setShowRecordForm(false);
    setSelectedFeeRecordId(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 p-6">
      {/* Background decorations */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-200 rounded-full blur-3xl opacity-20 animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-200 rounded-full blur-3xl opacity-20 animate-pulse" />
      </div>

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        >
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Payment Management
            </h1>
            <p className="text-gray-600 mt-2">
              View and manage all payment records
            </p>
          </div>

          <GradientButton
            onClick={() => setShowRecordForm(!showRecordForm)}
            className="px-6 py-3"
          >
            {showRecordForm ? (
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Close Form
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Record New Payment
              </span>
            )}
          </GradientButton>
        </motion.div>

        {/* Statistics Cards */}
        {data && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            <GlassCard className="bg-gradient-to-br from-green-50 to-green-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Payments</p>
                  <p className="text-3xl font-bold text-gray-900">{data.total}</p>
                </div>
                <div className="w-16 h-16 rounded-full bg-green-200 flex items-center justify-center">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="bg-gradient-to-br from-blue-50 to-blue-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Current Page</p>
                  <p className="text-3xl font-bold text-gray-900">{data.payments.length}</p>
                  <p className="text-xs text-gray-500">payments shown</p>
                </div>
                <div className="w-16 h-16 rounded-full bg-blue-200 flex items-center justify-center">
                  <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="bg-gradient-to-br from-purple-50 to-purple-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Page</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {page} of {Math.ceil(data.total / data.per_page)}
                  </p>
                </div>
                <div className="w-16 h-16 rounded-full bg-purple-200 flex items-center justify-center">
                  <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* Filters Section */}
        <GlassCard>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Filters</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Payment Method Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Method
              </label>
              <select
                value={filters.payment_method || ''}
                onChange={(e) =>
                  handleFilterChange({
                    ...filters,
                    payment_method: e.target.value ? (e.target.value as PaymentMethod) : undefined,
                  })
                }
                className="w-full px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-purple-500 outline-none"
              >
                <option value="">All Methods</option>
                <option value={PaymentMethod.CASH}>Cash</option>
                <option value={PaymentMethod.BANK_TRANSFER}>Bank Transfer</option>
                <option value={PaymentMethod.CHEQUE}>Cheque</option>
                <option value={PaymentMethod.ONLINE}>Online</option>
              </select>
            </div>

            {/* Date From Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date From
              </label>
              <input
                type="date"
                value={filters.date_from || ''}
                onChange={(e) =>
                  handleFilterChange({ ...filters, date_from: e.target.value || undefined })
                }
                className="w-full px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-purple-500 outline-none"
              />
            </div>

            {/* Date To Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date To
              </label>
              <input
                type="date"
                value={filters.date_to || ''}
                onChange={(e) =>
                  handleFilterChange({ ...filters, date_to: e.target.value || undefined })
                }
                className="w-full px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-purple-500 outline-none"
              />
            </div>
          </div>

          {/* Clear Filters Button */}
          {(filters.payment_method || filters.date_from || filters.date_to) && (
            <button
              onClick={() => {
                setFilters({});
                setPage(1);
              }}
              className="mt-4 text-sm text-purple-600 hover:text-purple-700 font-medium"
            >
              Clear all filters
            </button>
          )}
        </GlassCard>

        {/* Record Payment Form (if shown) */}
        {showRecordForm && selectedFeeRecordId && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <RecordPaymentForm
              feeRecordId={selectedFeeRecordId}
              amountDue={0} // This should come from the fee record
              onSuccess={handleRecordSuccess}
              onCancel={() => setShowRecordForm(false)}
            />
          </motion.div>
        )}

        {/* Error State */}
        {error && (
          <GlassCard className="bg-red-50 border-red-200">
            <div className="flex items-center gap-3">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-red-700">Failed to load payments. Please try again.</p>
            </div>
          </GlassCard>
        )}

        {/* Payment List */}
        <GlassCard>
          <PaymentList
            payments={data?.payments || []}
            isLoading={isLoading}
            showStudentInfo={true}
          />
        </GlassCard>

        {/* Pagination */}
        {data && data.total > data.per_page && (
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 rounded-lg bg-white border-2 border-gray-200 text-gray-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:border-purple-500 transition-colors"
            >
              Previous
            </button>

            <span className="px-4 py-2 text-gray-700">
              Page {page} of {Math.ceil(data.total / data.per_page)}
            </span>

            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= Math.ceil(data.total / data.per_page)}
              className="px-4 py-2 rounded-lg bg-white border-2 border-gray-200 text-gray-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:border-purple-500 transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
