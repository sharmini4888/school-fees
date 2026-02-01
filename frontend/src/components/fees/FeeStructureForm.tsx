import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FeeStructure, FeeStructureFormData, FeeType } from '../../types/fee';
import { GlassCard } from '../ui/GlassCard';
import { GradientButton } from '../ui/GradientButton';
import { AnimatedInput } from '../ui/AnimatedInput';
import { useCreateFeeStructure, useUpdateFeeStructure } from '../../hooks/useFees';

interface FeeStructureFormProps {
  feeStructure?: FeeStructure | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export function FeeStructureForm({ feeStructure, onSuccess, onCancel }: FeeStructureFormProps) {
  const isEditMode = !!feeStructure;
  const createMutation = useCreateFeeStructure();
  const updateMutation = useUpdateFeeStructure();

  const [formData, setFormData] = useState<FeeStructureFormData>({
    fee_name: '',
    fee_type: FeeType.TUITION,
    amount: 0,
    academic_term: '',
    class_grade: '',
    due_date: '',
    description: '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FeeStructureFormData, string>>>({});

  useEffect(() => {
    if (feeStructure) {
      setFormData({
        fee_name: feeStructure.fee_name,
        fee_type: feeStructure.fee_type,
        amount: feeStructure.amount,
        academic_term: feeStructure.academic_term,
        class_grade: feeStructure.class_grade,
        due_date: feeStructure.due_date,
        description: feeStructure.description || '',
      });
    }
  }, [feeStructure]);

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof FeeStructureFormData, string>> = {};

    if (!formData.fee_name.trim()) {
      newErrors.fee_name = 'Fee name is required';
    }

    if (formData.amount <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }

    if (!formData.academic_term.trim()) {
      newErrors.academic_term = 'Academic term is required';
    }

    if (!formData.class_grade.trim()) {
      newErrors.class_grade = 'Class/Grade is required';
    }

    if (!formData.due_date) {
      newErrors.due_date = 'Due date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    try {
      if (isEditMode && feeStructure) {
        await updateMutation.mutateAsync({
          id: feeStructure.id,
          data: formData,
        });
      } else {
        await createMutation.mutateAsync(formData);
      }
      onSuccess();
    } catch (error) {
      console.error('Failed to save fee structure:', error);
      alert('Failed to save fee structure. Please try again.');
    }
  };

  const handleChange = (field: keyof FeeStructureFormData, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onCancel}
      >
        <GlassCard
          className="max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
        >
          <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">
                {isEditMode ? 'Edit Fee Structure' : 'Create Fee Structure'}
              </h2>
              <button
                onClick={onCancel}
                className="text-gray-500 hover:text-gray-700 transition-colors"
                type="button"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Fee Name */}
              <AnimatedInput
                label="Fee Name *"
                type="text"
                placeholder="e.g., Tuition Fee Q1 2024"
                value={formData.fee_name}
                onChange={(e) => handleChange('fee_name', e.target.value)}
                error={errors.fee_name}
              />

              {/* Fee Type and Amount */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fee Type *
                  </label>
                  <select
                    value={formData.fee_type}
                    onChange={(e) => handleChange('fee_type', e.target.value as FeeType)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none transition-colors"
                  >
                    <option value={FeeType.TUITION}>Tuition</option>
                    <option value={FeeType.TRANSPORT}>Transport</option>
                    <option value={FeeType.LIBRARY}>Library</option>
                    <option value={FeeType.SPORTS}>Sports</option>
                    <option value={FeeType.MISC}>Miscellaneous</option>
                  </select>
                </div>

                <AnimatedInput
                  label="Amount *"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={formData.amount}
                  onChange={(e) => handleChange('amount', parseFloat(e.target.value) || 0)}
                  error={errors.amount}
                />
              </div>

              {/* Class/Grade and Academic Term */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AnimatedInput
                  label="Class/Grade *"
                  type="text"
                  placeholder="e.g., Grade 10"
                  value={formData.class_grade}
                  onChange={(e) => handleChange('class_grade', e.target.value)}
                  error={errors.class_grade}
                />

                <AnimatedInput
                  label="Academic Term *"
                  type="text"
                  placeholder="e.g., Q1 2024, Semester 1"
                  value={formData.academic_term}
                  onChange={(e) => handleChange('academic_term', e.target.value)}
                  error={errors.academic_term}
                />
              </div>

              {/* Due Date */}
              <AnimatedInput
                label="Due Date *"
                type="date"
                value={formData.due_date}
                onChange={(e) => handleChange('due_date', e.target.value)}
                error={errors.due_date}
              />

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description (Optional)
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  placeholder="Additional details about this fee..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none transition-colors resize-none"
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <GradientButton
                  type="submit"
                  isLoading={isLoading}
                  className="flex-1"
                  disabled={isLoading}
                >
                  {isEditMode ? 'Update Fee Structure' : 'Create Fee Structure'}
                </GradientButton>
                <button
                  type="button"
                  onClick={onCancel}
                  disabled={isLoading}
                  className="flex-1 px-6 py-3 rounded-full font-semibold text-gray-700 bg-gray-200 hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </GlassCard>
      </motion.div>
    </AnimatePresence>
  );
}
