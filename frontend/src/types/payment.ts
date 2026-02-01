// Payment-specific types and enums

export enum PaymentMethod {
  CASH = 'cash',
  BANK_TRANSFER = 'bank_transfer',
  CHEQUE = 'cheque',
  ONLINE = 'online',
}

export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  OVERDUE = 'overdue',
  PARTIAL = 'partial',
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
  fee_record?: {
    id: number;
    student_id: number;
    fee_structure_id: number;
    amount_due: number;
    amount_paid: number;
    payment_status: PaymentStatus;
    due_date: string;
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
    };
  };
  receiver?: {
    id: number;
    full_name: string;
    email: string;
  };
}

export interface Payment {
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
}

export interface PaymentFormData {
  fee_record_id: number;
  amount_paid: number;
  payment_date: string;
  payment_method: PaymentMethod;
  transaction_reference?: string;
  remarks?: string;
}

export interface PaymentFilters {
  student_id?: number;
  fee_record_id?: number;
  payment_method?: PaymentMethod;
  date_from?: string;
  date_to?: string;
  receipt_number?: string;
}

export interface PaymentListResponse {
  payments: PaymentHistory[];
  total: number;
  page: number;
  per_page: number;
}
