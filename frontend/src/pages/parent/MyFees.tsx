import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { GlassCard } from '../../components/ui/GlassCard';
import { FeeRecordList } from '../../components/fees/FeeRecordList';
import { useFeeRecords, useFeeRecordStats } from '../../hooks/useFeeRecords';
import { useStudents } from '../../hooks/useStudents';
import { PaymentStatus } from '../../types/feeRecord';

export default function MyFeesPage() {
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);

  // Fetch parent's students
  const { data: studentsData, isLoading: loadingStudents } = useStudents();
  const students = studentsData?.items || [];

  // Fetch all fee records for parent's students
  const { data: allFeeRecords = [], isLoading: loadingFees, error } = useFeeRecords();

  // Get statistics for selected student or all students
  const { data: stats } = useFeeRecordStats(
    selectedStudentId ? { student_id: selectedStudentId } : undefined
  );

  // Filter fee records by selected student
  const filteredFeeRecords = useMemo(() => {
    if (!selectedStudentId) return allFeeRecords;
    return allFeeRecords.filter((record) => record.student_id === selectedStudentId);
  }, [allFeeRecords, selectedStudentId]);

  // Calculate summary statistics
  const summary = useMemo(() => {
    const records = filteredFeeRecords;
    return {
      totalDue: records.reduce((sum, r) => sum + r.amount_due, 0),
      totalPaid: records.reduce((sum, r) => sum + r.amount_paid, 0),
      pendingCount: records.filter((r) => r.payment_status === PaymentStatus.PENDING).length,
      overdueCount: records.filter((r) => r.payment_status === PaymentStatus.OVERDUE).length,
      paidCount: records.filter((r) => r.payment_status === PaymentStatus.PAID).length,
      partialCount: records.filter((r) => r.payment_status === PaymentStatus.PARTIAL).length,
    };
  }, [filteredFeeRecords]);

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  const totalRemaining = summary.totalDue - summary.totalPaid;

  return (
    <PageWrapper>
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Children's Fees</h1>
            <p className="text-gray-600 mt-1">View and track fee payments for your children</p>
          </div>

          {/* Student selector */}
          {loadingStudents ? (
            <GlassCard>
              <div className="animate-pulse flex items-center gap-4">
                <div className="h-12 w-12 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                </div>
              </div>
            </GlassCard>
          ) : students.length > 0 ? (
            <GlassCard>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Select Student
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedStudentId(null)}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    selectedStudentId === null
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <p className="font-semibold text-gray-900">All Students</p>
                  <p className="text-sm text-gray-600">View all children's fees</p>
                </motion.button>

                {students.map((student) => (
                  <motion.button
                    key={student.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedStudentId(student.id)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      selectedStudentId === student.id
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <p className="font-semibold text-gray-900">{student.student_name}</p>
                    <p className="text-sm text-gray-600">
                      {student.roll_number} - {student.class_grade}
                      {student.section && ` ${student.section}`}
                    </p>
                  </motion.button>
                ))}
              </div>
            </GlassCard>
          ) : (
            <GlassCard>
              <div className="text-center py-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-100 mb-4">
                  <svg
                    className="w-8 h-8 text-purple-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Students Found</h3>
                <p className="text-gray-600">
                  No students are linked to your account. Please contact the school administrator.
                </p>
              </div>
            </GlassCard>
          )}

          {/* Summary Statistics */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <GlassCard>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Total Fees</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(summary.totalDue)}</p>
                  <p className="text-xs text-gray-500">
                    {filteredFeeRecords.length} fee record{filteredFeeRecords.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </GlassCard>

              <GlassCard>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Total Paid</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(summary.totalPaid)}</p>
                  <p className="text-xs text-gray-500">
                    {summary.paidCount} completed payment{summary.paidCount !== 1 ? 's' : ''}
                  </p>
                </div>
              </GlassCard>

              <GlassCard>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Remaining Balance</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {formatCurrency(totalRemaining)}
                  </p>
                  <p className="text-xs text-gray-500">
                    {summary.pendingCount + summary.partialCount} pending
                  </p>
                </div>
              </GlassCard>

              <GlassCard>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Overdue Fees</p>
                  <p className="text-2xl font-bold text-red-600">
                    {summary.overdueCount}
                  </p>
                  <p className="text-xs text-gray-500">
                    {summary.overdueCount === 0 ? 'All up to date' : 'Require immediate attention'}
                  </p>
                </div>
              </GlassCard>
            </div>
          )}

          {/* Payment Status Summary */}
          {filteredFeeRecords.length > 0 && (
            <GlassCard>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Status Summary</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-3xl font-bold text-green-600">{summary.paidCount}</p>
                  <p className="text-sm text-gray-600 mt-1">Paid</p>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <p className="text-3xl font-bold text-yellow-600">{summary.pendingCount}</p>
                  <p className="text-sm text-gray-600 mt-1">Pending</p>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-3xl font-bold text-blue-600">{summary.partialCount}</p>
                  <p className="text-sm text-gray-600 mt-1">Partial</p>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <p className="text-3xl font-bold text-red-600">{summary.overdueCount}</p>
                  <p className="text-sm text-gray-600 mt-1">Overdue</p>
                </div>
              </div>
            </GlassCard>
          )}

          {/* Error state */}
          {error && (
            <GlassCard className="bg-red-50 border-red-200">
              <p className="text-red-600">Failed to load fee records. Please try again.</p>
            </GlassCard>
          )}

          {/* Fee Records List */}
          <FeeRecordList
            feeRecords={filteredFeeRecords}
            showStudent={!selectedStudentId}
            showActions={false}
            showFilters={true}
            isLoading={loadingFees}
          />

          {/* Help text */}
          {filteredFeeRecords.some((r) => r.payment_status === PaymentStatus.OVERDUE) && (
            <GlassCard className="bg-red-50 border-red-200">
              <div className="flex items-start gap-3">
                <svg
                  className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
                <div>
                  <h4 className="font-semibold text-red-900">Overdue Fees Detected</h4>
                  <p className="text-sm text-red-800 mt-1">
                    You have overdue fee payments. Please contact the school office to make a payment
                    as soon as possible to avoid any penalties.
                  </p>
                </div>
              </div>
            </GlassCard>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}
