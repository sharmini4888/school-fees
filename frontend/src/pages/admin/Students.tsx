import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { GlassCard } from '../../components/ui/GlassCard';
import { GradientButton } from '../../components/ui/GradientButton';
import { StudentList } from '../../components/students/StudentList';
import { StudentForm } from '../../components/students/StudentForm';
import { useStudents } from '../../hooks/useStudents';
import { Student, StudentFilters } from '../../types/student';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

const CLASS_GRADES = [
  'All',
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

export default function Students() {
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | undefined>(undefined);
  const [filters, setFilters] = useState<StudentFilters>({
    skip: 0,
    limit: 100,
    is_active: true,
  });

  const { data, isLoading, error } = useStudents(filters);

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setShowForm(true);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingStudent(undefined);
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingStudent(undefined);
  };

  const handleFilterChange = (key: keyof StudentFilters, value: string | boolean | undefined) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  if (isLoading) {
    return (
      <PageWrapper>
        <div className="flex items-center justify-center min-h-screen">
          <LoadingSpinner />
        </div>
      </PageWrapper>
    );
  }

  if (error) {
    return (
      <PageWrapper>
        <div className="flex items-center justify-center min-h-screen">
          <GlassCard>
            <div className="text-center py-8">
              <h2 className="text-2xl font-bold text-red-600 mb-2">Error Loading Students</h2>
              <p className="text-gray-600">Failed to fetch students. Please try again later.</p>
            </div>
          </GlassCard>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Students Management
              </h1>
              <p className="text-gray-600 mt-2">
                Manage student records, enrollments, and information
              </p>
            </div>
            <GradientButton
              onClick={() => {
                setEditingStudent(undefined);
                setShowForm(true);
              }}
            >
              + Add Student
            </GradientButton>
          </div>

          <GlassCard>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Class Grade
                </label>
                <select
                  value={filters.class_grade || 'All'}
                  onChange={(e) =>
                    handleFilterChange('class_grade', e.target.value === 'All' ? undefined : e.target.value)
                  }
                  className="w-full px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-purple-500 focus:outline-none transition-colors"
                >
                  {CLASS_GRADES.map((grade) => (
                    <option key={grade} value={grade}>
                      {grade}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={filters.is_active === undefined ? 'All' : filters.is_active ? 'Active' : 'Inactive'}
                  onChange={(e) =>
                    handleFilterChange(
                      'is_active',
                      e.target.value === 'All' ? undefined : e.target.value === 'Active'
                    )
                  }
                  className="w-full px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-purple-500 focus:outline-none transition-colors"
                >
                  <option value="All">All</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={() => setFilters({ skip: 0, limit: 100, is_active: true })}
                  className="w-full px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium transition-colors"
                >
                  Reset Filters
                </button>
              </div>

              <div className="flex items-end">
                <div className="w-full bg-purple-50 px-4 py-2 rounded-lg">
                  <p className="text-sm text-gray-600">Total Students</p>
                  <p className="text-2xl font-bold text-purple-600">{data?.total || 0}</p>
                </div>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  handleFormCancel();
                }
              }}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="w-full max-w-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <GlassCard>
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">
                    {editingStudent ? 'Edit Student' : 'Add New Student'}
                  </h2>
                  <StudentForm
                    student={editingStudent}
                    onSuccess={handleFormSuccess}
                    onCancel={handleFormCancel}
                  />
                </GlassCard>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <GlassCard>
            <StudentList
              students={data?.items || []}
              onEdit={handleEdit}
              showActions={true}
            />
          </GlassCard>
        </motion.div>
      </div>
    </PageWrapper>
  );
}
