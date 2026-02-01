import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color: 'purple' | 'blue' | 'green' | 'orange' | 'red' | 'pink';
  isLoading?: boolean;
}

const colorClasses = {
  purple: {
    bg: 'from-purple-500 to-purple-600',
    text: 'text-purple-600',
    iconBg: 'bg-purple-100',
    trendBg: 'bg-purple-50',
  },
  blue: {
    bg: 'from-blue-500 to-blue-600',
    text: 'text-blue-600',
    iconBg: 'bg-blue-100',
    trendBg: 'bg-blue-50',
  },
  green: {
    bg: 'from-green-500 to-green-600',
    text: 'text-green-600',
    iconBg: 'bg-green-100',
    trendBg: 'bg-green-50',
  },
  orange: {
    bg: 'from-orange-500 to-orange-600',
    text: 'text-orange-600',
    iconBg: 'bg-orange-100',
    trendBg: 'bg-orange-50',
  },
  red: {
    bg: 'from-red-500 to-red-600',
    text: 'text-red-600',
    iconBg: 'bg-red-100',
    trendBg: 'bg-red-50',
  },
  pink: {
    bg: 'from-pink-500 to-pink-600',
    text: 'text-pink-600',
    iconBg: 'bg-pink-100',
    trendBg: 'bg-pink-50',
  },
};

export function StatsCard({ title, value, icon: Icon, trend, color, isLoading }: StatsCardProps) {
  const colors = colorClasses[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02, y: -5 }}
      transition={{ duration: 0.3 }}
      className="p-6 rounded-2xl bg-white shadow-lg hover:shadow-xl border border-gray-100 relative overflow-hidden"
    >
      {/* Gradient background accent */}
      <div
        className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${colors.bg} opacity-5 rounded-bl-full`}
      />

      <div className="relative">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
            {isLoading ? (
              <div className="h-8 w-24 bg-gray-200 rounded animate-pulse" />
            ) : (
              <motion.h3
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                className="text-3xl font-bold text-gray-900"
              >
                {value}
              </motion.h3>
            )}
          </div>

          <motion.div
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.5 }}
            className={`p-3 rounded-xl ${colors.iconBg}`}
          >
            <Icon className={`w-6 h-6 ${colors.text}`} />
          </motion.div>
        </div>

        {trend && !isLoading && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className={`mt-4 inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${colors.trendBg} ${colors.text}`}
          >
            <span className={trend.isPositive ? 'text-green-600' : 'text-red-600'}>
              {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
            </span>
            <span className="ml-1 text-gray-600">vs last period</span>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
