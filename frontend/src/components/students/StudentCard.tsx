import { motion } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard';
import { Student } from '../../types/student';
import { useNavigate } from 'react-router-dom';
import { GradientButton } from '../ui/GradientButton';

interface StudentCardProps {
  student: Student;
  showActions?: boolean;
}

export function StudentCard({ student, showActions = true }: StudentCardProps) {
  const navigate = useNavigate();

  const calculateAge = (dob: string): number => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <GlassCard className="hover:shadow-2xl transition-shadow duration-300">
      <div className="flex flex-col space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
              className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white font-bold text-2xl shadow-lg"
            >
              {student.student_name.charAt(0).toUpperCase()}
            </motion.div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">{student.student_name}</h3>
              <p className="text-sm text-gray-500">Roll No: {student.roll_number}</p>
            </div>
          </div>
          {student.is_active ? (
            <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
              Active
            </span>
          ) : (
            <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-semibold rounded-full">
              Inactive
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="bg-gray-50 p-3 rounded-lg">
            <p className="text-gray-500 text-xs">Class</p>
            <p className="font-semibold text-gray-800">
              {student.class_grade}
              {student.section && ` - ${student.section}`}
            </p>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg">
            <p className="text-gray-500 text-xs">Age</p>
            <p className="font-semibold text-gray-800">{calculateAge(student.date_of_birth)} years</p>
          </div>
        </div>

        <div className="bg-purple-50 p-3 rounded-lg">
          <p className="text-gray-500 text-xs mb-1">Date of Birth</p>
          <p className="font-semibold text-gray-800">{formatDate(student.date_of_birth)}</p>
        </div>

        {showActions && (
          <div className="flex space-x-2 pt-2">
            <GradientButton
              onClick={() => navigate(`/fees/${student.id}`)}
              className="flex-1 text-sm py-2"
            >
              View Fees
            </GradientButton>
            <GradientButton
              onClick={() => navigate(`/payments/${student.id}`)}
              variant="secondary"
              className="flex-1 text-sm py-2"
            >
              Payment History
            </GradientButton>
          </div>
        )}
      </div>
    </GlassCard>
  );
}
