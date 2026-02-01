// Fee-specific types and enums

export enum FeeType {
  TUITION = 'tuition',
  TRANSPORT = 'transport',
  LIBRARY = 'library',
  SPORTS = 'sports',
  MISC = 'misc',
}

export interface FeeStructure {
  id: number;
  fee_name: string;
  fee_type: FeeType;
  amount: number;
  academic_term: string;
  class_grade: string;
  due_date: string;
  description: string | null;
  created_by: number;
  created_at: string;
  updated_at: string | null;
}

export interface FeeStructureFormData {
  fee_name: string;
  fee_type: FeeType;
  amount: number;
  academic_term: string;
  class_grade: string;
  due_date: string;
  description?: string;
}

export interface FeeStructureFilters {
  class_grade?: string;
  fee_type?: FeeType;
  academic_term?: string;
  is_active?: boolean;
}

// Fee Record types
export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  OVERDUE = 'overdue',
  PARTIAL = 'partial',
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
  student?: {
    id: number;
    student_name: string;
    roll_number: string;
    class_grade: string;
  };
  fee_structure?: FeeStructure;
}

export interface FeeRecordFormData {
  student_id: number;
  fee_structure_id: number;
  amount_due: number;
  due_date: string;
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
  fee_record?: FeeRecord;
  receiver?: {
    id: number;
    full_name: string;
    email: string;
  };
}

export interface RecordPaymentFormData {
  fee_record_id: number;
  amount_paid: number;
  payment_date: string;
  payment_method: PaymentMethod;
  transaction_reference?: string;
  remarks?: string;
}
