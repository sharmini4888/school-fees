import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Student } from '../../types/student';
import { useNavigate } from 'react-router-dom';
import { useDeleteStudent } from '../../hooks/useStudents';

interface StudentListProps {
  students: Student[];
  onEdit?: (student: Student) => void;
  showActions?: boolean;
}

export function StudentList({ students, onEdit, showActions = true }: StudentListProps) {
  const navigate = useNavigate();
  const deleteMutation = useDeleteStudent();
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync(id);
      setDeleteConfirm(null);
    } catch (error) {
      console.error('Failed to delete student:', error);
    }
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (students.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12"
      >
        <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
          <svg
            className="w-12 h-12 text-purple-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">No Students Found</h3>
        <p className="text-gray-500">There are no students in the system yet.</p>
      </motion.div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white rounded-xl overflow-hidden shadow-lg">
        <thead className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
          <tr>
            <th className="px-6 py-4 text-left text-sm font-semibold">Roll No</th>
            <th className="px-6 py-4 text-left text-sm font-semibold">Name</th>
            <th className="px-6 py-4 text-left text-sm font-semibold">Class</th>
            <th className="px-6 py-4 text-left text-sm font-semibold">Section</th>
            <th className="px-6 py-4 text-left text-sm font-semibold">Date of Birth</th>
            <th className="px-6 py-4 text-left text-sm font-semibold">Status</th>
            {showActions && <th className="px-6 py-4 text-left text-sm font-semibold">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          <AnimatePresence>
            {students.map((student, index) => (
              <motion.tr
                key={student.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.05 }}
                className="hover:bg-purple-50 transition-colors duration-200"
              >
                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                  {student.roll_number}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white font-bold mr-3">
                      {student.student_name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {student.student_name}
                      </div>
                      {student.parent && (
                        <div className="text-xs text-gray-500">
                          Parent: {student.parent.full_name || student.parent.email}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">{student.class_grade}</td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {student.section || '-'}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {formatDate(student.date_of_birth)}
                </td>
                <td className="px-6 py-4">
                  {student.is_active ? (
                    <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                      Active
                    </span>
                  ) : (
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-semibold rounded-full">
                      Inactive
                    </span>
                  )}
                </td>
                {showActions && (
                  <td className="px-6 py-4">
                    <div className="flex space-x-2">
                      {onEdit && (
                        <button
                          onClick={() => onEdit(student)}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors"
                        >
                          Edit
                        </button>
                      )}
                      <button
                        onClick={() => navigate(`/fees/${student.id}`)}
                        className="text-purple-600 hover:text-purple-800 text-sm font-medium transition-colors"
                      >
                        Fees
                      </button>
                      {deleteConfirm === student.id ? (
                        <div className="flex space-x-1">
                          <button
                            onClick={() => handleDelete(student.id)}
                            className="text-red-600 hover:text-red-800 text-sm font-medium transition-colors"
                            disabled={deleteMutation.isPending}
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(null)}
                            className="text-gray-600 hover:text-gray-800 text-sm font-medium transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirm(student.id)}
                          className="text-red-600 hover:text-red-800 text-sm font-medium transition-colors"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </motion.tr>
            ))}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
}
