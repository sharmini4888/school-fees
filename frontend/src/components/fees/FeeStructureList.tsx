import { useState } from 'react';
import { motion } from 'framer-motion';
import { useFeeStructures, useDeleteFeeStructure } from '../../hooks/useFees';
import { FeeStructure, FeeType, FeeStructureFilters } from '../../types/fee';
import { GlassCard } from '../ui/GlassCard';
import { GradientButton } from '../ui/GradientButton';
import { LoadingSpinner } from '../common/LoadingSpinner';

interface FeeStructureListProps {
  onCreateClick: () => void;
  onEditClick: (feeStructure: FeeStructure) => void;
}

export function FeeStructureList({ onCreateClick, onEditClick }: FeeStructureListProps) {
  const [filters, setFilters] = useState<FeeStructureFilters>({});
  const { data, isLoading, error } = useFeeStructures(filters);
  const deleteMutation = useDeleteFeeStructure();

  const handleDelete = async (id: number, feeName: string) => {
    if (window.confirm(`Are you sure you want to delete "${feeName}"? This action cannot be undone and will fail if there are associated fee records.`)) {
      try {
        await deleteMutation.mutateAsync(id);
        alert('Fee structure deleted successfully');
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        alert(`Failed to delete fee structure: ${errorMessage}`);
      }
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getFeeTypeIcon = (type: FeeType): string => {
    const icons: Record<FeeType, string> = {
      [FeeType.TUITION]: '📚',
      [FeeType.TRANSPORT]: '🚌',
      [FeeType.LIBRARY]: '📖',
      [FeeType.SPORTS]: '⚽',
      [FeeType.MISC]: '📋',
    };
    return icons[type] || '📋';
  };

  const getFeeTypeLabel = (type: FeeType): string => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <GlassCard className="bg-red-50/50">
        <p className="text-red-600">Error loading fee structures. Please try again later.</p>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Create Button */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Fee Structures</h2>
        <GradientButton onClick={onCreateClick}>
          + Create Fee Structure
        </GradientButton>
      </div>

      {/* Filters */}
      <GlassCard>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Class/Grade
            </label>
            <input
              type="text"
              placeholder="e.g., Grade 10"
              className="w-full px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-purple-500 outline-none"
              value={filters.class_grade || ''}
              onChange={(e) => setFilters({ ...filters, class_grade: e.target.value || undefined })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fee Type
            </label>
            <select
              className="w-full px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-purple-500 outline-none"
              value={filters.fee_type || ''}
              onChange={(e) => setFilters({ ...filters, fee_type: e.target.value as FeeType || undefined })}
            >
              <option value="">All Types</option>
              <option value={FeeType.TUITION}>Tuition</option>
              <option value={FeeType.TRANSPORT}>Transport</option>
              <option value={FeeType.LIBRARY}>Library</option>
              <option value={FeeType.SPORTS}>Sports</option>
              <option value={FeeType.MISC}>Miscellaneous</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Academic Term
            </label>
            <input
              type="text"
              placeholder="e.g., Q1 2024"
              className="w-full px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-purple-500 outline-none"
              value={filters.academic_term || ''}
              onChange={(e) => setFilters({ ...filters, academic_term: e.target.value || undefined })}
            />
          </div>
        </div>
      </GlassCard>

      {/* Table */}
      <GlassCard>
        {data && data.items.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Fee Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Type</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Class</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Amount</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Term</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Due Date</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((fee, index) => (
                  <motion.tr
                    key={fee.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b border-gray-100 hover:bg-purple-50/30 transition-colors"
                  >
                    <td className="px-4 py-3 text-sm text-gray-900">{fee.fee_name}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className="inline-flex items-center gap-1">
                        <span>{getFeeTypeIcon(fee.fee_type)}</span>
                        <span className="text-gray-700">{getFeeTypeLabel(fee.fee_type)}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{fee.class_grade}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                      {formatCurrency(fee.amount)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{fee.academic_term}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{formatDate(fee.due_date)}</td>
                    <td className="px-4 py-3 text-sm text-right">
                      <div className="flex justify-end gap-2">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => onEditClick(fee)}
                          className="px-3 py-1 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600 transition-colors"
                        >
                          Edit
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleDelete(fee.id, fee.fee_name)}
                          disabled={deleteMutation.isPending}
                          className="px-3 py-1 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Delete
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>

            {/* Total Count */}
            <div className="mt-4 text-sm text-gray-600">
              Total: {data.total} fee structure{data.total !== 1 ? 's' : ''}
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg mb-4">No fee structures found</p>
            <GradientButton onClick={onCreateClick}>
              Create Your First Fee Structure
            </GradientButton>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
