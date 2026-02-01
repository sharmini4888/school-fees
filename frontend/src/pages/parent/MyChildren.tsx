import { motion } from 'framer-motion';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { GlassCard } from '../../components/ui/GlassCard';
import { StudentCard } from '../../components/students/StudentCard';
import { useStudents } from '../../hooks/useStudents';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';

export default function MyChildren() {
  const { user } = useAuth();
  const { data, isLoading, error } = useStudents();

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
              <h2 className="text-2xl font-bold text-red-600 mb-2">Error Loading Children</h2>
              <p className="text-gray-600">Failed to fetch your children's data. Please try again later.</p>
            </div>
          </GlassCard>
        </div>
      </PageWrapper>
    );
  }

  const students = data?.items || [];

  return (
    <PageWrapper>
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            My Children
          </h1>
          <p className="text-gray-600">
            View and manage your children's information and fee details
          </p>
        </motion.div>

        {students.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <GlassCard>
              <div className="text-center py-12">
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
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No Children Linked</h3>
                <p className="text-gray-500 mb-4">
                  You don't have any children linked to your account yet.
                </p>
                <p className="text-sm text-gray-500">
                  Please contact the school administration to link your children to your account.
                </p>
              </div>
            </GlassCard>
          </motion.div>
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6"
            >
              <GlassCard>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <p className="text-gray-600 text-sm mb-1">Total Children</p>
                    <p className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                      {students.length}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-600 text-sm mb-1">Active Students</p>
                    <p className="text-3xl font-bold text-green-600">
                      {students.filter((s) => s.is_active).length}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-600 text-sm mb-1">Parent Name</p>
                    <p className="text-lg font-semibold text-gray-800">
                      {user?.full_name || 'Not Set'}
                    </p>
                  </div>
                </div>
              </GlassCard>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {students.map((student, index) => (
                <motion.div
                  key={student.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <StudentCard student={student} showActions={true} />
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>
    </PageWrapper>
  );
}
