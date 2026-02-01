import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { RevenueDataPoint } from '../../types';
import { TrendingUp } from 'lucide-react';

interface RevenueChartProps {
  data: RevenueDataPoint[];
  isLoading?: boolean;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: RevenueDataPoint;
  }>;
}

const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
  if (active && payload && payload.length > 0 && payload[0]) {
    const data = payload[0].payload;
    return (
      <div className="bg-white p-4 rounded-xl shadow-lg border border-gray-200">
        <p className="text-sm text-gray-600 mb-2">
          {format(parseISO(data.date), 'MMM dd, yyyy')}
        </p>
        <div className="space-y-1">
          <p className="text-sm font-semibold text-purple-600">
            Revenue: ₹{data.revenue.toLocaleString()}
          </p>
          <p className="text-sm text-gray-600">Payments: {data.payment_count}</p>
        </div>
      </div>
    );
  }
  return null;
};

export function RevenueChart({ data, isLoading }: RevenueChartProps) {
  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="p-6 rounded-2xl bg-white shadow-lg border border-gray-100"
      >
        <div className="h-8 w-48 bg-gray-200 rounded mb-6 animate-pulse" />
        <div className="h-80 bg-gray-100 rounded animate-pulse" />
      </motion.div>
    );
  }

  // Format data for the chart
  const chartData = data.map((item) => ({
    ...item,
    formattedDate: format(parseISO(item.date), 'MMM dd'),
  }));

  // Calculate total revenue
  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-2xl bg-white shadow-lg hover:shadow-xl transition-shadow border border-gray-100"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">Revenue Overview</h3>
          <p className="text-sm text-gray-600">Last {data.length} days collection</p>
        </div>
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl"
        >
          <TrendingUp className="w-5 h-5 text-purple-600" />
          <div>
            <p className="text-xs text-gray-600">Total</p>
            <p className="text-sm font-bold text-purple-600">
              ₹{totalRevenue.toLocaleString()}
            </p>
          </div>
        </motion.div>
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#9333ea" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#9333ea" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="formattedDate"
            stroke="#9ca3af"
            style={{ fontSize: '12px' }}
            tickLine={false}
          />
          <YAxis
            stroke="#9ca3af"
            style={{ fontSize: '12px' }}
            tickLine={false}
            tickFormatter={(value: number) => `₹${value / 1000}k`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#9333ea"
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorRevenue)"
            animationDuration={1000}
          />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
