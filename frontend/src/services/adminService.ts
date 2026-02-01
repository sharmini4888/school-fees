import api from './api';
import {
  AdminStats,
  RevenueDataPoint,
  RecentPaymentItem,
  OverdueFeeItem,
} from '../types';

export const adminService = {
  /**
   * Get platform statistics for admin dashboard
   */
  getStats: async (): Promise<AdminStats> => {
    const response = await api.get<AdminStats>('/admin/stats');
    return response.data;
  },

  /**
   * Get revenue data for the last N days
   * @param days Number of days to fetch (default: 30)
   */
  getRevenueData: async (days: number = 30): Promise<RevenueDataPoint[]> => {
    const response = await api.get<RevenueDataPoint[]>('/admin/revenue-data', {
      params: { days },
    });
    return response.data;
  },

  /**
   * Get recent payments
   * @param limit Number of payments to fetch (default: 10)
   */
  getRecentPayments: async (limit: number = 10): Promise<RecentPaymentItem[]> => {
    const response = await api.get<RecentPaymentItem[]>('/admin/recent-payments', {
      params: { limit },
    });
    return response.data;
  },

  /**
   * Get overdue fees
   * @param limit Number of overdue fees to fetch (default: 10)
   */
  getOverdueFees: async (limit: number = 10): Promise<OverdueFeeItem[]> => {
    const response = await api.get<OverdueFeeItem[]>('/admin/overdue-fees', {
      params: { limit },
    });
    return response.data;
  },

  /**
   * Get fee collection report
   * @param startDate Start date for the report
   * @param endDate End date for the report
   */
  getFeeCollectionReport: async (
    startDate?: string,
    endDate?: string
  ): Promise<Record<string, unknown>> => {
    const response = await api.get('/admin/reports/fee-collection', {
      params: { start_date: startDate, end_date: endDate },
    });
    return response.data;
  },

  /**
   * Get pending fees report
   */
  getPendingFeesReport: async (): Promise<Record<string, unknown>> => {
    const response = await api.get('/admin/reports/pending-fees');
    return response.data;
  },
};
