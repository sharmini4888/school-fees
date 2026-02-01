# School Fees Determination System - Product Definition

## Product Overview

**Product Name:** School Fees Determination
**Description:** A comprehensive fee viewing and management system where parents can view their children's school fees after logging in, and school admins can manage fee structures, assignments, and payment tracking.
**Target Users:** School administrators and parents
**MVP Goal:** Enable admins to manage fee structures and assignments, and allow parents to view their children's fees and payment history.

---

## Tech Stack

- **Backend:** FastAPI + Python 3.11+
- **Frontend:** React + Vite + TypeScript
- **Database:** PostgreSQL + SQLAlchemy
- **Auth:** JWT with Email/Password
- **UI Framework:** Tailwind CSS + shadcn/ui
- **Deployment:** Docker + Docker Compose
- **Testing:** Pytest (backend), Vitest (frontend)

---

## Database Models

### 1. User Model (`models/user.py`)

```python
class User(Base):
    __tablename__ = "users"

    id: int (PK, auto-increment)
    email: str (unique, indexed, max_length=255, not null)
    hashed_password: str (not null)
    full_name: str (max_length=255, not null)
    role: enum('admin', 'parent') (not null, default='parent')
    is_active: bool (default=True)
    is_verified: bool (default=False)
    created_at: datetime (default=now)
    updated_at: datetime (onupdate=now)

    # Relationships
    students: List[Student] (one-to-many, back_populates="parent")
    created_fee_structures: List[FeeStructure] (one-to-many, back_populates="creator")
    received_payments: List[PaymentHistory] (one-to-many, back_populates="receiver")
```

**Indexes:**
- email (unique)
- role + is_active (composite)

**Validations:**
- Email format validation
- Password minimum 8 characters
- Full name required

---

### 2. Student Model (`models/student.py`)

```python
class Student(Base):
    __tablename__ = "students"

    id: int (PK, auto-increment)
    student_name: str (max_length=255, not null)
    roll_number: str (unique, indexed, max_length=50, not null)
    class_grade: str (max_length=20, not null)
    section: str (max_length=10, nullable)
    date_of_birth: date (not null)
    parent_id: int (FK → users.id, not null, indexed)
    is_active: bool (default=True)
    created_at: datetime (default=now)
    updated_at: datetime (onupdate=now)

    # Relationships
    parent: User (many-to-one, back_populates="students")
    fee_records: List[FeeRecord] (one-to-many, back_populates="student", cascade="all, delete-orphan")
```

**Indexes:**
- roll_number (unique)
- parent_id (foreign key)
- class_grade + section (composite)

**Validations:**
- Roll number format: alphanumeric
- Class grade from predefined list
- Date of birth must be in the past
- Must have a parent assigned

---

### 3. FeeStructure Model (`models/fee_structure.py`)

```python
class FeeStructure(Base):
    __tablename__ = "fee_structures"

    id: int (PK, auto-increment)
    fee_name: str (max_length=255, not null)
    fee_type: enum('tuition', 'transport', 'library', 'sports', 'misc') (not null)
    class_grade: str (max_length=20, not null, indexed)
    amount: decimal(10, 2) (not null, check > 0)
    academic_term: str (max_length=50, not null)
    due_date: date (not null)
    description: text (nullable)
    created_by: int (FK → users.id, not null)
    created_at: datetime (default=now)
    updated_at: datetime (onupdate=now)

    # Relationships
    creator: User (many-to-one, back_populates="created_fee_structures")
    fee_records: List[FeeRecord] (one-to-many, back_populates="fee_structure")
```

**Indexes:**
- class_grade + academic_term (composite)
- fee_type
- created_by (foreign key)

**Validations:**
- Amount must be positive
- Due date must be in the future (at creation)
- Fee name required

---

### 4. FeeRecord Model (`models/fee_record.py`)

```python
class FeeRecord(Base):
    __tablename__ = "fee_records"

    id: int (PK, auto-increment)
    student_id: int (FK → students.id, not null, indexed)
    fee_structure_id: int (FK → fee_structures.id, not null, indexed)
    amount_due: decimal(10, 2) (not null, check > 0)
    amount_paid: decimal(10, 2) (default=0, check >= 0)
    payment_status: enum('pending', 'paid', 'overdue', 'partial') (not null, default='pending')
    due_date: date (not null, indexed)
    paid_date: date (nullable)
    payment_method: enum('cash', 'bank_transfer', 'cheque', 'online', null) (nullable)
    transaction_reference: str (max_length=100, nullable)
    remarks: text (nullable)
    created_at: datetime (default=now)
    updated_at: datetime (onupdate=now)

    # Relationships
    student: Student (many-to-one, back_populates="fee_records")
    fee_structure: FeeStructure (many-to-one, back_populates="fee_records")
    payment_history: List[PaymentHistory] (one-to-many, back_populates="fee_record", cascade="all, delete-orphan")
```

**Indexes:**
- student_id + payment_status (composite)
- due_date + payment_status (composite)
- fee_structure_id

**Validations:**
- amount_paid <= amount_due
- paid_date required when status = 'paid'
- Unique constraint: (student_id, fee_structure_id)

**Business Logic:**
- Auto-update status to 'overdue' when due_date < today and status = 'pending'
- Auto-update status to 'partial' when 0 < amount_paid < amount_due
- Auto-update status to 'paid' when amount_paid = amount_due

---

### 5. PaymentHistory Model (`models/payment.py`)

```python
class PaymentHistory(Base):
    __tablename__ = "payment_history"

    id: int (PK, auto-increment)
    fee_record_id: int (FK → fee_records.id, not null, indexed)
    amount_paid: decimal(10, 2) (not null, check > 0)
    payment_date: date (not null, default=today)
    payment_method: enum('cash', 'bank_transfer', 'cheque', 'online') (not null)
    transaction_reference: str (max_length=100, nullable)
    received_by: int (FK → users.id, not null)
    receipt_number: str (unique, max_length=50, not null)
    remarks: text (nullable)
    created_at: datetime (default=now)

    # Relationships
    fee_record: FeeRecord (many-to-one, back_populates="payment_history")
    receiver: User (many-to-one, back_populates="received_payments")
```

**Indexes:**
- receipt_number (unique)
- fee_record_id
- payment_date
- received_by

**Validations:**
- Amount must be positive
- Receipt number auto-generated (format: RCP-YYYYMMDD-XXXXX)
- Payment date cannot be in the future

---

## API Endpoints

### Authentication Module (`routers/auth.py`)

**Base Path:** `/api/v1/auth`

#### POST `/register`
- **Description:** Register new user (admin or parent)
- **Auth:** Public
- **Request Body:**
  ```json
  {
    "email": "string",
    "password": "string",
    "full_name": "string",
    "role": "admin" | "parent"
  }
  ```
- **Response:** `201 Created`
  ```json
  {
    "id": 1,
    "email": "user@example.com",
    "full_name": "John Doe",
    "role": "parent",
    "is_active": true,
    "created_at": "2024-01-15T10:00:00Z"
  }
  ```
- **Errors:** 400 (email exists), 422 (validation error)

#### POST `/login`
- **Description:** Login with email and password
- **Auth:** Public
- **Request Body:**
  ```json
  {
    "email": "string",
    "password": "string"
  }
  ```
- **Response:** `200 OK`
  ```json
  {
    "access_token": "eyJ...",
    "refresh_token": "eyJ...",
    "token_type": "bearer",
    "user": {
      "id": 1,
      "email": "user@example.com",
      "full_name": "John Doe",
      "role": "parent"
    }
  }
  ```
- **Errors:** 401 (invalid credentials), 403 (account inactive)

#### POST `/refresh`
- **Description:** Refresh access token
- **Auth:** Refresh token required
- **Request Body:**
  ```json
  {
    "refresh_token": "string"
  }
  ```
- **Response:** `200 OK`
  ```json
  {
    "access_token": "eyJ...",
    "token_type": "bearer"
  }
  ```

#### POST `/logout`
- **Description:** Logout (invalidate token)
- **Auth:** Bearer token required
- **Response:** `200 OK`

#### GET `/me`
- **Description:** Get current user profile
- **Auth:** Bearer token required
- **Response:** `200 OK`
  ```json
  {
    "id": 1,
    "email": "user@example.com",
    "full_name": "John Doe",
    "role": "parent",
    "is_active": true,
    "created_at": "2024-01-15T10:00:00Z"
  }
  ```

#### PUT `/me`
- **Description:** Update current user profile
- **Auth:** Bearer token required
- **Request Body:**
  ```json
  {
    "full_name": "string"
  }
  ```
- **Response:** `200 OK` (updated user object)

---

### Students Module (`routers/students.py`)

**Base Path:** `/api/v1/students`

#### GET `/`
- **Description:** List students (admin: all, parent: only their children)
- **Auth:** Bearer token required
- **Query Params:** `?skip=0&limit=100&class_grade=&is_active=true`
- **Response:** `200 OK`
  ```json
  {
    "total": 50,
    "items": [
      {
        "id": 1,
        "student_name": "Alice Smith",
        "roll_number": "2024-001",
        "class_grade": "Grade 5",
        "section": "A",
        "date_of_birth": "2014-05-10",
        "parent_id": 2,
        "is_active": true,
        "created_at": "2024-01-15T10:00:00Z"
      }
    ]
  }
  ```

#### POST `/`
- **Description:** Create new student
- **Auth:** Admin only
- **Request Body:**
  ```json
  {
    "student_name": "string",
    "roll_number": "string",
    "class_grade": "string",
    "section": "string",
    "date_of_birth": "YYYY-MM-DD",
    "parent_id": 2
  }
  ```
- **Response:** `201 Created`
- **Errors:** 400 (roll number exists), 403 (not admin), 404 (parent not found)

#### GET `/{id}`
- **Description:** Get student details
- **Auth:** Bearer token required (admin or student's parent)
- **Response:** `200 OK` (student object)
- **Errors:** 403 (not authorized), 404 (not found)

#### PUT `/{id}`
- **Description:** Update student
- **Auth:** Admin only
- **Request Body:** (partial update allowed)
  ```json
  {
    "student_name": "string",
    "class_grade": "string",
    "section": "string",
    "is_active": true
  }
  ```
- **Response:** `200 OK`

#### DELETE `/{id}`
- **Description:** Soft delete student (set is_active = false)
- **Auth:** Admin only
- **Response:** `204 No Content`

#### POST `/{id}/link-parent`
- **Description:** Link student to a different parent
- **Auth:** Admin only
- **Request Body:**
  ```json
  {
    "parent_id": 5
  }
  ```
- **Response:** `200 OK`

---

### Fee Structures Module (`routers/fee_structures.py`)

**Base Path:** `/api/v1/fee-structures`

#### GET `/`
- **Description:** List all fee structures
- **Auth:** Bearer token required
- **Query Params:** `?skip=0&limit=100&class_grade=&fee_type=&academic_term=`
- **Response:** `200 OK`
  ```json
  {
    "total": 20,
    "items": [
      {
        "id": 1,
        "fee_name": "Tuition Fee Q1 2024",
        "fee_type": "tuition",
        "class_grade": "Grade 5",
        "amount": 5000.00,
        "academic_term": "Q1 2024",
        "due_date": "2024-04-15",
        "description": "First quarter tuition",
        "created_by": 1,
        "created_at": "2024-01-10T10:00:00Z"
      }
    ]
  }
  ```

#### POST `/`
- **Description:** Create fee structure
- **Auth:** Admin only
- **Request Body:**
  ```json
  {
    "fee_name": "string",
    "fee_type": "tuition" | "transport" | "library" | "sports" | "misc",
    "class_grade": "string",
    "amount": 5000.00,
    "academic_term": "string",
    "due_date": "YYYY-MM-DD",
    "description": "string"
  }
  ```
- **Response:** `201 Created`

#### GET `/{id}`
- **Description:** Get fee structure details
- **Auth:** Bearer token required
- **Response:** `200 OK`

#### PUT `/{id}`
- **Description:** Update fee structure
- **Auth:** Admin only
- **Request Body:** (partial update)
- **Response:** `200 OK`

#### DELETE `/{id}`
- **Description:** Delete fee structure (only if no fee records exist)
- **Auth:** Admin only
- **Response:** `204 No Content`
- **Errors:** 400 (has associated fee records)

#### GET `/by-class/{grade}`
- **Description:** Get all fee structures for a specific class
- **Auth:** Bearer token required
- **Response:** `200 OK` (array of fee structures)

---

### Fee Records Module (`routers/fee_records.py`)

**Base Path:** `/api/v1/fee-records`

#### GET `/`
- **Description:** List fee records (admin: all, parent: their children's)
- **Auth:** Bearer token required
- **Query Params:** `?skip=0&limit=100&student_id=&payment_status=&class_grade=`
- **Response:** `200 OK`
  ```json
  {
    "total": 100,
    "items": [
      {
        "id": 1,
        "student_id": 1,
        "student_name": "Alice Smith",
        "fee_structure_id": 1,
        "fee_name": "Tuition Fee Q1 2024",
        "amount_due": 5000.00,
        "amount_paid": 2000.00,
        "payment_status": "partial",
        "due_date": "2024-04-15",
        "paid_date": null,
        "created_at": "2024-01-15T10:00:00Z"
      }
    ]
  }
  ```

#### POST `/`
- **Description:** Create fee record (assign fee to student)
- **Auth:** Admin only
- **Request Body:**
  ```json
  {
    "student_id": 1,
    "fee_structure_id": 1,
    "amount_due": 5000.00,
    "due_date": "2024-04-15",
    "remarks": "string"
  }
  ```
- **Response:** `201 Created`
- **Errors:** 400 (duplicate assignment), 404 (student/fee structure not found)

#### GET `/{id}`
- **Description:** Get fee record details with payment history
- **Auth:** Bearer token required (admin or student's parent)
- **Response:** `200 OK`
  ```json
  {
    "id": 1,
    "student": {...},
    "fee_structure": {...},
    "amount_due": 5000.00,
    "amount_paid": 2000.00,
    "payment_status": "partial",
    "payment_history": [...]
  }
  ```

#### PUT `/{id}`
- **Description:** Update fee record
- **Auth:** Admin only
- **Request Body:**
  ```json
  {
    "amount_due": 5500.00,
    "due_date": "2024-04-20",
    "remarks": "string"
  }
  ```
- **Response:** `200 OK`

#### PUT `/{id}/mark-paid`
- **Description:** Mark fee record as paid (creates payment history entry)
- **Auth:** Admin only
- **Request Body:**
  ```json
  {
    "amount_paid": 3000.00,
    "payment_method": "cash" | "bank_transfer" | "cheque" | "online",
    "transaction_reference": "string",
    "payment_date": "YYYY-MM-DD",
    "remarks": "string"
  }
  ```
- **Response:** `200 OK` (updated fee record with new payment)

#### GET `/student/{student_id}`
- **Description:** Get all fee records for a student
- **Auth:** Bearer token required (admin or student's parent)
- **Response:** `200 OK` (array of fee records)

#### GET `/overdue`
- **Description:** Get all overdue fee records
- **Auth:** Admin only
- **Response:** `200 OK`

---

### Payment History Module (`routers/payments.py`)

**Base Path:** `/api/v1/payments`

#### GET `/`
- **Description:** List payment history
- **Auth:** Bearer token required (admin: all, parent: their children's)
- **Query Params:** `?skip=0&limit=100&student_id=&payment_method=&from_date=&to_date=`
- **Response:** `200 OK`
  ```json
  {
    "total": 50,
    "items": [
      {
        "id": 1,
        "fee_record_id": 1,
        "amount_paid": 2000.00,
        "payment_date": "2024-01-20",
        "payment_method": "bank_transfer",
        "transaction_reference": "TXN123456",
        "receipt_number": "RCP-20240120-00001",
        "received_by": 1,
        "created_at": "2024-01-20T14:30:00Z"
      }
    ]
  }
  ```

#### POST `/`
- **Description:** Record a payment (alternative to mark-paid endpoint)
- **Auth:** Admin only
- **Request Body:**
  ```json
  {
    "fee_record_id": 1,
    "amount_paid": 2000.00,
    "payment_method": "cash",
    "transaction_reference": "string",
    "payment_date": "YYYY-MM-DD",
    "remarks": "string"
  }
  ```
- **Response:** `201 Created`

#### GET `/{id}`
- **Description:** Get payment details
- **Auth:** Bearer token required
- **Response:** `200 OK`

#### GET `/fee-record/{fee_record_id}`
- **Description:** Get all payments for a specific fee record
- **Auth:** Bearer token required
- **Response:** `200 OK` (array of payments)

#### GET `/{id}/receipt`
- **Description:** Generate and download PDF receipt
- **Auth:** Bearer token required
- **Response:** `200 OK` (PDF file)
- **Headers:** `Content-Type: application/pdf`

---

### Admin Dashboard Module (`routers/admin.py`)

**Base Path:** `/api/v1/admin`

#### GET `/stats`
- **Description:** Get platform statistics
- **Auth:** Admin only
- **Response:** `200 OK`
  ```json
  {
    "total_students": 150,
    "active_students": 145,
    "total_parents": 120,
    "total_fee_structures": 20,
    "total_fees_due": 750000.00,
    "total_fees_collected": 500000.00,
    "total_fees_pending": 250000.00,
    "overdue_count": 25,
    "overdue_amount": 50000.00,
    "recent_payments": [...]
  }
  ```

#### GET `/reports/fee-collection`
- **Description:** Fee collection report
- **Auth:** Admin only
- **Query Params:** `?from_date=&to_date=&class_grade=&fee_type=`
- **Response:** `200 OK`
  ```json
  {
    "period": "2024-01-01 to 2024-01-31",
    "total_collected": 100000.00,
    "payment_method_breakdown": {
      "cash": 30000.00,
      "bank_transfer": 50000.00,
      "cheque": 10000.00,
      "online": 10000.00
    },
    "class_wise_breakdown": [...],
    "fee_type_breakdown": [...]
  }
  ```

#### GET `/reports/pending-fees`
- **Description:** Pending fees report
- **Auth:** Admin only
- **Query Params:** `?class_grade=&status=pending|overdue`
- **Response:** `200 OK`
  ```json
  {
    "total_pending": 250000.00,
    "overdue_amount": 50000.00,
    "students_with_pending": 80,
    "students_with_overdue": 25,
    "details_by_class": [...],
    "top_defaulters": [...]
  }
  ```

#### GET `/users`
- **Description:** List all users
- **Auth:** Admin only
- **Query Params:** `?skip=0&limit=100&role=&is_active=`
- **Response:** `200 OK`

#### PUT `/users/{id}`
- **Description:** Update user status (activate/deactivate)
- **Auth:** Admin only
- **Request Body:**
  ```json
  {
    "is_active": false
  }
  ```
- **Response:** `200 OK`

---

## Frontend Pages

### Public Pages

#### 1. Login Page (`/login`)
- **Route:** `/login`
- **Components:**
  - Login form (email, password)
  - "Forgot password" link
  - "Register" link
  - Error message display
- **Actions:**
  - Submit credentials
  - Redirect to dashboard based on role
- **Validations:**
  - Email format
  - Required fields

#### 2. Register Page (`/register`)
- **Route:** `/register`
- **Components:**
  - Registration form (email, password, full name, role selector)
  - Role selection (Admin/Parent radio buttons)
  - "Already have account" link
- **Actions:**
  - Submit registration
  - Redirect to login on success
- **Validations:**
  - Email format and uniqueness
  - Password strength (min 8 chars)
  - Required fields

#### 3. Forgot Password Page (`/forgot-password`)
- **Route:** `/forgot-password`
- **Components:**
  - Email input form
  - Success message
- **Actions:**
  - Send password reset email
- **Note:** MVP can show "Coming soon" placeholder

---

### Parent Pages (Protected)

#### 4. Parent Dashboard (`/dashboard`)
- **Route:** `/dashboard`
- **Auth:** Parent role required
- **Components:**
  - Welcome header with parent name
  - Summary cards:
    - Total children linked
    - Total fees due
    - Total fees paid
    - Overdue fees
  - Quick view: List of children with fee summary
  - Recent payments table
- **Data Sources:**
  - GET `/api/v1/students/` (parent's children)
  - GET `/api/v1/fee-records/` (summary)
  - GET `/api/v1/payments/` (recent)

#### 5. Children List (`/children`)
- **Route:** `/children`
- **Auth:** Parent role required
- **Components:**
  - StudentCard for each child showing:
    - Name, roll number, class, section
    - Photo placeholder
    - Fee summary (total due, paid, pending)
    - "View Fees" button
  - Empty state if no children linked
- **Actions:**
  - Click card/button to navigate to fee details

#### 6. Fee Details (`/fees/:student_id`)
- **Route:** `/fees/:student_id`
- **Auth:** Parent role required (must be student's parent)
- **Components:**
  - Student info header (name, class, roll number)
  - Fee records table:
    - Fee name, type, amount due, paid, status, due date
    - Status badge (pending/paid/overdue/partial)
    - Color coding for status
  - Filters: Status, academic term
  - Total summary at bottom
- **Data Sources:**
  - GET `/api/v1/students/{id}`
  - GET `/api/v1/fee-records/student/{student_id}`

#### 7. Payment History (`/payments/:student_id`)
- **Route:** `/payments/:student_id`
- **Auth:** Parent role required
- **Components:**
  - Student info header
  - Payment history table:
    - Payment date, fee name, amount, method, receipt number
    - "Download Receipt" button per payment
  - Total paid summary
  - Date range filter
- **Data Sources:**
  - GET `/api/v1/payments/?student_id={id}`
  - GET `/api/v1/payments/{id}/receipt` (download)

#### 8. Parent Profile (`/profile`)
- **Route:** `/profile`
- **Auth:** Parent role required
- **Components:**
  - Profile form (full name, email - read only)
  - Update button
  - Change password section (MVP: coming soon)
- **Actions:**
  - PUT `/api/v1/auth/me`

---

### Admin Pages (Protected, Admin-only)

#### 9. Admin Dashboard (`/admin/dashboard`)
- **Route:** `/admin/dashboard`
- **Auth:** Admin role required
- **Components:**
  - StatsCards showing:
    - Total students
    - Total fees due
    - Total fees collected
    - Overdue fees count
  - Charts (MVP: simple tables):
    - Fee collection by month
    - Payment method breakdown
  - Recent activity:
    - Recent payments
    - New registrations
  - Quick actions:
    - Add student
    - Create fee structure
    - Record payment
- **Data Sources:**
  - GET `/api/v1/admin/stats`

#### 10. Students Management (`/admin/students`)
- **Route:** `/admin/students`
- **Auth:** Admin role required
- **Components:**
  - StudentList table with columns:
    - Roll number, name, class, section, parent name, status
    - Actions: Edit, Delete, View Fees
  - Search and filters (class, section, parent, status)
  - "Add Student" button
  - Pagination
  - StudentForm modal/page:
    - All student fields
    - Parent selection dropdown
- **Actions:**
  - GET `/api/v1/students/`
  - POST `/api/v1/students/`
  - PUT `/api/v1/students/{id}`
  - DELETE `/api/v1/students/{id}`

#### 11. Fee Structures Management (`/admin/fee-structures`)
- **Route:** `/admin/fee-structures`
- **Auth:** Admin role required
- **Components:**
  - FeeStructureList table:
    - Fee name, type, class, amount, term, due date
    - Actions: Edit, Delete, Assign to Students
  - Filters: Class, fee type, academic term
  - "Create Fee Structure" button
  - FeeStructureForm modal:
    - All fee structure fields
    - Class selector, fee type dropdown
- **Actions:**
  - GET `/api/v1/fee-structures/`
  - POST `/api/v1/fee-structures/`
  - PUT `/api/v1/fee-structures/{id}`
  - DELETE `/api/v1/fee-structures/{id}`

#### 12. Fee Records Management (`/admin/fee-records`)
- **Route:** `/admin/fee-records`
- **Auth:** Admin role required
- **Components:**
  - FeeRecordList table:
    - Student name, roll number, fee name, due, paid, status, due date
    - Status badges with colors
    - Actions: Mark Paid, Edit, View Details
  - Filters: Class, status, due date range, student
  - Bulk actions: Assign fee to multiple students
  - "Assign Fee" button
  - MarkPaidModal:
    - Amount paid input
    - Payment method selector
    - Transaction reference
    - Payment date
- **Actions:**
  - GET `/api/v1/fee-records/`
  - POST `/api/v1/fee-records/`
  - PUT `/api/v1/fee-records/{id}/mark-paid`

#### 13. Payments Management (`/admin/payments`)
- **Route:** `/admin/payments`
- **Auth:** Admin role required
- **Components:**
  - Payment history table (all payments):
    - Date, student, fee, amount, method, receipt, received by
    - "Download Receipt" action
  - Filters: Date range, payment method, student, class
  - Search by receipt number
  - "Record Payment" button
  - RecordPaymentForm modal:
    - Student selector
    - Fee record selector (filtered by student)
    - Amount, method, transaction ref, date
- **Actions:**
  - GET `/api/v1/payments/`
  - POST `/api/v1/payments/`
  - GET `/api/v1/payments/{id}/receipt`

#### 14. Reports Page (`/admin/reports`)
- **Route:** `/admin/reports`
- **Auth:** Admin role required
- **Components:**
  - Report selector tabs:
    - Fee Collection Report
    - Pending Fees Report
  - Date range picker
  - Class and fee type filters
  - "Generate Report" button
  - ReportsTable showing:
    - Fee collection: breakdown by class, fee type, payment method
    - Pending fees: students with pending/overdue, amounts
  - Export button (MVP: coming soon)
- **Data Sources:**
  - GET `/api/v1/admin/reports/fee-collection`
  - GET `/api/v1/admin/reports/pending-fees`

#### 15. Users Management (`/admin/users`)
- **Route:** `/admin/users`
- **Auth:** Admin role required
- **Components:**
  - Users table:
    - Email, full name, role, status, created date
    - Actions: Activate/Deactivate
  - Filters: Role, status
  - Search by email/name
- **Actions:**
  - GET `/api/v1/admin/users`
  - PUT `/api/v1/admin/users/{id}`

#### 16. Admin Settings (`/admin/settings`)
- **Route:** `/admin/settings`
- **Auth:** Admin role required
- **Components:**
  - Profile settings (same as parent profile)
  - System settings (MVP: placeholder for future):
    - Academic term configuration
    - Email notification settings
    - School information

---

## MVP Scope

### Must Have (MVP)
- [x] User registration and login (admin + parents)
- [x] JWT authentication with role-based access
- [x] Student management (CRUD by admin)
- [x] Link students to parents
- [x] Fee structure creation (admin)
- [x] Assign fees to students (admin)
- [x] Record payments (admin)
- [x] Parents view their children's fees
- [x] Parents view payment history
- [x] Admin dashboard with statistics
- [x] PDF receipt generation
- [x] Basic reports (fee collection, pending fees)

### Post-MVP (Future Enhancements)
- [ ] Email notifications (fee reminders, payment confirmations)
- [ ] Bulk fee assignment (assign to entire class)
- [ ] Advanced analytics and charts
- [ ] Export reports to CSV/Excel
- [ ] Payment gateway integration
- [ ] SMS notifications
- [ ] Mobile app
- [ ] Multi-school support
- [ ] Fee concessions/discounts
- [ ] Late fee calculation

---

## Acceptance Criteria

### Authentication
- [ ] Users can register with email/password and role selection
- [ ] Users can login and receive JWT tokens
- [ ] Tokens expire and can be refreshed
- [ ] Protected routes require valid token
- [ ] Role-based access control enforced

### Student Management
- [ ] Admin can create students with all required fields
- [ ] Admin can link students to parent accounts
- [ ] Parents can only view their linked children
- [ ] Roll numbers are unique across the system
- [ ] Students can be soft-deleted (is_active = false)

### Fee Structures
- [ ] Admin can create fee structures for different classes
- [ ] Fee structures have types (tuition, transport, etc.)
- [ ] Fee structures have due dates and amounts
- [ ] Fee structures can be edited before assignment
- [ ] Cannot delete fee structure with existing records

### Fee Records
- [ ] Admin can assign fee structures to students
- [ ] Each student-fee combination is unique
- [ ] Payment status automatically updates based on due date
- [ ] Status changes: pending → overdue (auto), partial, paid
- [ ] Parents can view their children's fee records
- [ ] Fee records show payment progress (amount due vs paid)

### Payment Tracking
- [ ] Admin can record payments against fee records
- [ ] Payments update fee record amounts and status
- [ ] Payment history is immutable
- [ ] Receipt numbers are auto-generated and unique
- [ ] PDF receipts can be generated and downloaded
- [ ] Payment method is tracked

### Parent Dashboard
- [ ] Parents see summary of all children's fees
- [ ] Parents can view detailed fee breakdown per child
- [ ] Parents can view payment history
- [ ] Parents can download receipts

### Admin Dashboard
- [ ] Admin sees platform-wide statistics
- [ ] Dashboard shows total fees, collected, pending, overdue
- [ ] Recent activity is displayed
- [ ] Quick actions available

### Reports
- [ ] Fee collection report shows breakdown by class, type, method
- [ ] Pending fees report shows students with dues
- [ ] Reports can be filtered by date range
- [ ] Overdue fees are highlighted

### Security
- [ ] Passwords are hashed with bcrypt
- [ ] JWT tokens are validated on protected routes
- [ ] SQL injection prevented (SQLAlchemy ORM)
- [ ] XSS prevented (React escaping)
- [ ] Input validation on all endpoints (Pydantic)
- [ ] Role-based access strictly enforced
- [ ] Parents cannot access other parents' data

### Data Integrity
- [ ] Foreign key constraints enforced
- [ ] Unique constraints enforced (email, roll_number, receipt_number)
- [ ] Check constraints enforced (amounts > 0, paid <= due)
- [ ] Cascade deletes configured correctly
- [ ] Timestamps auto-updated

---

## RUN

```bash
/generate-prp INITIAL.md
/execute-prp PRPs/school-fees-determination-prp.md
```
