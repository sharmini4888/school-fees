import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AssignFeeFormData } from '../../types/feeRecord';
import { AnimatedInput } from '../ui/AnimatedInput';
import { GradientButton } from '../ui/GradientButton';
import { useFeeStructures } from '../../hooks/useFees';
import { useStudents } from '../../hooks/useStudents';

interface AssignFeeFormProps {
  onSubmit: (data: AssignFeeFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  initialData?: Partial<AssignFeeFormData>;
}

export function AssignFeeForm({
  onSubmit,
  onCancel,
  isLoading = false,
  initialData,
}: AssignFeeFormProps) {
  const [formData, setFormData] = useState<AssignFeeFormData>({
    student_ids: initialData?.student_ids || [],
    fee_structure_id: initialData?.fee_structure_id || 0,
    amount_due: initialData?.amount_due,
    due_date: initialData?.due_date || '',
    remarks: initialData?.remarks || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [classFilter, setClassFilter] = useState<string>('');
  const [selectedFeeStructure, setSelectedFeeStructure] = useState<number | null>(null);

  // Fetch fee structures
  const { data: feeStructuresData, isLoading: loadingFees } = useFeeStructures({
    is_active: true,
  });
  const feeStructures = feeStructuresData?.items || [];

  // Fetch students
  const { data: studentsData, isLoading: loadingStudents } = useStudents();
  const students = studentsData?.items || [];

  // Filter students by class
  const filteredStudents = students.filter((student) => {
    if (!classFilter) return true;
    return student.class_grade === classFilter;
  });

  // Get unique classes from students
  const uniqueClasses = Array.from(new Set(students.map((s) => s.class_grade)));

  // Auto-populate fields when fee structure is selected
  useEffect(() => {
    if (selectedFeeStructure) {
      const feeStructure = feeStructures.find((f) => f.id === selectedFeeStructure);
      if (feeStructure) {
        setFormData((prev) => ({
          ...prev,
          fee_structure_id: feeStructure.id,
          amount_due: prev.amount_due || feeStructure.amount,
          due_date: prev.due_date || feeStructure.due_date,
        }));
        setClassFilter(feeStructure.class_grade);
      }
    }
  }, [selectedFeeStructure, feeStructures]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (formData.student_ids.length === 0) {
      newErrors.student_ids = 'Please select at least one student';
    }

    if (!formData.fee_structure_id) {
      newErrors.fee_structure_id = 'Please select a fee structure';
    }

    if (!formData.amount_due || formData.amount_due <= 0) {
      newErrors.amount_due = 'Amount must be greater than 0';
    }

    if (!formData.due_date) {
      newErrors.due_date = 'Due date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const handleStudentToggle = (studentId: number) => {
    setFormData((prev) => ({
      ...prev,
      student_ids: prev.student_ids.includes(studentId)
        ? prev.student_ids.filter((id) => id !== studentId)
        : [...prev.student_ids, studentId],
    }));
  };

  const handleSelectAll = () => {
    if (formData.student_ids.length === filteredStudents.length) {
      setFormData((prev) => ({ ...prev, student_ids: [] }));
    } else {
      setFormData((prev) => ({
        ...prev,
        student_ids: filteredStudents.map((s) => s.id),
      }));
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      {/* Fee Structure Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Fee Structure <span className="text-red-500">*</span>
        </label>
        {loadingFees ? (
          <div className="text-sm text-gray-500">Loading fee structures...</div>
        ) : (
          <select
            value={selectedFeeStructure || ''}
            onChange={(e) => setSelectedFeeStructure(Number(e.target.value))}
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none bg-white"
          >
            <option value="">Select fee structure</option>
            {feeStructures.map((fee) => (
              <option key={fee.id} value={fee.id}>
                {fee.fee_name} - {fee.class_grade} ({fee.academic_term}) - ₹{fee.amount}
              </option>
            ))}
          </select>
        )}
        {errors.fee_structure_id && (
          <p className="text-red-500 text-sm mt-1">{errors.fee_structure_id}</p>
        )}
      </div>

      {/* Amount Due */}
      <AnimatedInput
        type="number"
        label="Amount Due"
        value={formData.amount_due || ''}
        onChange={(e) => setFormData({ ...formData, amount_due: Number(e.target.value) })}
        placeholder="Enter amount"
        step="0.01"
        min="0"
        error={errors.amount_due}
        required
      />

      {/* Due Date */}
      <AnimatedInput
        type="date"
        label="Due Date"
        value={formData.due_date}
        onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
        error={errors.due_date}
        required
      />

      {/* Class Filter for Students */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Class</label>
        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none bg-white"
        >
          <option value="">All Classes</option>
          {uniqueClasses.map((cls) => (
            <option key={cls} value={cls}>
              {cls}
            </option>
          ))}
        </select>
      </div>

      {/* Student Selection */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700">
            Select Students <span className="text-red-500">*</span>
          </label>
          <button
            type="button"
            onClick={handleSelectAll}
            className="text-sm text-purple-600 hover:text-purple-800 font-medium"
          >
            {formData.student_ids.length === filteredStudents.length
              ? 'Deselect All'
              : 'Select All'}
          </button>
        </div>

        {loadingStudents ? (
          <div className="text-sm text-gray-500">Loading students...</div>
        ) : (
          <div className="max-h-64 overflow-y-auto border-2 border-gray-200 rounded-xl p-4 space-y-2">
            {filteredStudents.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">
                No students found
                {classFilter && ` in ${classFilter}`}
              </p>
            ) : (
              filteredStudents.map((student) => (
                <label
                  key={student.id}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={formData.student_ids.includes(student.id)}
                    onChange={() => handleStudentToggle(student.id)}
                    className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{student.student_name}</p>
                    <p className="text-xs text-gray-500">
                      {student.roll_number} - {student.class_grade}
                      {student.section && ` ${student.section}`}
                    </p>
                  </div>
                </label>
              ))
            )}
          </div>
        )}
        {errors.student_ids && <p className="text-red-500 text-sm mt-1">{errors.student_ids}</p>}
        {formData.student_ids.length > 0 && (
          <p className="text-sm text-gray-600 mt-2">
            {formData.student_ids.length} student{formData.student_ids.length !== 1 ? 's' : ''}{' '}
            selected
          </p>
        )}
      </div>

      {/* Remarks */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Remarks</label>
        <textarea
          value={formData.remarks}
          onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
          placeholder="Optional notes or remarks"
          rows={3}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none resize-none"
        />
      </div>

      {/* Action buttons */}
      <div className="flex gap-4 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="flex-1 px-6 py-3 rounded-full font-semibold text-gray-700 bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Cancel
        </button>
        <GradientButton type="submit" disabled={isLoading} className="flex-1">
          {isLoading ? 'Assigning...' : 'Assign Fee'}
        </GradientButton>
      </div>
    </motion.form>
  );
}
