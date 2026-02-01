import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { studentService } from '../services/studentService';
import {
  StudentFormData,
  StudentUpdateData,
  LinkParentData,
  StudentFilters,
} from '../types/student';

const STUDENTS_QUERY_KEY = 'students';

// Fetch all students
export function useStudents(filters?: StudentFilters) {
  return useQuery({
    queryKey: [STUDENTS_QUERY_KEY, filters],
    queryFn: () => studentService.getStudents(filters),
  });
}

// Fetch a single student
export function useStudent(id: number) {
  return useQuery({
    queryKey: [STUDENTS_QUERY_KEY, id],
    queryFn: () => studentService.getStudent(id),
    enabled: !!id,
  });
}

// Create a new student
export function useCreateStudent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: StudentFormData) => studentService.createStudent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [STUDENTS_QUERY_KEY] });
    },
  });
}

// Update a student
export function useUpdateStudent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: StudentUpdateData }) =>
      studentService.updateStudent(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [STUDENTS_QUERY_KEY] });
    },
  });
}

// Delete a student
export function useDeleteStudent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => studentService.deleteStudent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [STUDENTS_QUERY_KEY] });
    },
  });
}

// Link student to a parent
export function useLinkParent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: LinkParentData }) =>
      studentService.linkParent(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [STUDENTS_QUERY_KEY] });
    },
  });
}
