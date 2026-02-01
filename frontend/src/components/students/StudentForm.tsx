import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimatedInput } from '../ui/AnimatedInput';
import { GradientButton } from '../ui/GradientButton';
import { Student, StudentFormData } from '../../types/student';
import { useCreateStudent, useUpdateStudent } from '../../hooks/useStudents';

interface StudentFormProps {
  student?: Student;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const CLASS_GRADES = [
  'Kindergarten',
  'Grade 1',
  'Grade 2',
  'Grade 3',
  'Grade 4',
  'Grade 5',
  'Grade 6',
  'Grade 7',
  'Grade 8',
  'Grade 9',
  'Grade 10',
  'Grade 11',
  'Grade 12',
];

const SECTIONS = ['A', 'B', 'C', 'D', 'E'];

export function StudentForm({ student, onSuccess, onCancel }: StudentFormProps) {
  const [formData, setFormData] = useState<StudentFormData>({
    student_name: '',
    roll_number: '',
    class_grade: '',
    section: '',
    date_of_birth: '',
    parent_id: undefined,
  });

  const [errors, setErrors] = useState<Partial<Record<keyof StudentFormData, string>>>({});

  const createMutation = useCreateStudent();
  const updateMutation = useUpdateStudent();

  useEffect(() => {
    if (student) {
      setFormData({
        student_name: student.student_name,
        roll_number: student.roll_number,
        class_grade: student.class_grade,
        section: student.section || '',
        date_of_birth: student.date_of_birth,
        parent_id: student.parent_id,
      });
    }
  }, [student]);

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof StudentFormData, string>> = {};

    if (!formData.student_name.trim()) {
      newErrors.student_name = 'Student name is required';
    }

    if (!formData.roll_number.trim()) {
      newErrors.roll_number = 'Roll number is required';
    } else if (!/^[a-zA-Z0-9-]+$/.test(formData.roll_number)) {
      newErrors.roll_number = 'Roll number must be alphanumeric';
    }

    if (!formData.class_grade) {
      newErrors.class_grade = 'Class grade is required';
    }

    if (!formData.date_of_birth) {
      newErrors.date_of_birth = 'Date of birth is required';
    } else {
      const dob = new Date(formData.date_of_birth);
      const today = new Date();
      if (dob >= today) {
        newErrors.date_of_birth = 'Date of birth must be in the past';
      }
    }

    if (!student && !formData.parent_id) {
      newErrors.parent_id = 'Parent ID is required for new students';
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
      if (student) {
        await updateMutation.mutateAsync({
          id: student.id,
          data: {
            student_name: formData.student_name,
            class_grade: formData.class_grade,
            section: formData.section || null,
          },
        });
      } else {
        await createMutation.mutateAsync(formData);
      }

      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error('Failed to save student:', error);
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <AnimatedInput
        label="Student Name"
        type="text"
        value={formData.student_name}
        onChange={(e) => setFormData({ ...formData, student_name: e.target.value })}
        error={errors.student_name}
        placeholder="Enter student's full name"
        required
      />

      <AnimatedInput
        label="Roll Number"
        type="text"
        value={formData.roll_number}
        onChange={(e) => setFormData({ ...formData, roll_number: e.target.value })}
        error={errors.roll_number}
        placeholder="e.g., 2024-001"
        required
        disabled={!!student}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Class Grade <span className="text-red-500">*</span>
        </label>
        <select
          value={formData.class_grade}
          onChange={(e) => setFormData({ ...formData, class_grade: e.target.value })}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-colors"
          required
        >
          <option value="">Select class grade</option>
          {CLASS_GRADES.map((grade) => (
            <option key={grade} value={grade}>
              {grade}
            </option>
          ))}
        </select>
        {errors.class_grade && <p className="text-red-500 text-sm mt-1">{errors.class_grade}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Section</label>
        <select
          value={formData.section || ''}
          onChange={(e) => setFormData({ ...formData, section: e.target.value })}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-colors"
        >
          <option value="">Select section (optional)</option>
          {SECTIONS.map((section) => (
            <option key={section} value={section}>
              {section}
            </option>
          ))}
        </select>
      </div>

      <AnimatedInput
        label="Date of Birth"
        type="date"
        value={formData.date_of_birth}
        onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
        error={errors.date_of_birth}
        required
        max={new Date().toISOString().split('T')[0]}
      />

      {!student && (
        <AnimatedInput
          label="Parent ID"
          type="number"
          value={formData.parent_id || ''}
          onChange={(e) => setFormData({ ...formData, parent_id: parseInt(e.target.value) || undefined })}
          error={errors.parent_id}
          placeholder="Enter parent's user ID"
          required
        />
      )}

      <AnimatePresence>
        {(createMutation.isError || updateMutation.isError) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
          >
            Failed to {student ? 'update' : 'create'} student. Please try again.
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex space-x-3 pt-4">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-6 py-3 rounded-full font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
            disabled={isLoading}
          >
            Cancel
          </button>
        )}
        <GradientButton type="submit" className="flex-1" isLoading={isLoading}>
          {student ? 'Update Student' : 'Create Student'}
        </GradientButton>
      </div>
    </motion.form>
  );
}
