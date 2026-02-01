import api from './api';
import {
  Student,
  StudentFormData,
  StudentUpdateData,
  LinkParentData,
  StudentListResponse,
  StudentFilters,
} from '../types/student';

export const studentService = {
  // Get all students (filtered by role - admin: all, parent: their children)
  getStudents: async (filters?: StudentFilters): Promise<StudentListResponse> => {
    const params = new URLSearchParams();

    if (filters?.skip !== undefined) params.append('skip', filters.skip.toString());
    if (filters?.limit !== undefined) params.append('limit', filters.limit.toString());
    if (filters?.class_grade) params.append('class_grade', filters.class_grade);
    if (filters?.is_active !== undefined) params.append('is_active', filters.is_active.toString());

    const response = await api.get<StudentListResponse>(`/students?${params.toString()}`);
    return response.data;
  },

  // Get a single student by ID
  getStudent: async (id: number): Promise<Student> => {
    const response = await api.get<Student>(`/students/${id}`);
    return response.data;
  },

  // Create a new student (admin only)
  createStudent: async (data: StudentFormData): Promise<Student> => {
    const response = await api.post<Student>('/students', data);
    return response.data;
  },

  // Update a student (admin only)
  updateStudent: async (id: number, data: StudentUpdateData): Promise<Student> => {
    const response = await api.put<Student>(`/students/${id}`, data);
    return response.data;
  },

  // Soft delete a student (admin only)
  deleteStudent: async (id: number): Promise<void> => {
    await api.delete(`/students/${id}`);
  },

  // Link student to a different parent (admin only)
  linkParent: async (id: number, data: LinkParentData): Promise<Student> => {
    const response = await api.post<Student>(`/students/${id}/link-parent`, data);
    return response.data;
  },
};
