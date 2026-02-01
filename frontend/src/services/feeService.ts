import api from './api';
import { FeeStructure, FeeStructureFormData, FeeStructureFilters } from '../types/fee';
import { PaginatedResponse } from '../types';

export const feeService = {
  /**
   * Get all fee structures with optional filters
   */
  getFeeStructures: async (filters?: FeeStructureFilters): Promise<PaginatedResponse<FeeStructure>> => {
    const params = new URLSearchParams();

    if (filters?.class_grade) {
      params.append('class_grade', filters.class_grade);
    }
    if (filters?.fee_type) {
      params.append('fee_type', filters.fee_type);
    }
    if (filters?.academic_term) {
      params.append('academic_term', filters.academic_term);
    }
    if (filters?.is_active !== undefined) {
      params.append('is_active', String(filters.is_active));
    }

    const response = await api.get<PaginatedResponse<FeeStructure>>('/fee-structures', {
      params,
    });
    return response.data;
  },

  /**
   * Get a single fee structure by ID
   */
  getFeeStructure: async (id: number): Promise<FeeStructure> => {
    const response = await api.get<FeeStructure>(`/fee-structures/${id}`);
    return response.data;
  },

  /**
   * Create a new fee structure
   */
  createFeeStructure: async (data: FeeStructureFormData): Promise<FeeStructure> => {
    const response = await api.post<FeeStructure>('/fee-structures', data);
    return response.data;
  },

  /**
   * Update an existing fee structure
   */
  updateFeeStructure: async (id: number, data: Partial<FeeStructureFormData>): Promise<FeeStructure> => {
    const response = await api.put<FeeStructure>(`/fee-structures/${id}`, data);
    return response.data;
  },

  /**
   * Delete a fee structure
   */
  deleteFeeStructure: async (id: number): Promise<void> => {
    await api.delete(`/fee-structures/${id}`);
  },

  /**
   * Get fee structures by class/grade
   */
  getFeesByClass: async (grade: string): Promise<FeeStructure[]> => {
    const response = await api.get<FeeStructure[]>(`/fee-structures/by-class/${grade}`);
    return response.data;
  },
};
