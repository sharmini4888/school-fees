import { useQuery, useMutation, useQueryClient, UseQueryOptions } from '@tanstack/react-query';
import feeRecordService from '../services/feeRecordService';
import {
  FeeRecord,
  FeeRecordFormData,
  AssignFeeFormData,
  MarkPaidFormData,
  FeeRecordFilters,
  FeeRecordStats,
} from '../types/feeRecord';
import { PaginatedResponse } from '../types';

// Query keys
export const feeRecordKeys = {
  all: ['feeRecords'] as const,
  lists: () => [...feeRecordKeys.all, 'list'] as const,
  list: (filters?: FeeRecordFilters) => [...feeRecordKeys.lists(), filters] as const,
  paginated: (page: number, perPage: number, filters?: FeeRecordFilters) =>
    [...feeRecordKeys.lists(), 'paginated', page, perPage, filters] as const,
  details: () => [...feeRecordKeys.all, 'detail'] as const,
  detail: (id: number) => [...feeRecordKeys.details(), id] as const,
  student: (studentId: number) => [...feeRecordKeys.all, 'student', studentId] as const,
  overdue: () => [...feeRecordKeys.all, 'overdue'] as const,
  stats: (filters?: FeeRecordFilters) => [...feeRecordKeys.all, 'stats', filters] as const,
};

// Get all fee records
export function useFeeRecords(
  filters?: FeeRecordFilters,
  options?: UseQueryOptions<FeeRecord[], Error>
) {
  return useQuery<FeeRecord[], Error>({
    queryKey: feeRecordKeys.list(filters),
    queryFn: () => feeRecordService.getAll(filters),
    ...options,
  });
}

// Get paginated fee records
export function useFeeRecordsPaginated(
  page: number = 1,
  perPage: number = 10,
  filters?: FeeRecordFilters,
  options?: UseQueryOptions<PaginatedResponse<FeeRecord>, Error>
) {
  return useQuery<PaginatedResponse<FeeRecord>, Error>({
    queryKey: feeRecordKeys.paginated(page, perPage, filters),
    queryFn: () => feeRecordService.getPaginated(page, perPage, filters),
    ...options,
  });
}

// Get single fee record
export function useFeeRecord(
  id: number,
  options?: UseQueryOptions<FeeRecord, Error>
) {
  return useQuery<FeeRecord, Error>({
    queryKey: feeRecordKeys.detail(id),
    queryFn: () => feeRecordService.getById(id),
    enabled: !!id,
    ...options,
  });
}

// Get fee records for a student
export function useStudentFeeRecords(
  studentId: number,
  options?: UseQueryOptions<FeeRecord[], Error>
) {
  return useQuery<FeeRecord[], Error>({
    queryKey: feeRecordKeys.student(studentId),
    queryFn: () => feeRecordService.getByStudentId(studentId),
    enabled: !!studentId,
    ...options,
  });
}

// Get overdue fee records
export function useOverdueFeeRecords(
  options?: UseQueryOptions<FeeRecord[], Error>
) {
  return useQuery<FeeRecord[], Error>({
    queryKey: feeRecordKeys.overdue(),
    queryFn: () => feeRecordService.getOverdue(),
    ...options,
  });
}

// Get fee record statistics
export function useFeeRecordStats(
  filters?: FeeRecordFilters,
  options?: UseQueryOptions<FeeRecordStats, Error>
) {
  return useQuery<FeeRecordStats, Error>({
    queryKey: feeRecordKeys.stats(filters),
    queryFn: () => feeRecordService.getStats(filters),
    ...options,
  });
}

// Create fee record mutation
export function useCreateFeeRecord() {
  const queryClient = useQueryClient();

  return useMutation<FeeRecord, Error, FeeRecordFormData>({
    mutationFn: (data: FeeRecordFormData) => feeRecordService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: feeRecordKeys.lists() });
      queryClient.invalidateQueries({ queryKey: feeRecordKeys.all });
    },
  });
}

// Assign fee to students mutation
export function useAssignFeeToStudents() {
  const queryClient = useQueryClient();

  return useMutation<FeeRecord[], Error, AssignFeeFormData>({
    mutationFn: (data: AssignFeeFormData) => feeRecordService.assignToStudents(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: feeRecordKeys.lists() });
      queryClient.invalidateQueries({ queryKey: feeRecordKeys.all });
    },
  });
}

// Update fee record mutation
export function useUpdateFeeRecord() {
  const queryClient = useQueryClient();

  return useMutation<FeeRecord, Error, { id: number; data: Partial<FeeRecordFormData> }>({
    mutationFn: ({ id, data }) => feeRecordService.update(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: feeRecordKeys.lists() });
      queryClient.invalidateQueries({ queryKey: feeRecordKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: feeRecordKeys.student(data.student_id) });
    },
  });
}

// Mark as paid mutation
export function useMarkFeeRecordPaid() {
  const queryClient = useQueryClient();

  return useMutation<FeeRecord, Error, { id: number; data: MarkPaidFormData }>({
    mutationFn: ({ id, data }) => feeRecordService.markPaid(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: feeRecordKeys.lists() });
      queryClient.invalidateQueries({ queryKey: feeRecordKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: feeRecordKeys.student(data.student_id) });
      queryClient.invalidateQueries({ queryKey: feeRecordKeys.stats() });
    },
  });
}

// Record payment mutation
export function useRecordPayment() {
  const queryClient = useQueryClient();

  return useMutation<FeeRecord, Error, { id: number; data: MarkPaidFormData }>({
    mutationFn: ({ id, data }) => feeRecordService.recordPayment(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: feeRecordKeys.lists() });
      queryClient.invalidateQueries({ queryKey: feeRecordKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: feeRecordKeys.student(data.student_id) });
      queryClient.invalidateQueries({ queryKey: feeRecordKeys.stats() });
    },
  });
}

// Delete fee record mutation
export function useDeleteFeeRecord() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, number>({
    mutationFn: (id: number) => feeRecordService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: feeRecordKeys.lists() });
      queryClient.invalidateQueries({ queryKey: feeRecordKeys.all });
    },
  });
}
