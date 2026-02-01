import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getPayments,
  getPaymentById,
  getPaymentsByFeeRecord,
  recordPayment,
  downloadReceiptFile,
  getPaymentStats
} from '../services/paymentService';
import { PaymentFormData, PaymentFilters } from '../types/payment';

/**
 * Custom React Query hooks for payment operations
 */

// Hook to fetch all payments with filters and pagination
export const usePayments = (filters?: PaymentFilters, page = 1, perPage = 20) => {
  return useQuery({
    queryKey: ['payments', filters, page, perPage],
    queryFn: () => getPayments(filters, page, perPage),
    staleTime: 30000, // 30 seconds
  });
};

// Hook to fetch a single payment by ID
export const usePayment = (id: number) => {
  return useQuery({
    queryKey: ['payment', id],
    queryFn: () => getPaymentById(id),
    enabled: !!id,
  });
};

// Hook to fetch all payments for a specific fee record
export const usePaymentsByFeeRecord = (feeRecordId: number) => {
  return useQuery({
    queryKey: ['payments', 'fee-record', feeRecordId],
    queryFn: () => getPaymentsByFeeRecord(feeRecordId),
    enabled: !!feeRecordId,
  });
};

// Hook to record a new payment (Admin only)
export const useRecordPayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: PaymentFormData) => recordPayment(data),
    onSuccess: () => {
      // Invalidate payment queries to refetch
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['fee-records'] });
      queryClient.invalidateQueries({ queryKey: ['payment-stats'] });
    },
  });
};

// Hook to download receipt
export const useDownloadReceipt = () => {
  return useMutation({
    mutationFn: ({ paymentId, receiptNumber }: { paymentId: number; receiptNumber: string }) =>
      downloadReceiptFile(paymentId, receiptNumber),
  });
};

// Hook to fetch payment statistics (Admin only)
export const usePaymentStats = () => {
  return useQuery({
    queryKey: ['payment-stats'],
    queryFn: () => getPaymentStats(),
    staleTime: 60000, // 1 minute
  });
};
