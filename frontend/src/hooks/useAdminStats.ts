import { useQuery } from '@tanstack/react-query';
import { adminService } from '../services/adminService';

/**
 * Hook to fetch admin dashboard statistics
 */
export function useAdminStats() {
  return useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => adminService.getStats(),
    refetchInterval: 60000, // Refetch every minute
    staleTime: 30000, // Consider data stale after 30 seconds
  });
}

/**
 * Hook to fetch revenue data for charts
 * @param days Number of days to fetch
 */
export function useRevenueData(days: number = 30) {
  return useQuery({
    queryKey: ['admin', 'revenue-data', days],
    queryFn: () => adminService.getRevenueData(days),
    staleTime: 300000, // Consider data stale after 5 minutes
  });
}

/**
 * Hook to fetch recent payments
 * @param limit Number of payments to fetch
 */
export function useRecentPayments(limit: number = 10) {
  return useQuery({
    queryKey: ['admin', 'recent-payments', limit],
    queryFn: () => adminService.getRecentPayments(limit),
    refetchInterval: 30000, // Refetch every 30 seconds
    staleTime: 15000, // Consider data stale after 15 seconds
  });
}

/**
 * Hook to fetch overdue fees
 * @param limit Number of overdue fees to fetch
 */
export function useOverdueFees(limit: number = 10) {
  return useQuery({
    queryKey: ['admin', 'overdue-fees', limit],
    queryFn: () => adminService.getOverdueFees(limit),
    refetchInterval: 60000, // Refetch every minute
    staleTime: 30000, // Consider data stale after 30 seconds
  });
}

/**
 * Hook to fetch fee collection report
 */
export function useFeeCollectionReport(startDate?: string, endDate?: string) {
  return useQuery({
    queryKey: ['admin', 'reports', 'fee-collection', startDate, endDate],
    queryFn: () => adminService.getFeeCollectionReport(startDate, endDate),
    enabled: !!(startDate && endDate), // Only fetch if dates are provided
  });
}

/**
 * Hook to fetch pending fees report
 */
export function usePendingFeesReport() {
  return useQuery({
    queryKey: ['admin', 'reports', 'pending-fees'],
    queryFn: () => adminService.getPendingFeesReport(),
  });
}
