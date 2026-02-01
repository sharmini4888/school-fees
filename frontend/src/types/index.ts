// User types
export interface User {
  id: number;
  email: string;
  full_name: string | null;
  role: 'admin' | 'parent';
  is_active: boolean;
  created_at: string;
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page?: number;
  per_page?: number;
}

// Auth types
export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
  role: 'admin' | 'parent';
}

export interface UpdateProfileRequest {
  full_name?: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

// Student types - re-export from student.ts
export type {
  Student,
  StudentFormData,
  StudentUpdateData,
  LinkParentData,
  StudentListResponse,
  StudentFilters,
} from './student';

// Fee Record types - re-export from feeRecord.ts
export type {
  PaymentHistory,
  AssignFeeFormData,
  MarkPaidFormData,
  FeeRecordFilters,
  FeeRecordStats,
  PaymentStatus,
  PaymentMethod,
} from './feeRecord';

// Fee Structure types
export interface FeeStructure {
  id: number;
  fee_name: string;
  fee_type: 'tuition' | 'transport' | 'library' | 'sports' | 'misc';
  amount: number;
  academic_term: string;
  class_grade: string;
  description: string | null;
  is_active?: boolean;
  created_at?: string;
}

// Fee Record types
export interface FeeRecord {
  id: number;
  student_id: number;
  fee_structure_id: number;
  amount_due: number;
  amount_paid: number;
  payment_status: 'pending' | 'partial' | 'paid' | 'overdue';
  due_date: string;
  paid_date: string | null;
  created_at: string;
  updated_at: string | null;
  student?: {
    id: number;
    student_name: string;
    roll_number: string;
    class_grade: string;
    section: string | null;
  };
  fee_structure?: {
    id: number;
    fee_name: string;
    fee_type: string;
    amount: number;
    academic_term: string;
    description: string | null;
  };
}

// Payment types
export interface Payment {
  id: number;
  fee_record_id: number;
  amount: number;
  payment_date: string;
  payment_method: 'cash' | 'bank_transfer' | 'cheque' | 'online';
  receipt_number: string;
  notes: string | null;
  received_by: number;
  created_at: string;
  fee_record?: FeeRecord;
}

// Form types
export interface FeeStructureFormData {
  fee_name: string;
  fee_type: 'tuition' | 'transport' | 'library' | 'sports' | 'misc';
  amount: number;
  academic_term: string;
  class_grade: string;
  description?: string;
}

export interface PaymentFormData {
  fee_record_id: number;
  amount: number;
  payment_date: string;
  payment_method: 'cash' | 'bank_transfer' | 'cheque' | 'online';
  notes?: string;
}

// Admin Dashboard types
export interface AdminStats {
  total_students: number;
  total_parents: number;
  total_fee_structures: number;
  total_revenue: number;
  pending_amount: number;
  overdue_amount: number;
  payment_count_today: number;
  revenue_today: number;
}

export interface RevenueDataPoint {
  date: string;
  revenue: number;
  payment_count: number;
}

export interface RecentPaymentItem {
  id: number;
  receipt_number: string;
  amount: number;
  payment_date: string;
  payment_method: string;
  student_name: string;
  class_grade: string;
}

export interface OverdueFeeItem {
  id: number;
  student_name: string;
  roll_number: string;
  class_grade: string;
  fee_name: string;
  amount_due: number;
  amount_paid: number;
  due_date: string;
  days_overdue: number;
}
