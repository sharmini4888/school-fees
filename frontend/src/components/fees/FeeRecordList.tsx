import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FeeRecord, FeeRecordFilters, PaymentStatus } from '../../types/feeRecord';
import { FeeRecordCard } from './FeeRecordCard';
import { AnimatedList } from '../ui/AnimatedList';
import { AnimatedInput } from '../ui/AnimatedInput';

interface FeeRecordListProps {
  feeRecords: FeeRecord[];
  onMarkPaid?: (feeRecord: FeeRecord) => void;
  onViewDetails?: (feeRecord: FeeRecord) => void;
  showActions?: boolean;
  showStudent?: boolean;
  showFilters?: boolean;
  isLoading?: boolean;
}

export function FeeRecordList({
  feeRecords,
  onMarkPaid,
  onViewDetails,
  showActions = true,
  showStudent = false,
  showFilters = true,
  isLoading = false,
}: FeeRecordListProps) {
  const [filters, setFilters] = useState<FeeRecordFilters>({});
  const [searchTerm, setSearchTerm] = useState('');

  // Filter fee records based on local filters and search
  const filteredRecords = feeRecords.filter((record) => {
    // Status filter
    if (filters.payment_status && record.payment_status !== filters.payment_status) {
      return false;
    }

    // Fee type filter
    if (filters.fee_type && record.fee_structure?.fee_type !== filters.fee_type) {
      return false;
    }

    // Class grade filter
    if (filters.class_grade) {
      const recordClass = showStudent
        ? record.student?.class_grade
        : record.fee_structure?.class_grade;
      if (recordClass !== filters.class_grade) {
        return false;
      }
    }

    // Academic term filter
    if (
      filters.academic_term &&
      record.fee_structure?.academic_term !== filters.academic_term
    ) {
      return false;
    }

    // Search term filter (searches in student name, roll number, fee name)
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const matchesStudent =
        record.student?.student_name.toLowerCase().includes(searchLower) ||
        record.student?.roll_number.toLowerCase().includes(searchLower);
      const matchesFee = record.fee_structure?.fee_name.toLowerCase().includes(searchLower);

      if (!matchesStudent && !matchesFee) {
        return false;
      }
    }

    return true;
  });

  // Sort records: overdue first, then by due date
  const sortedRecords = [...filteredRecords].sort((a, b) => {
    // Overdue records first
    if (a.payment_status === PaymentStatus.OVERDUE && b.payment_status !== PaymentStatus.OVERDUE) {
      return -1;
    }
    if (b.payment_status === PaymentStatus.OVERDUE && a.payment_status !== PaymentStatus.OVERDUE) {
      return 1;
    }

    // Then by due date (earliest first)
    return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
  });

  // Get unique values for filter dropdowns
  const uniqueStatuses = Array.from(
    new Set(feeRecords.map((r) => r.payment_status))
  ) as PaymentStatus[];
  const uniqueFeeTypes = Array.from(
    new Set(feeRecords.map((r) => r.fee_structure?.fee_type).filter(Boolean))
  );
  const uniqueClasses = Array.from(
    new Set(
      feeRecords
        .map((r) => (showStudent ? r.student?.class_grade : r.fee_structure?.class_grade))
        .filter(Boolean)
    )
  );
  const uniqueTerms = Array.from(
    new Set(feeRecords.map((r) => r.fee_structure?.academic_term).filter(Boolean))
  );

  return (
    <div className="space-y-6">
      {/* Filters section */}
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 shadow-xl"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Filters</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search */}
            <AnimatedInput
              type="text"
              placeholder="Search by name or fee..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="lg:col-span-2"
            />

            {/* Status filter */}
            <select
              value={filters.payment_status || ''}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  payment_status: e.target.value as PaymentStatus | undefined,
                })
              }
              className="px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none bg-white"
            >
              <option value="">All Statuses</option>
              {uniqueStatuses.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>

            {/* Fee type filter */}
            <select
              value={filters.fee_type || ''}
              onChange={(e) => setFilters({ ...filters, fee_type: e.target.value || undefined })}
              className="px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none bg-white"
            >
              <option value="">All Fee Types</option>
              {uniqueFeeTypes.map((type) => (
                <option key={type} value={type}>
                  {type ? type.charAt(0).toUpperCase() + type.slice(1) : ''}
                </option>
              ))}
            </select>

            {/* Class filter */}
            {uniqueClasses.length > 0 && (
              <select
                value={filters.class_grade || ''}
                onChange={(e) =>
                  setFilters({ ...filters, class_grade: e.target.value || undefined })
                }
                className="px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none bg-white"
              >
                <option value="">All Classes</option>
                {uniqueClasses.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            )}

            {/* Academic term filter */}
            {uniqueTerms.length > 0 && (
              <select
                value={filters.academic_term || ''}
                onChange={(e) =>
                  setFilters({ ...filters, academic_term: e.target.value || undefined })
                }
                className="px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none bg-white"
              >
                <option value="">All Terms</option>
                {uniqueTerms.map((term) => (
                  <option key={term} value={term}>
                    {term}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Clear filters */}
          {(filters.payment_status ||
            filters.fee_type ||
            filters.class_grade ||
            filters.academic_term ||
            searchTerm) && (
            <button
              onClick={() => {
                setFilters({});
                setSearchTerm('');
              }}
              className="mt-4 text-sm text-purple-600 hover:text-purple-800 font-medium"
            >
              Clear all filters
            </button>
          )}
        </motion.div>
      )}

      {/* Results summary */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Showing {sortedRecords.length} of {feeRecords.length} fee record
          {feeRecords.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && sortedRecords.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-12"
        >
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
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No fee records found</h3>
          <p className="text-gray-600">
            {searchTerm || Object.keys(filters).length > 0
              ? 'Try adjusting your filters'
              : 'No fee records available'}
          </p>
        </motion.div>
      )}

      {/* Fee records list */}
      {!isLoading && sortedRecords.length > 0 && (
        <AnimatePresence mode="wait">
          <motion.div
            key={`${searchTerm}-${JSON.stringify(filters)}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatedList>
              {sortedRecords.map((record) => (
                <FeeRecordCard
                  key={record.id}
                  feeRecord={record}
                  onMarkPaid={onMarkPaid}
                  onViewDetails={onViewDetails}
                  showActions={showActions}
                  showStudent={showStudent}
                />
              ))}
            </AnimatedList>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
