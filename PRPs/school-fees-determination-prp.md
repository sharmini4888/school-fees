# PRP: School Fees Determination System

> Implementation blueprint for parallel agent execution

---

## METADATA

| Field | Value |
|-------|-------|
| **Product** | School Fees Determination |
| **Type** | SaaS Platform |
| **Version** | 1.0 |
| **Created** | 2026-01-31 |
| **Complexity** | High |

---

## PRODUCT OVERVIEW

**Description:** A comprehensive fee viewing and management system where parents can view their children's school fees after logging in, and school admins can manage fee structures, assignments, and payment tracking.

**Value Proposition:** Streamlines school fee management with role-based access, automated status tracking, PDF receipts, and comprehensive reports.

**Target Users:** School administrators and parents

**MVP Scope:**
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

---

## TECH STACK

| Layer | Technology | Skill Reference |
|-------|------------|-----------------|
| Backend | FastAPI + Python 3.11+ | skills/BACKEND.md |
| Frontend | React + TypeScript + Vite | skills/FRONTEND.md |
| Database | PostgreSQL + SQLAlchemy | skills/DATABASE.md |
| Auth | JWT + bcrypt (Email/Password only) | skills/BACKEND.md |
| UI | Tailwind CSS + shadcn/ui | skills/FRONTEND.md |
| PDF | ReportLab or WeasyPrint | skills/BACKEND.md |
| Testing | pytest + Vitest | skills/TESTING.md |
| Deployment | Docker + GitHub Actions | skills/DEPLOYMENT.md |

---

## DATABASE MODELS

### 1. User Model
**File:** `backend/app/models/user.py`

**Fields:**
- id (PK, Integer, auto-increment)
- email (String(255), unique, indexed, not null)
- hashed_password (String, not null)
- full_name (String(255), not null)
- role (Enum: 'admin', 'parent', default='parent', not null)
- is_active (Boolean, default=True)
- is_verified (Boolean, default=False)
- created_at (DateTime, default=now)
- updated_at (DateTime, onupdate=now)

**Relationships:**
- students → List[Student] (one-to-many)
- created_fee_structures → List[FeeStructure] (one-to-many)
- received_payments → List[PaymentHistory] (one-to-many)

**Indexes:**
- email (unique)
- (role, is_active) composite

---

### 2. Student Model
**File:** `backend/app/models/student.py`

**Fields:**
- id (PK, Integer, auto-increment)
- student_name (String(255), not null)
- roll_number (String(50), unique, indexed, not null)
- class_grade (String(20), not null)
- section (String(10), nullable)
- date_of_birth (Date, not null)
- parent_id (FK → users.id, not null, indexed)
- is_active (Boolean, default=True)
- created_at (DateTime, default=now)
- updated_at (DateTime, onupdate=now)

**Relationships:**
- parent → User (many-to-one)
- fee_records → List[FeeRecord] (one-to-many, cascade delete-orphan)

**Indexes:**
- roll_number (unique)
- parent_id
- (class_grade, section) composite

---

### 3. FeeStructure Model
**File:** `backend/app/models/fee_structure.py`

**Fields:**
- id (PK, Integer, auto-increment)
- fee_name (String(255), not null)
- fee_type (Enum: 'tuition', 'transport', 'library', 'sports', 'misc', not null)
- class_grade (String(20), not null, indexed)
- amount (Decimal(10,2), not null, check > 0)
- academic_term (String(50), not null)
- due_date (Date, not null)
- description (Text, nullable)
- created_by (FK → users.id, not null)
- created_at (DateTime, default=now)
- updated_at (DateTime, onupdate=now)

**Relationships:**
- creator → User (many-to-one)
- fee_records → List[FeeRecord] (one-to-many)

**Indexes:**
- (class_grade, academic_term) composite
- fee_type
- created_by

---

### 4. FeeRecord Model
**File:** `backend/app/models/fee_record.py`

**Fields:**
- id (PK, Integer, auto-increment)
- student_id (FK → students.id, not null, indexed)
- fee_structure_id (FK → fee_structures.id, not null, indexed)
- amount_due (Decimal(10,2), not null, check > 0)
- amount_paid (Decimal(10,2), default=0, check >= 0)
- payment_status (Enum: 'pending', 'paid', 'overdue', 'partial', default='pending', not null)
- due_date (Date, not null, indexed)
- paid_date (Date, nullable)
- payment_method (Enum: 'cash', 'bank_transfer', 'cheque', 'online', nullable)
- transaction_reference (String(100), nullable)
- remarks (Text, nullable)
- created_at (DateTime, default=now)
- updated_at (DateTime, onupdate=now)

**Relationships:**
- student → Student (many-to-one)
- fee_structure → FeeStructure (many-to-one)
- payment_history → List[PaymentHistory] (one-to-many, cascade delete-orphan)

**Constraints:**
- Unique: (student_id, fee_structure_id)
- Check: amount_paid <= amount_due

**Indexes:**
- (student_id, payment_status) composite
- (due_date, payment_status) composite
- fee_structure_id

**Business Logic:**
- Auto-update status to 'overdue' when due_date < today and status = 'pending'
- Auto-update status to 'partial' when 0 < amount_paid < amount_due
- Auto-update status to 'paid' when amount_paid = amount_due

---

### 5. PaymentHistory Model
**File:** `backend/app/models/payment.py`

**Fields:**
- id (PK, Integer, auto-increment)
- fee_record_id (FK → fee_records.id, not null, indexed)
- amount_paid (Decimal(10,2), not null, check > 0)
- payment_date (Date, not null, default=today)
- payment_method (Enum: 'cash', 'bank_transfer', 'cheque', 'online', not null)
- transaction_reference (String(100), nullable)
- received_by (FK → users.id, not null)
- receipt_number (String(50), unique, not null)
- remarks (Text, nullable)
- created_at (DateTime, default=now)

**Relationships:**
- fee_record → FeeRecord (many-to-one)
- receiver → User (many-to-one)

**Indexes:**
- receipt_number (unique)
- fee_record_id
- payment_date
- received_by

**Business Logic:**
- Receipt number format: RCP-YYYYMMDD-XXXXX (auto-generated)

---

## MODULES

### Module 1: Authentication
**Agents:** DATABASE-AGENT + BACKEND-AGENT + FRONTEND-AGENT

**Backend Endpoints:**
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/v1/auth/register | Create account with role selection | Public |
| POST | /api/v1/auth/login | Get JWT tokens | Public |
| POST | /api/v1/auth/refresh | Refresh access token | Refresh token |
| POST | /api/v1/auth/logout | Invalidate token | Bearer token |
| GET | /api/v1/auth/me | Get current user profile | Bearer token |
| PUT | /api/v1/auth/me | Update user profile | Bearer token |

**Frontend Pages:**
| Route | Page | Components |
|-------|------|------------|
| /login | LoginPage | LoginForm, GradientButton |
| /register | RegisterPage | RegisterForm, RoleSelector |
| /forgot-password | ForgotPasswordPage | Placeholder (Coming soon) |

**Files to Create:**
- Backend:
  - `backend/app/schemas/auth.py`
  - `backend/app/auth/jwt.py`
  - `backend/app/services/auth_service.py`
  - `backend/app/routers/auth.py`
  - `backend/app/auth/deps.py` (get_current_user)
  - `backend/app/auth/permissions.py` (RBAC)
- Frontend:
  - `frontend/src/context/AuthContext.tsx`
  - `frontend/src/hooks/useAuth.ts`
  - `frontend/src/services/authService.ts`
  - `frontend/src/pages/Login.tsx`
  - `frontend/src/pages/Register.tsx`
  - `frontend/src/components/auth/ProtectedRoute.tsx`

---

### Module 2: Students Management
**Agents:** BACKEND-AGENT + FRONTEND-AGENT

**Backend Endpoints:**
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /api/v1/students | List students (filtered by role) | Bearer token |
| POST | /api/v1/students | Create student | Admin only |
| GET | /api/v1/students/{id} | Get student details | Bearer token |
| PUT | /api/v1/students/{id} | Update student | Admin only |
| DELETE | /api/v1/students/{id} | Soft delete student | Admin only |
| POST | /api/v1/students/{id}/link-parent | Link to different parent | Admin only |

**Frontend Pages (Admin):**
| Route | Page | Components |
|-------|------|------------|
| /admin/students | StudentsPage | StudentList, StudentForm |

**Frontend Pages (Parent):**
| Route | Page | Components |
|-------|------|------------|
| /children | ChildrenPage | StudentCard |

**Files to Create:**
- Backend:
  - `backend/app/schemas/student.py`
  - `backend/app/services/student_service.py`
  - `backend/app/routers/students.py`
- Frontend:
  - `frontend/src/types/student.ts`
  - `frontend/src/services/studentService.ts`
  - `frontend/src/hooks/useStudents.ts`
  - `frontend/src/components/students/StudentList.tsx`
  - `frontend/src/components/students/StudentForm.tsx`
  - `frontend/src/components/students/StudentCard.tsx`
  - `frontend/src/pages/admin/Students.tsx`
  - `frontend/src/pages/parent/Children.tsx`

---

### Module 3: Fee Structures Management
**Agents:** BACKEND-AGENT + FRONTEND-AGENT

**Backend Endpoints:**
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /api/v1/fee-structures | List fee structures | Bearer token |
| POST | /api/v1/fee-structures | Create fee structure | Admin only |
| GET | /api/v1/fee-structures/{id} | Get fee structure | Bearer token |
| PUT | /api/v1/fee-structures/{id} | Update fee structure | Admin only |
| DELETE | /api/v1/fee-structures/{id} | Delete (if no records) | Admin only |
| GET | /api/v1/fee-structures/by-class/{grade} | Get by class | Bearer token |

**Frontend Pages (Admin):**
| Route | Page | Components |
|-------|------|------------|
| /admin/fee-structures | FeeStructuresPage | FeeStructureList, FeeStructureForm |

**Files to Create:**
- Backend:
  - `backend/app/schemas/fee_structure.py`
  - `backend/app/services/fee_service.py`
  - `backend/app/routers/fee_structures.py`
- Frontend:
  - `frontend/src/types/fee.ts`
  - `frontend/src/services/feeService.ts`
  - `frontend/src/hooks/useFees.ts`
  - `frontend/src/components/fees/FeeStructureList.tsx`
  - `frontend/src/components/fees/FeeStructureForm.tsx`
  - `frontend/src/pages/admin/FeeStructures.tsx`

---

### Module 4: Fee Records Management
**Agents:** BACKEND-AGENT + FRONTEND-AGENT

**Backend Endpoints:**
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /api/v1/fee-records | List fee records (filtered by role) | Bearer token |
| POST | /api/v1/fee-records | Create fee record | Admin only |
| GET | /api/v1/fee-records/{id} | Get fee record with history | Bearer token |
| PUT | /api/v1/fee-records/{id} | Update fee record | Admin only |
| PUT | /api/v1/fee-records/{id}/mark-paid | Mark as paid | Admin only |
| GET | /api/v1/fee-records/student/{student_id} | Get all for student | Bearer token |
| GET | /api/v1/fee-records/overdue | Get overdue records | Admin only |

**Frontend Pages (Admin):**
| Route | Page | Components |
|-------|------|------------|
| /admin/fee-records | FeeRecordsPage | FeeRecordList, MarkPaidModal |

**Frontend Pages (Parent):**
| Route | Page | Components |
|-------|------|------------|
| /fees/:student_id | FeeDetailsPage | FeeRecordCard |

**Files to Create:**
- Backend:
  - `backend/app/schemas/fee_record.py`
  - `backend/app/routers/fee_records.py`
- Frontend:
  - `frontend/src/components/fees/FeeRecordList.tsx`
  - `frontend/src/components/fees/FeeRecordCard.tsx`
  - `frontend/src/pages/admin/FeeRecords.tsx`
  - `frontend/src/pages/parent/FeeDetails.tsx`

---

### Module 5: Payment History Management
**Agents:** BACKEND-AGENT + FRONTEND-AGENT

**Backend Endpoints:**
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /api/v1/payments | List payments (filtered by role) | Bearer token |
| POST | /api/v1/payments | Record payment | Admin only |
| GET | /api/v1/payments/{id} | Get payment details | Bearer token |
| GET | /api/v1/payments/fee-record/{id} | Get all for fee record | Bearer token |
| GET | /api/v1/payments/{id}/receipt | Generate PDF receipt | Bearer token |

**Frontend Pages (Admin):**
| Route | Page | Components |
|-------|------|------------|
| /admin/payments | PaymentsPage | PaymentList, RecordPaymentForm |

**Frontend Pages (Parent):**
| Route | Page | Components |
|-------|------|------------|
| /payments/:student_id | PaymentHistoryPage | PaymentList |

**Files to Create:**
- Backend:
  - `backend/app/schemas/payment.py`
  - `backend/app/services/payment_service.py`
  - `backend/app/utils/pdf_generator.py`
  - `backend/app/routers/payments.py`
- Frontend:
  - `frontend/src/types/payment.ts`
  - `frontend/src/services/paymentService.ts`
  - `frontend/src/hooks/usePayments.ts`
  - `frontend/src/pages/admin/Payments.tsx`
  - `frontend/src/pages/parent/PaymentHistory.tsx`

---

### Module 6: Admin Dashboard & Reports
**Agents:** BACKEND-AGENT + FRONTEND-AGENT

**Backend Endpoints:**
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /api/v1/admin/stats | Platform statistics | Admin only |
| GET | /api/v1/admin/reports/fee-collection | Fee collection report | Admin only |
| GET | /api/v1/admin/reports/pending-fees | Pending fees report | Admin only |
| GET | /api/v1/admin/users | List all users | Admin only |
| PUT | /api/v1/admin/users/{id} | Update user status | Admin only |

**Frontend Pages (Admin):**
| Route | Page | Components |
|-------|------|------------|
| /admin/dashboard | AdminDashboardPage | StatsCards |
| /admin/reports | ReportsPage | ReportsTable |
| /admin/users | UsersPage | UserManagement |
| /admin/settings | SettingsPage | Placeholder |

**Frontend Pages (Parent):**
| Route | Page | Components |
|-------|------|------------|
| /dashboard | ParentDashboardPage | StatsCards, StudentCard |
| /profile | ProfilePage | ProfileForm |

**Files to Create:**
- Backend:
  - `backend/app/services/report_service.py`
  - `backend/app/routers/admin.py`
- Frontend:
  - `frontend/src/components/admin/StatsCards.tsx`
  - `frontend/src/components/admin/ReportsTable.tsx`
  - `frontend/src/components/admin/UserManagement.tsx`
  - `frontend/src/pages/admin/Dashboard.tsx`
  - `frontend/src/pages/admin/Reports.tsx`
  - `frontend/src/pages/admin/Users.tsx`
  - `frontend/src/pages/parent/Dashboard.tsx`
  - `frontend/src/pages/Profile.tsx`

---

## PHASE EXECUTION PLAN

### PHASE 1: Foundation (4 agents in parallel)

**DATABASE-AGENT Tasks:**
1. Create `backend/app/models/base.py` with TimestampMixin
2. Create all 5 model files (user, student, fee_structure, fee_record, payment)
3. Create `backend/app/database.py` with engine, SessionLocal, get_db
4. Initialize Alembic: `alembic init alembic`
5. Configure `alembic/env.py` to import models
6. Generate initial migration: `alembic revision --autogenerate -m "initial schema"`
7. Create `backend/app/models/__init__.py` with all model imports

**BACKEND-AGENT Tasks (Foundation):**
1. Create `backend/requirements.txt` with all dependencies
2. Create `backend/app/__init__.py`
3. Create `backend/app/main.py` (FastAPI app with CORS, middleware, health endpoint)
4. Create `backend/app/config.py` (Settings with Pydantic BaseSettings)
5. Create `backend/app/exceptions.py` (custom exceptions)
6. Create folder structure:
   - `backend/app/routers/__init__.py`
   - `backend/app/schemas/__init__.py`
   - `backend/app/services/__init__.py`
   - `backend/app/auth/__init__.py`
   - `backend/app/utils/__init__.py`

**FRONTEND-AGENT Tasks (Foundation):**
1. Initialize Vite React TypeScript project
2. Install dependencies (react-router-dom, axios, tailwindcss, shadcn/ui, etc.)
3. Create folder structure:
   - `frontend/src/components/common/`
   - `frontend/src/components/students/`
   - `frontend/src/components/fees/`
   - `frontend/src/components/admin/`
   - `frontend/src/pages/admin/`
   - `frontend/src/pages/parent/`
   - `frontend/src/hooks/`
   - `frontend/src/services/`
   - `frontend/src/context/`
   - `frontend/src/types/`
4. Create `frontend/src/services/api.ts` (Axios client with interceptors)
5. Create `frontend/src/types/index.ts`
6. Create `frontend/src/App.tsx` with React Router setup
7. Configure Tailwind CSS
8. Create common components:
   - `frontend/src/components/common/Navbar.tsx`
   - `frontend/src/components/common/Sidebar.tsx`
   - `frontend/src/components/common/Layout.tsx`

**DEVOPS-AGENT Tasks:**
1. Create `backend/Dockerfile` (multi-stage, non-root user)
2. Create `frontend/Dockerfile` (multi-stage build)
3. Create `docker-compose.yml` (backend, frontend, postgres)
4. Create `docker-compose.dev.yml` (with volume mounts)
5. Create `backend/.env.example`
6. Create `frontend/.env.example`
7. Create `.gitignore` (Python + Node)
8. Create `.github/workflows/ci.yml` (lint, test, build)
9. Create `README.md` with setup instructions

**Validation Gate 1:**
```bash
cd backend && pip install -r requirements.txt
alembic upgrade head
cd ../frontend && npm install
docker-compose config
```

---

### PHASE 2: Core Modules (Backend + Frontend in parallel per module)

**Module Execution Order (All in parallel):**
1. Authentication Module (AUTH)
2. Students Module
3. Fee Structures Module
4. Fee Records Module
5. Payment History Module
6. Admin Dashboard Module

**For EACH Module:**
- Launch BACKEND-AGENT to create:
  - Schemas (Pydantic)
  - Services (business logic)
  - Routers (API endpoints)
  - Update main.py to include router
- Launch FRONTEND-AGENT to create:
  - Types (TypeScript interfaces)
  - Services (API calls)
  - Hooks (custom React hooks)
  - Components
  - Pages
  - Update App.tsx with routes

**Validation Gate 2:**
```bash
# Backend
ruff check backend/ --fix
ruff format backend/
mypy backend/app --ignore-missing-imports

# Frontend
cd frontend
npm run lint
npm run type-check
```

---

### PHASE 3: Quality (3 agents in parallel)

**TEST-AGENT Tasks:**
1. Create `backend/tests/__init__.py`
2. Create `backend/tests/conftest.py` (fixtures, test db, test client)
3. Create `backend/tests/test_auth.py`
4. Create `backend/tests/test_students.py`
5. Create `backend/tests/test_fee_structures.py`
6. Create `backend/tests/test_fee_records.py`
7. Create `backend/tests/test_payments.py`
8. Create `backend/tests/test_admin.py`
9. Create `frontend/src/__tests__/setup.ts`
10. Create frontend component tests

**Target:** 80%+ coverage for backend

**REVIEW-AGENT Tasks:**
1. Security review (OWASP checklist):
   - SQL injection prevention
   - XSS prevention
   - Broken authentication
   - Sensitive data exposure
   - Rate limiting
2. Performance review:
   - N+1 queries check
   - Index verification
   - Bundle size analysis
3. Code quality review:
   - No 'any' types in TypeScript
   - Proper error handling
   - Input validation complete
   - RBAC properly implemented

**RESEARCH-AGENT Tasks:**
1. Validate FastAPI best practices
2. Check React patterns are up-to-date
3. Security advisories for dependencies
4. Identify missing edge cases
5. Recommendations for improvements

**Final Validation:**
```bash
# Backend tests
pytest backend/tests -v --cov=backend/app --cov-fail-under=80

# Frontend tests
cd frontend && npm test -- --coverage

# Docker build and health check
docker-compose build
docker-compose up -d
sleep 10
curl -f http://localhost:8000/api/v1/health
curl -f http://localhost:5173
docker-compose down
```

---

## VALIDATION GATES

| Gate | Commands | Success Criteria |
|------|----------|------------------|
| Gate 1 | `alembic upgrade head`, `npm install`, `docker-compose config` | No errors, migrations applied, dependencies installed |
| Gate 2 | `ruff check backend/`, `npm run type-check` | No linting errors, type checks pass |
| Gate 3 | `pytest --cov --cov-fail-under=80`, `npm test` | 80%+ test coverage, all tests pass |
| Final | `docker-compose up -d`, health checks | Services running, health endpoints respond 200 |

---

## ENVIRONMENT VARIABLES

### Backend `.env`
```env
# Database
DATABASE_URL=postgresql://school_fees_user:password@localhost:5432/school_fees

# Auth
SECRET_KEY=your-secret-key-min-32-chars-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# App
APP_NAME=School Fees Determination
ENVIRONMENT=development
ALLOWED_ORIGINS=http://localhost:5173

# Logging
LOG_LEVEL=INFO
```

### Frontend `.env`
```env
VITE_API_URL=http://localhost:8000
VITE_APP_NAME=School Fees Determination
```

---

## AGENT COORDINATION

### DATABASE-AGENT
**Priority:** Highest (Phase 1)
**Dependencies:** None
**Output:** All models + migrations ready
**Validation:** `alembic upgrade head` succeeds

### BACKEND-AGENT
**Priority:** High (Phase 1 foundation, then Phase 2 modules)
**Dependencies:** DATABASE-AGENT complete
**Output:** All API endpoints functional
**Validation:** All endpoints return valid responses

### FRONTEND-AGENT
**Priority:** High (Phase 1 foundation, then Phase 2 modules)
**Dependencies:** None for foundation, BACKEND-AGENT for integration
**Output:** All pages and components
**Validation:** `npm run build` succeeds, no type errors

### DEVOPS-AGENT
**Priority:** Medium (Phase 1)
**Dependencies:** None
**Output:** Docker setup, CI/CD pipeline
**Validation:** `docker-compose build` succeeds

### TEST-AGENT
**Priority:** Medium (Phase 3)
**Dependencies:** BACKEND-AGENT + FRONTEND-AGENT complete
**Output:** 80%+ test coverage
**Validation:** All tests pass

### REVIEW-AGENT
**Priority:** Low (Phase 3)
**Dependencies:** All code written
**Output:** Security and quality report
**Validation:** 0 critical issues

---

## ACCEPTANCE CRITERIA SUMMARY

### Critical Path (Must Complete):
- [ ] All 5 database models created with relationships
- [ ] JWT authentication working with role-based access
- [ ] Admin can CRUD students, fee structures, fee records, payments
- [ ] Parents can view only their children's data
- [ ] Payment status auto-updates correctly
- [ ] PDF receipts generate successfully
- [ ] Reports show accurate data
- [ ] Docker containers build and run

### Security Requirements:
- [ ] Passwords hashed with bcrypt
- [ ] JWT tokens validated on protected routes
- [ ] RBAC enforced (parents cannot access others' data)
- [ ] SQL injection prevented (SQLAlchemy ORM)
- [ ] XSS prevented (React escaping)
- [ ] Input validation on all endpoints

### Performance Requirements:
- [ ] API response time < 500ms for 95% requests
- [ ] Frontend bundle size < 500KB
- [ ] Database queries optimized (indexes, no N+1)

---

## NEXT STEP

Execute with parallel agents:

```bash
/execute-prp PRPs/school-fees-determination-prp.md
```

---

## NOTES

- **MVP Focus:** Prioritize core features over nice-to-haves
- **No Google OAuth:** Email/Password only for MVP
- **Tailwind CSS:** Use shadcn/ui components for consistency
- **PDF Generation:** Use ReportLab or WeasyPrint
- **Email Notifications:** Post-MVP feature
- **Bulk Operations:** Post-MVP feature
- **Advanced Charts:** Use simple tables for MVP

---

## SUCCESS METRICS

**Technical Metrics:**
- 80%+ test coverage
- 0 critical security vulnerabilities
- All API endpoints functional
- All acceptance criteria met

**Functional Metrics:**
- Admin can manage all entities
- Parents can view children's fees
- Payment tracking accurate
- Reports generate correctly
- PDF receipts download successfully

**Deployment Metrics:**
- Docker build succeeds
- Health checks pass
- Services start without errors
- Database migrations apply cleanly
