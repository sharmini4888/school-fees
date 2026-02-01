import { motion } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard';
import { Student } from '../../types/student';
import { useStudentFeeRecords } from '../../hooks/useFeeRecords';
import { PaymentStatus } from '../../types/feeRecord';
import { useState } from 'react';

interface ChildrenSummaryProps {
  students: Student[];
}

export function ChildrenSummary({ students }: ChildrenSummaryProps) {
  if (students.length === 0) {
    return (
      <GlassCard>
        <div className="text-center py-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <span className="text-6xl mb-4 block">👨‍👩‍👧‍👦</span>
            <p className="text-gray-600 font-medium">No children found</p>
            <p className="text-sm text-gray-500 mt-2">
              Please contact the school administrator to link your children to your account
            </p>
          </motion.div>
        </div>
      </GlassCard>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-gray-800 mb-1">My Children</h2>
        <p className="text-gray-600">
          {students.length} {students.length === 1 ? 'child' : 'children'} enrolled
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {students.map((student, index) => (
          <StudentCard key={student.id} student={student} delay={index * 0.1} />
        ))}
      </div>
    </div>
  );
}

interface StudentCardProps {
  student: Student;
  delay: number;
}

function StudentCard({ student, delay }: StudentCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Fetch fee records for this student
  const { data: feeRecords } = useStudentFeeRecords(student.id);

  // Calculate student-specific stats
  const totalDue =
    feeRecords?.reduce((sum, record) => sum + record.amount_due, 0) || 0;
  const totalPaid =
    feeRecords?.reduce((sum, record) => sum + record.amount_paid, 0) || 0;
  const pending =
    feeRecords?.filter(
      (r) => r.payment_status === PaymentStatus.PENDING || r.payment_status === PaymentStatus.PARTIAL
    ).length || 0;
  const overdue =
    feeRecords?.filter((r) => r.payment_status === PaymentStatus.OVERDUE).length || 0;

  const paymentPercentage = totalDue > 0 ? (totalPaid / totalDue) * 100 : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
    >
      <GlassCard className="cursor-pointer h-full">
        <motion.div
          onClick={() => setIsExpanded(!isExpanded)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {/* Student Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg">
                {student.student_name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="font-bold text-gray-800">{student.student_name}</h3>
                <p className="text-xs text-gray-600">
                  Class {student.class_grade}
                  {student.section && ` - ${student.section}`}
                </p>
              </div>
            </div>
            <motion.button
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.3 }}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </motion.button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-2 mb-3">
            <QuickStat label="Pending" value={pending} color="yellow" />
            <QuickStat label="Overdue" value={overdue} color="red" />
          </div>

          {/* Progress Bar */}
          <div className="mb-2">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-medium text-gray-600">Payment Progress</span>
              <span className="text-xs font-semibold text-purple-600">
                {paymentPercentage.toFixed(0)}%
              </span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${paymentPercentage}%` }}
                transition={{ duration: 0.8, delay: delay + 0.2 }}
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
              />
            </div>
          </div>

          {/* Expanded Details */}
          <motion.div
            initial={false}
            animate={{
              height: isExpanded ? 'auto' : 0,
              opacity: isExpanded ? 1 : 0,
            }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="pt-4 mt-4 border-t border-gray-200 space-y-2">
              <DetailRow label="Roll Number" value={student.roll_number} />
              <DetailRow
                label="Total Due"
                value={`₹${totalDue.toLocaleString('en-IN')}`}
              />
              <DetailRow
                label="Total Paid"
                value={`₹${totalPaid.toLocaleString('en-IN')}`}
              />
              <DetailRow
                label="Remaining"
                value={`₹${(totalDue - totalPaid).toLocaleString('en-IN')}`}
              />
              <div className="pt-2">
                <a
                  href={`/fees/${student.id}`}
                  className="block w-full text-center px-4 py-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-semibold hover:shadow-lg transition-shadow"
                  onClick={(e) => e.stopPropagation()}
                >
                  View Details
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </GlassCard>
    </motion.div>
  );
}

interface QuickStatProps {
  label: string;
  value: number;
  color: 'yellow' | 'red';
}

function QuickStat({ label, value, color }: QuickStatProps) {
  const colorClasses = {
    yellow: 'bg-yellow-100 text-yellow-800',
    red: 'bg-red-100 text-red-800',
  };

  return (
    <div className="text-center p-2 rounded-lg bg-gray-50">
      <p className="text-xs text-gray-600 mb-1">{label}</p>
      <p className={`text-lg font-bold ${value > 0 ? colorClasses[color].split(' ')[1] : 'text-gray-800'}`}>
        {value}
      </p>
    </div>
  );
}

interface DetailRowProps {
  label: string;
  value: string;
}

function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className="text-gray-600">{label}:</span>
      <span className="font-semibold text-gray-800">{value}</span>
    </div>
  );
}
