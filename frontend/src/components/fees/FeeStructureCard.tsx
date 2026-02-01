import { motion } from 'framer-motion';
import { FeeStructure, FeeType } from '../../types/fee';
import { GlassCard } from '../ui/GlassCard';

interface FeeStructureCardProps {
  feeStructure: FeeStructure;
  onEdit?: (feeStructure: FeeStructure) => void;
  onDelete?: (id: number, feeName: string) => void;
  showActions?: boolean;
}

export function FeeStructureCard({
  feeStructure,
  onEdit,
  onDelete,
  showActions = true,
}: FeeStructureCardProps) {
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

  const getFeeTypeColor = (type: FeeType): string => {
    const colors: Record<FeeType, string> = {
      [FeeType.TUITION]: 'bg-blue-100 text-blue-800',
      [FeeType.TRANSPORT]: 'bg-green-100 text-green-800',
      [FeeType.LIBRARY]: 'bg-purple-100 text-purple-800',
      [FeeType.SPORTS]: 'bg-orange-100 text-orange-800',
      [FeeType.MISC]: 'bg-gray-100 text-gray-800',
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  return (
    <GlassCard className="hover:shadow-2xl transition-shadow">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {feeStructure.fee_name}
            </h3>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getFeeTypeColor(
                  feeStructure.fee_type
                )}`}
              >
                <span>{getFeeTypeIcon(feeStructure.fee_type)}</span>
                <span>{getFeeTypeLabel(feeStructure.fee_type)}</span>
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-purple-600">
              {formatCurrency(feeStructure.amount)}
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
          <div>
            <p className="text-sm text-gray-600 mb-1">Class/Grade</p>
            <p className="font-semibold text-gray-900">{feeStructure.class_grade}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Academic Term</p>
            <p className="font-semibold text-gray-900">{feeStructure.academic_term}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Due Date</p>
            <p className="font-semibold text-gray-900">{formatDate(feeStructure.due_date)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Created</p>
            <p className="font-semibold text-gray-900">{formatDate(feeStructure.created_at)}</p>
          </div>
        </div>

        {/* Description */}
        {feeStructure.description && (
          <div className="pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-600 mb-1">Description</p>
            <p className="text-gray-700">{feeStructure.description}</p>
          </div>
        )}

        {/* Actions */}
        {showActions && (onEdit || onDelete) && (
          <div className="flex gap-2 pt-4 border-t border-gray-200">
            {onEdit && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onEdit(feeStructure)}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
              >
                Edit
              </motion.button>
            )}
            {onDelete && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onDelete(feeStructure.id, feeStructure.fee_name)}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors"
              >
                Delete
              </motion.button>
            )}
          </div>
        )}
      </div>
    </GlassCard>
  );
}
