import api from './api';
import {
  FeeRecord,
  FeeRecordFormData,
  AssignFeeFormData,
  MarkPaidFormData,
  FeeRecordFilters,
  FeeRecordStats,
} from '../types/feeRecord';
import { PaginatedResponse } from '../types';

export const feeRecordService = {
  // Get all fee records with optional filters
  getAll: async (filters?: FeeRecordFilters): Promise<FeeRecord[]> => {
    const params = new URLSearchParams();

    if (filters?.student_id) params.append('student_id', filters.student_id.toString());
    if (filters?.payment_status) params.append('payment_status', filters.payment_status);
    if (filters?.due_date_from) params.append('due_date_from', filters.due_date_from);
    if (filters?.due_date_to) params.append('due_date_to', filters.due_date_to);
    if (filters?.fee_type) params.append('fee_type', filters.fee_type);
    if (filters?.class_grade) params.append('class_grade', filters.class_grade);
    if (filters?.academic_term) params.append('academic_term', filters.academic_term);

    const queryString = params.toString();
    const url = queryString ? `/fee-records?${queryString}` : '/fee-records';

    const response = await api.get<FeeRecord[]>(url);
    return response.data;
  },

  // Get paginated fee records
  getPaginated: async (
    page: number = 1,
    perPage: number = 10,
    filters?: FeeRecordFilters
  ): Promise<PaginatedResponse<FeeRecord>> => {
    const params = new URLSearchParams({
      page: page.toString(),
      per_page: perPage.toString(),
    });

    if (filters?.student_id) params.append('student_id', filters.student_id.toString());
    if (filters?.payment_status) params.append('payment_status', filters.payment_status);
    if (filters?.due_date_from) params.append('due_date_from', filters.due_date_from);
    if (filters?.due_date_to) params.append('due_date_to', filters.due_date_to);
    if (filters?.fee_type) params.append('fee_type', filters.fee_type);
    if (filters?.class_grade) params.append('class_grade', filters.class_grade);
    if (filters?.academic_term) params.append('academic_term', filters.academic_term);

    const response = await api.get<PaginatedResponse<FeeRecord>>(`/fee-records?${params.toString()}`);
    return response.data;
  },

  // Get single fee record by ID
  getById: async (id: number): Promise<FeeRecord> => {
    const response = await api.get<FeeRecord>(`/fee-records/${id}`);
    return response.data;
  },

  // Get all fee records for a specific student
  getByStudentId: async (studentId: number): Promise<FeeRecord[]> => {
    const response = await api.get<FeeRecord[]>(`/fee-records/student/${studentId}`);
    return response.data;
  },

  // Get overdue fee records (admin only)
  getOverdue: async (): Promise<FeeRecord[]> => {
    const response = await api.get<FeeRecord[]>('/fee-records/overdue');
    return response.data;
  },

  // Get fee record statistics
  getStats: async (filters?: FeeRecordFilters): Promise<FeeRecordStats> => {
    const params = new URLSearchParams();

    if (filters?.student_id) params.append('student_id', filters.student_id.toString());
    if (filters?.class_grade) params.append('class_grade', filters.class_grade);
    if (filters?.academic_term) params.append('academic_term', filters.academic_term);

    const queryString = params.toString();
    const url = queryString ? `/fee-records/stats?${queryString}` : '/fee-records/stats';

    const response = await api.get<FeeRecordStats>(url);
    return response.data;
  },

  // Create a single fee record (admin only)
  create: async (data: FeeRecordFormData): Promise<FeeRecord> => {
    const response = await api.post<FeeRecord>('/fee-records', data);
    return response.data;
  },

  // Assign fee to multiple students (admin only)
  assignToStudents: async (data: AssignFeeFormData): Promise<FeeRecord[]> => {
    const response = await api.post<FeeRecord[]>('/fee-records/assign-bulk', data);
    return response.data;
  },

  // Update fee record (admin only)
  update: async (id: number, data: Partial<FeeRecordFormData>): Promise<FeeRecord> => {
    const response = await api.put<FeeRecord>(`/fee-records/${id}`, data);
    return response.data;
  },

  // Mark fee record as paid (admin only)
  markPaid: async (id: number, data: MarkPaidFormData): Promise<FeeRecord> => {
    const response = await api.put<FeeRecord>(`/fee-records/${id}/mark-paid`, data);
    return response.data;
  },

  // Record partial payment (admin only)
  recordPayment: async (id: number, data: MarkPaidFormData): Promise<FeeRecord> => {
    const response = await api.post<FeeRecord>(`/fee-records/${id}/record-payment`, data);
    return response.data;
  },

  // Delete fee record (admin only)
  delete: async (id: number): Promise<void> => {
    await api.delete(`/fee-records/${id}`);
  },
};

export default feeRecordService;
