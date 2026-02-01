import api from './api';
import { PaymentHistory, PaymentFormData, PaymentFilters, PaymentListResponse } from '../types/payment';

/**
 * Payment Service - API calls for payment management
 */

// Get all payments (filtered by role - admin sees all, parents see only their children's)
export const getPayments = async (filters?: PaymentFilters, page = 1, perPage = 20): Promise<PaymentListResponse> => {
  const params = new URLSearchParams({
    page: page.toString(),
    per_page: perPage.toString(),
  });

  if (filters?.student_id) params.append('student_id', filters.student_id.toString());
  if (filters?.fee_record_id) params.append('fee_record_id', filters.fee_record_id.toString());
  if (filters?.payment_method) params.append('payment_method', filters.payment_method);
  if (filters?.date_from) params.append('date_from', filters.date_from);
  if (filters?.date_to) params.append('date_to', filters.date_to);
  if (filters?.receipt_number) params.append('receipt_number', filters.receipt_number);

  const response = await api.get<PaymentListResponse>(`/payments?${params.toString()}`);
  return response.data;
};

// Get payment by ID
export const getPaymentById = async (id: number): Promise<PaymentHistory> => {
  const response = await api.get<PaymentHistory>(`/payments/${id}`);
  return response.data;
};

// Get all payments for a specific fee record
export const getPaymentsByFeeRecord = async (feeRecordId: number): Promise<PaymentHistory[]> => {
  const response = await api.get<PaymentHistory[]>(`/payments/fee-record/${feeRecordId}`);
  return response.data;
};

// Record a new payment (Admin only)
export const recordPayment = async (data: PaymentFormData): Promise<PaymentHistory> => {
  const response = await api.post<PaymentHistory>('/payments', data);
  return response.data;
};

// Download PDF receipt for a payment
export const downloadReceipt = async (paymentId: number): Promise<Blob> => {
  const response = await api.get(`/payments/${paymentId}/receipt`, {
    responseType: 'blob',
  });
  return response.data;
};

// Helper function to trigger receipt download
export const downloadReceiptFile = async (paymentId: number, receiptNumber: string): Promise<void> => {
  try {
    const blob = await downloadReceipt(paymentId);
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Receipt-${receiptNumber}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Failed to download receipt:', error);
    throw error;
  }
};

// Get payment statistics (Admin only)
export const getPaymentStats = async (): Promise<{
  total_collected: number;
  total_pending: number;
  total_payments: number;
  recent_payments: PaymentHistory[];
}> => {
  const response = await api.get('/payments/stats');
  return response.data;
};
