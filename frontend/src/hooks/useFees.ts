import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { feeService } from '../services/feeService';
import { FeeStructureFormData, FeeStructureFilters } from '../types/fee';

/**
 * Hook to fetch all fee structures with optional filters
 */
export function useFeeStructures(filters?: FeeStructureFilters) {
  return useQuery({
    queryKey: ['fee-structures', filters],
    queryFn: () => feeService.getFeeStructures(filters),
  });
}

/**
 * Hook to fetch a single fee structure by ID
 */
export function useFeeStructure(id: number) {
  return useQuery({
    queryKey: ['fee-structure', id],
    queryFn: () => feeService.getFeeStructure(id),
    enabled: !!id,
  });
}

/**
 * Hook to create a new fee structure
 */
export function useCreateFeeStructure() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: FeeStructureFormData) => feeService.createFeeStructure(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fee-structures'] });
    },
  });
}

/**
 * Hook to update an existing fee structure
 */
export function useUpdateFeeStructure() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<FeeStructureFormData> }) =>
      feeService.updateFeeStructure(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['fee-structures'] });
      queryClient.invalidateQueries({ queryKey: ['fee-structure', variables.id] });
    },
  });
}

/**
 * Hook to delete a fee structure
 */
export function useDeleteFeeStructure() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => feeService.deleteFeeStructure(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fee-structures'] });
    },
  });
}

/**
 * Hook to fetch fee structures by class
 */
export function useFeesByClass(grade: string) {
  return useQuery({
    queryKey: ['fee-structures-by-class', grade],
    queryFn: () => feeService.getFeesByClass(grade),
    enabled: !!grade,
  });
}
