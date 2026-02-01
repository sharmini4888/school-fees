import { motion } from 'framer-motion';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { MeshBackground } from '../../components/layout/MeshBackground';
import { FeesSummaryCard } from '../../components/parent/FeesSummaryCard';
import { UpcomingDueDates } from '../../components/parent/UpcomingDueDates';
import { ChildrenSummary } from '../../components/parent/ChildrenSummary';
import { useAuth } from '../../context/AuthContext';
import { studentService } from '../../services/studentService';
import { useQuery } from '@tanstack/react-query';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export default function ParentDashboard() {
  const { user } = useAuth();

  // Fetch parent's children
  const { data: studentsData, isLoading: isLoadingStudents } = useQuery({
    queryKey: ['students', 'parent'],
    queryFn: () => studentService.getStudents(),
  });

  const students = studentsData?.items || [];

  if (isLoadingStudents) {
    return (
      <PageWrapper>
        <MeshBackground />
        <div className="flex items-center justify-center min-h-screen">
          <LoadingSpinner />
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <MeshBackground />
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Welcome back, {user?.full_name || 'Parent'}!
          </h1>
          <p className="text-gray-600">
            Here's an overview of your children's school fees and payment status.
          </p>
        </motion.div>

        {/* Children Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8"
        >
          <ChildrenSummary students={students} />
        </motion.div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Fees Summary - Takes 2 columns */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="lg:col-span-2"
          >
            <FeesSummaryCard />
          </motion.div>

          {/* Upcoming Due Dates - Takes 1 column */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <UpcomingDueDates />
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <QuickActionCard
            title="View All Fees"
            description="See detailed fee breakdown for all children"
            icon="📊"
            href="/fees"
          />
          <QuickActionCard
            title="Payment History"
            description="Review all past payments and receipts"
            icon="📜"
            href="/payment-history"
          />
          <QuickActionCard
            title="My Children"
            description="Manage your children's information"
            icon="👨‍👩‍👧‍👦"
            href="/children"
          />
        </motion.div>
      </div>
    </PageWrapper>
  );
}

interface QuickActionCardProps {
  title: string;
  description: string;
  icon: string;
  href: string;
}

function QuickActionCard({ title, description, icon, href }: QuickActionCardProps) {
  return (
    <motion.a
      href={href}
      whileHover={{ scale: 1.03, y: -5 }}
      whileTap={{ scale: 0.98 }}
      className="block p-6 rounded-2xl bg-white/80 backdrop-blur-lg border border-gray-200 shadow-lg hover:shadow-xl transition-shadow"
    >
      <div className="flex items-start gap-4">
        <span className="text-4xl">{icon}</span>
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-1">{title}</h3>
          <p className="text-sm text-gray-600">{description}</p>
        </div>
      </div>
    </motion.a>
  );
}
