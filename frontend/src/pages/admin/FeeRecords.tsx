import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { GlassCard } from '../../components/ui/GlassCard';
import { GradientButton } from '../../components/ui/GradientButton';
import { FeeRecordList } from '../../components/fees/FeeRecordList';
import { AssignFeeForm } from '../../components/fees/AssignFeeForm';
import {
  useFeeRecords,
  useAssignFeeToStudents,
  useMarkFeeRecordPaid,
  useFeeRecordStats,
} from '../../hooks/useFeeRecords';
import { FeeRecord, AssignFeeFormData, MarkPaidFormData, PaymentMethod } from '../../types/feeRecord';

export default function FeeRecordsPage() {
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [selectedFeeRecord, setSelectedFeeRecord] = useState<FeeRecord | null>(null);
  const [showMarkPaidModal, setShowMarkPaidModal] = useState(false);

  // Fetch fee records
  const { data: feeRecords = [], isLoading, error } = useFeeRecords();

  // Fetch statistics
  const { data: stats } = useFeeRecordStats();

  // Mutations
  const assignFeeMutation = useAssignFeeToStudents();
  const markPaidMutation = useMarkFeeRecordPaid();

  const handleAssignFee = async (data: AssignFeeFormData) => {
    try {
      await assignFeeMutation.mutateAsync(data);
      setShowAssignForm(false);
    } catch (error) {
      console.error('Failed to assign fee:', error);
    }
  };

  const handleMarkPaid = (feeRecord: FeeRecord) => {
    setSelectedFeeRecord(feeRecord);
    setShowMarkPaidModal(true);
  };

  const handleMarkPaidSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedFeeRecord) return;

    const formData = new FormData(e.currentTarget);
    const data: MarkPaidFormData = {
      amount_paid: Number(formData.get('amount_paid')),
      payment_date: formData.get('payment_date') as string,
      payment_method: formData.get('payment_method') as PaymentMethod,
      transaction_reference: formData.get('transaction_reference') as string || undefined,
      remarks: formData.get('remarks') as string || undefined,
    };

    try {
      await markPaidMutation.mutateAsync({
        id: selectedFeeRecord.id,
        data,
      });
      setShowMarkPaidModal(false);
      setSelectedFeeRecord(null);
    } catch (error) {
      console.error('Failed to mark as paid:', error);
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  return (
    <PageWrapper>
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Fee Records Management</h1>
              <p className="text-gray-600 mt-1">Assign and track student fee records</p>
            </div>
            <GradientButton onClick={() => setShowAssignForm(true)}>
              + Assign Fee
            </GradientButton>
          </div>

          {/* Statistics Cards */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <GlassCard>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Total Due</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.total_due)}</p>
                  <p className="text-xs text-gray-500">{stats.pending_count + stats.overdue_count} pending records</p>
                </div>
              </GlassCard>

              <GlassCard>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Total Collected</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(stats.total_paid)}</p>
                  <p className="text-xs text-gray-500">{stats.paid_count} paid records</p>
                </div>
              </GlassCard>

              <GlassCard>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Pending Amount</p>
                  <p className="text-2xl font-bold text-yellow-600">{formatCurrency(stats.total_pending)}</p>
                  <p className="text-xs text-gray-500">{stats.pending_count} pending</p>
                </div>
              </GlassCard>

              <GlassCard>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Overdue Amount</p>
                  <p className="text-2xl font-bold text-red-600">{formatCurrency(stats.total_overdue)}</p>
                  <p className="text-xs text-gray-500">{stats.overdue_count} overdue</p>
                </div>
              </GlassCard>
            </div>
          )}

          {/* Error state */}
          {error && (
            <GlassCard className="bg-red-50 border-red-200">
              <p className="text-red-600">Failed to load fee records. Please try again.</p>
            </GlassCard>
          )}

          {/* Assign Fee Form Modal */}
          <AnimatePresence>
            {showAssignForm && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
                onClick={() => setShowAssignForm(false)}
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                >
                  <div className="p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Assign Fee to Students</h2>
                    <AssignFeeForm
                      onSubmit={handleAssignFee}
                      onCancel={() => setShowAssignForm(false)}
                      isLoading={assignFeeMutation.isPending}
                    />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mark as Paid Modal */}
          <AnimatePresence>
            {showMarkPaidModal && selectedFeeRecord && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
                onClick={() => {
                  setShowMarkPaidModal(false);
                  setSelectedFeeRecord(null);
                }}
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white rounded-2xl shadow-2xl max-w-lg w-full"
                >
                  <div className="p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Record Payment</h2>
                    <p className="text-sm text-gray-600 mb-6">
                      {selectedFeeRecord.student?.student_name} - {selectedFeeRecord.fee_structure?.fee_name}
                    </p>

                    <form onSubmit={handleMarkPaidSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Amount to Pay <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          name="amount_paid"
                          step="0.01"
                          min="0.01"
                          max={selectedFeeRecord.amount_due - selectedFeeRecord.amount_paid}
                          defaultValue={selectedFeeRecord.amount_due - selectedFeeRecord.amount_paid}
                          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none"
                          required
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Remaining: {formatCurrency(selectedFeeRecord.amount_due - selectedFeeRecord.amount_paid)}
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Payment Date <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="date"
                          name="payment_date"
                          defaultValue={new Date().toISOString().split('T')[0]}
                          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Payment Method <span className="text-red-500">*</span>
                        </label>
                        <select
                          name="payment_method"
                          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none"
                          required
                        >
                          <option value="cash">Cash</option>
                          <option value="bank_transfer">Bank Transfer</option>
                          <option value="cheque">Cheque</option>
                          <option value="online">Online</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Transaction Reference
                        </label>
                        <input
                          type="text"
                          name="transaction_reference"
                          placeholder="Optional transaction reference"
                          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Remarks</label>
                        <textarea
                          name="remarks"
                          rows={3}
                          placeholder="Optional remarks"
                          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none resize-none"
                        />
                      </div>

                      <div className="flex gap-4 pt-4">
                        <button
                          type="button"
                          onClick={() => {
                            setShowMarkPaidModal(false);
                            setSelectedFeeRecord(null);
                          }}
                          disabled={markPaidMutation.isPending}
                          className="flex-1 px-6 py-3 rounded-full font-semibold text-gray-700 bg-gray-200 hover:bg-gray-300 disabled:opacity-50 transition-colors"
                        >
                          Cancel
                        </button>
                        <GradientButton type="submit" disabled={markPaidMutation.isPending} className="flex-1">
                          {markPaidMutation.isPending ? 'Recording...' : 'Record Payment'}
                        </GradientButton>
                      </div>
                    </form>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Fee Records List */}
          <FeeRecordList
            feeRecords={feeRecords}
            onMarkPaid={handleMarkPaid}
            showStudent={true}
            showActions={true}
            showFilters={true}
            isLoading={isLoading}
          />
        </div>
      </div>
    </PageWrapper>
  );
}
