// Fee Record specific types and interfaces

export enum PaymentStatus {
  PENDING = 'pending',
  PARTIAL = 'partial',
  PAID = 'paid',
  OVERDUE = 'overdue',
}

export enum PaymentMethod {
  CASH = 'cash',
  BANK_TRANSFER = 'bank_transfer',
  CHEQUE = 'cheque',
  ONLINE = 'online',
}

export interface FeeRecord {
  id: number;
  student_id: number;
  fee_structure_id: number;
  amount_due: number;
  amount_paid: number;
  payment_status: PaymentStatus;
  due_date: string;
  paid_date: string | null;
  payment_method: PaymentMethod | null;
  transaction_reference: string | null;
  remarks: string | null;
  created_at: string;
  updated_at: string | null;
  // Populated relationships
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
    class_grade: string;
    description: string | null;
  };
  payment_history?: PaymentHistory[];
}

export interface PaymentHistory {
  id: number;
  fee_record_id: number;
  amount_paid: number;
  payment_date: string;
  payment_method: PaymentMethod;
  transaction_reference: string | null;
  received_by: number;
  receipt_number: string;
  remarks: string | null;
  created_at: string;
  receiver?: {
    id: number;
    full_name: string | null;
    email: string;
  };
}

export interface FeeRecordFormData {
  student_id: number;
  fee_structure_id: number;
  amount_due?: number;
  due_date?: string;
  remarks?: string;
}

export interface AssignFeeFormData {
  student_ids: number[];
  fee_structure_id: number;
  amount_due?: number;
  due_date?: string;
  remarks?: string;
}

export interface MarkPaidFormData {
  amount_paid: number;
  payment_date: string;
  payment_method: PaymentMethod;
  transaction_reference?: string;
  remarks?: string;
}

export interface FeeRecordFilters {
  student_id?: number;
  payment_status?: PaymentStatus;
  due_date_from?: string;
  due_date_to?: string;
  fee_type?: string;
  class_grade?: string;
  academic_term?: string;
}

export interface FeeRecordStats {
  total_due: number;
  total_paid: number;
  total_pending: number;
  total_overdue: number;
  pending_count: number;
  paid_count: number;
  overdue_count: number;
  partial_count: number;
}
