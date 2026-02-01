export interface Student {
  id: number;
  student_name: string;
  roll_number: string;
  class_grade: string;
  section: string | null;
  date_of_birth: string;
  parent_id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string | null;
  parent?: {
    id: number;
    email: string;
    full_name: string | null;
  };
}

export interface StudentFormData {
  student_name: string;
  roll_number: string;
  class_grade: string;
  section?: string | null;
  date_of_birth: string;
  parent_id?: number;
}

export interface StudentUpdateData {
  student_name?: string;
  class_grade?: string;
  section?: string | null;
  is_active?: boolean;
}

export interface LinkParentData {
  parent_id: number;
}

export interface StudentListResponse {
  items: Student[];
  total: number;
}

export interface StudentFilters {
  skip?: number;
  limit?: number;
  class_grade?: string;
  is_active?: boolean;
}
