# CLAUDE.md - School Fees Determination Project Rules

> Rules Claude follows in every conversation for the School Fees Determination System.

---

## Tech Stack

- **Backend:** FastAPI + Python 3.11+
- **Frontend:** React + TypeScript + Vite
- **Database:** PostgreSQL + SQLAlchemy
- **Auth:** JWT with Email/Password (NO Google OAuth)
- **UI:** Tailwind CSS + shadcn/ui
- **PDF Generation:** ReportLab or WeasyPrint
- **Payments:** Not required (viewing/tracking only)

---

## Project Structure

```
school-fees-determination/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app
│   │   ├── config.py            # Configuration
│   │   ├── database.py          # DB connection
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── user.py          # User model
│   │   │   ├── student.py       # Student model
│   │   │   ├── fee_structure.py # FeeStructure model
│   │   │   ├── fee_record.py    # FeeRecord model
│   │   │   └── payment.py       # PaymentHistory model
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── student.py
│   │   │   ├── fee_structure.py
│   │   │   ├── fee_record.py
│   │   │   └── payment.py
│   │   ├── routers/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── students.py
│   │   │   ├── fee_structures.py
│   │   │   ├── fee_records.py
│   │   │   ├── payments.py
│   │   │   └── admin.py
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── student_service.py
│   │   │   ├── fee_service.py
│   │   │   ├── payment_service.py
│   │   │   ├── email_service.py (future)
│   │   │   └── report_service.py
│   │   ├── auth/
│   │   │   ├── __init__.py
│   │   │   ├── jwt.py           # JWT utilities
│   │   │   ├── deps.py          # Dependencies
│   │   │   └── permissions.py   # RBAC
│   │   └── utils/
│   │       ├── __init__.py
│   │       └── pdf_generator.py # Receipt generation
│   ├── alembic/                 # Database migrations
│   │   ├── versions/
│   │   └── env.py
│   ├── tests/
│   │   ├── test_auth.py
│   │   ├── test_students.py
│   │   ├── test_fees.py
│   │   └── test_payments.py
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Navbar.tsx
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   └── Layout.tsx
│   │   │   ├── students/
│   │   │   │   ├── StudentList.tsx
│   │   │   │   ├── StudentForm.tsx
│   │   │   │   └── StudentCard.tsx
│   │   │   ├── fees/
│   │   │   │   ├── FeeStructureList.tsx
│   │   │   │   ├── FeeStructureForm.tsx
│   │   │   │   ├── FeeRecordList.tsx
│   │   │   │   └── FeeRecordCard.tsx
│   │   │   └── admin/
│   │   │       ├── StatsCards.tsx
│   │   │       ├── ReportsTable.tsx
│   │   │       └── UserManagement.tsx
│   │   ├── pages/
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   ├── parent/
│   │   │   │   ├── Dashboard.tsx
│   │   │   │   ├── Children.tsx
│   │   │   │   ├── FeeDetails.tsx
│   │   │   │   └── PaymentHistory.tsx
│   │   │   └── admin/
│   │   │       ├── Dashboard.tsx
│   │   │       ├── Students.tsx
│   │   │       ├── FeeStructures.tsx
│   │   │       ├── FeeRecords.tsx
│   │   │       ├── Payments.tsx
│   │   │       ├── Reports.tsx
│   │   │       └── Users.tsx
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useStudents.ts
│   │   │   ├── useFees.ts
│   │   │   └── usePayments.ts
│   │   ├── services/
│   │   │   ├── api.ts           # Axios instance
│   │   │   ├── authService.ts
│   │   │   ├── studentService.ts
│   │   │   ├── feeService.ts
│   │   │   └── paymentService.ts
│   │   ├── context/
│   │   │   └── AuthContext.tsx
│   │   ├── types/
│   │   │   ├── user.ts
│   │   │   ├── student.ts
│   │   │   ├── fee.ts
│   │   │   └── payment.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   └── vite.config.ts
├── skills/           # 5 skill files
├── agents/           # Agent definitions
├── .claude/commands/ # /generate-prp, /execute-prp
├── INITIAL.md        # Product definition
├── CLAUDE.md         # This file
├── docker-compose.yml
└── README.md
```

---

## Code Standards

### Python Backend

```python
# Type hints REQUIRED
def get_user(db: Session, user_id: int) -> User:
    return db.query(User).filter(User.id == user_id).first()

# Async endpoints
@router.get("/users/{id}", response_model=UserResponse)
async def get_user(id: int, db: Session = Depends(get_db)):
    pass

# Pydantic schemas for validation
class StudentCreate(BaseModel):
    student_name: str = Field(..., min_length=1, max_length=255)
    roll_number: str = Field(..., regex=r'^[A-Z0-9-]+$')
    class_grade: str
    section: Optional[str] = None
    date_of_birth: date
    parent_id: int

# Service layer for business logic
class FeeService:
    @staticmethod
    def calculate_overdue_fees(db: Session) -> List[FeeRecord]:
        # Business logic here
        pass

# Use logging, not print
import logging
logger = logging.getLogger(__name__)
logger.info("User created successfully")
```

**Requirements:**
- Python 3.11+
- Type hints on all functions and methods
- Pydantic schemas for all request/response models
- Async/await for all endpoints
- SQLAlchemy ORM (no raw SQL)
- Bcrypt for password hashing
- JWT for authentication
- Logging instead of print statements

---

### TypeScript Frontend

```typescript
// Interfaces required - NO 'any' types
interface Student {
  id: number;
  student_name: string;
  roll_number: string;
  class_grade: string;
  section?: string;
  date_of_birth: string;
  parent_id: number;
  is_active: boolean;
}

// Function return types required
const fetchStudents = async (parentId?: number): Promise<Student[]> => {
  const response = await api.get<{ items: Student[] }>('/students', {
    params: { parent_id: parentId }
  });
  return response.data.items;
};

// React components with TypeScript
interface StudentCardProps {
  student: Student;
  onViewFees: (studentId: number) => void;
}

const StudentCard: React.FC<StudentCardProps> = ({ student, onViewFees }) => {
  return (
    <div className="border rounded-lg p-4">
      {/* Component JSX */}
    </div>
  );
};
```

**Requirements:**
- TypeScript strict mode enabled
- No `any` types (use `unknown` if necessary)
- Interfaces for all data structures
- Return types on all functions
- React.FC for components
- Tailwind CSS for styling (no inline styles)
- shadcn/ui components for UI elements

---

## Forbidden Patterns

### Backend (Python)
- ❌ `print()` → ✅ use `logging`
- ❌ Plain password storage → ✅ use bcrypt hashing
- ❌ Hardcoded secrets → ✅ use environment variables
- ❌ Raw SQL queries → ✅ use SQLAlchemy ORM
- ❌ Missing type hints → ✅ add type annotations
- ❌ Synchronous endpoints → ✅ use async/await
- ❌ Google OAuth → ✅ Email/Password only for MVP

### Frontend (TypeScript)
- ❌ `any` type → ✅ use proper interfaces
- ❌ `console.log` in production → ✅ remove before deployment
- ❌ Inline styles → ✅ use Tailwind CSS classes
- ❌ Untyped API calls → ✅ define response types
- ❌ Props without types → ✅ define interfaces
- ❌ Missing error handling → ✅ try/catch and error states

---

## Business Rules

### Student Management
1. Each student must be linked to exactly one parent
2. Roll numbers must be unique (format: alphanumeric)
3. Students cannot be hard-deleted if they have fee records
4. Only admins can create, edit, or delete students
5. Parents can only view their own children

### Fee Structures
1. Fee amounts must be positive (> 0)
2. Cannot delete fee structure with associated fee records
3. Fee types: `tuition`, `transport`, `library`, `sports`, `misc`
4. Only admins can create or modify fee structures
5. Academic terms format: "Q1 2024" or "Semester 1 2024"

### Fee Records
1. Unique constraint: one fee structure per student
2. Auto-status update logic:
   - `pending` → `overdue` (when `due_date < today`)
   - `pending` → `partial` (when `0 < amount_paid < amount_due`)
   - `partial` → `paid` (when `amount_paid = amount_due`)
3. `amount_paid` cannot exceed `amount_due`
4. `paid_date` required when status = 'paid'
5. Payment status cannot go from 'paid' back to 'pending'

### Payment Tracking
1. Payments are immutable (no updates or deletes)
2. Each payment creates a record in `payment_history`
3. Receipt number auto-generated: `RCP-YYYYMMDD-XXXXX`
4. Payment date cannot be in the future
5. Payment methods: `cash`, `bank_transfer`, `cheque`, `online`

### Access Control (RBAC)
1. **Parents:** Can only view data related to their linked children
2. **Admins:** Full access to all features and data
3. Parents cannot create, edit, or delete any records
4. All admin actions are logged (`created_by`, `received_by` fields)
5. Inactive users cannot login

---

## API Conventions

### Endpoints Structure
- **Base Path:** `/api/v1/`
- **Authentication:** `/api/v1/auth/*`
- **Resources:** `/api/v1/{resource}/*`
- **Admin:** `/api/v1/admin/*`

### HTTP Methods
- `GET` - Retrieve (list or single)
- `POST` - Create
- `PUT` - Update (full or partial)
- `DELETE` - Delete (soft delete preferred)

### Response Format
```json
{
  "total": 100,
  "items": [...]
}
```

### Error Format
```json
{
  "detail": "Error message here"
}
```

### Status Codes
- `200` - OK (GET, PUT)
- `201` - Created (POST)
- `204` - No Content (DELETE)
- `400` - Bad Request (validation error)
- `401` - Unauthorized (no/invalid token)
- `403` - Forbidden (no permission)
- `404` - Not Found
- `422` - Unprocessable Entity (Pydantic validation)

---

## Security Requirements

### Authentication & Authorization
1. Password hashing with bcrypt (cost factor 12)
2. JWT tokens with expiration (access: 30min, refresh: 7 days)
3. Token validation on all protected routes
4. Role-based access control (RBAC) middleware
5. Session invalidation on logout

### Input Validation
1. Pydantic schemas for all request bodies
2. SQL injection prevention (SQLAlchemy ORM only)
3. XSS prevention (React auto-escaping)
4. Email format validation
5. Date validation (no future dates where inappropriate)
6. Numeric validation (positive amounts, valid ranges)

### API Security
1. CORS configuration (whitelist frontend origin)
2. Rate limiting on auth endpoints (5 attempts/minute)
3. HTTPS enforcement in production
4. Secure headers (HSTS, X-Frame-Options)
5. API versioning (`/api/v1/`)

### Data Protection
1. Parent isolation: parents can only access their children's data
2. Admin-only endpoints protected with role check
3. Sensitive data not logged (passwords, tokens)
4. Environment variables for all secrets
5. Database connection pooling with limits

---

## Database Conventions

### Models
- Use SQLAlchemy ORM
- All models inherit from `Base`
- Primary key: `id` (auto-increment integer)
- Timestamps: `created_at`, `updated_at` (where applicable)
- Soft deletes: `is_active` boolean field
- Enums for status fields

### Naming
- Table names: lowercase, plural (e.g., `users`, `fee_records`)
- Column names: snake_case
- Foreign keys: `{table}_id` (e.g., `parent_id`, `student_id`)
- Indexes: descriptive names

### Relationships
- Use `back_populates` for bidirectional relationships
- Cascade deletes: `cascade="all, delete-orphan"` where appropriate
- Lazy loading by default

### Migrations (Alembic)
- One migration per logical change
- Descriptive migration messages
- Test migrations up and down
- Never edit applied migrations

---

## Frontend Conventions

### Component Structure
```
ComponentName/
├── ComponentName.tsx     # Main component
├── ComponentName.types.ts (optional)
└── index.ts             # Export
```

### State Management
- React Context for auth state
- Custom hooks for API calls
- Local state with useState
- No Redux for MVP

### Routing
- React Router v6
- Protected routes with auth check
- Role-based route guards
- Redirect after login based on role

### Forms
- Controlled components
- Client-side validation
- Display server errors
- Disable submit during loading

### API Calls
- Axios instance with base URL and interceptors
- Service layer for API calls
- Error handling with try/catch
- Loading states

---

## Environment Variables

### Backend `.env`
```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/school_fees

# Auth
SECRET_KEY=your-secret-key-min-32-chars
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

## Development Commands

### Backend
```bash
# Setup
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Database
alembic upgrade head          # Run migrations
alembic revision -m "message" # Create migration

# Run
uvicorn app.main:app --reload

# Test
pytest
pytest --cov=app tests/

# Lint
ruff check app/
black app/
mypy app/
```

### Frontend
```bash
# Setup
cd frontend
npm install

# Run
npm run dev

# Build
npm run build

# Test
npm run test

# Lint
npm run lint
npm run type-check
```

### Docker
```bash
# Build and run
docker-compose up -d

# Rebuild
docker-compose up -d --build

# Logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Stop
docker-compose down
```

---

## Skills

| Task | Skill |
|------|-------|
| Database models + migrations | `skills/DATABASE.md` |
| API + Auth | `skills/BACKEND.md` |
| React components + pages | `skills/FRONTEND.md` |
| Tests | `skills/TESTING.md` |
| Docker + deployment | `skills/DEPLOYMENT.md` |

---

## Agents

| Agent | Role | Responsibilities |
|-------|------|------------------|
| DATABASE-AGENT | Models + migrations | Create all 5 models, relationships, Alembic migrations |
| BACKEND-AGENT | API + auth | Implement routers, schemas, services, JWT auth, RBAC |
| FRONTEND-AGENT | UI + pages | Build all 16 pages, 18 components, API integration |
| DEVOPS-AGENT | Docker + CI/CD | Dockerfiles, docker-compose, environment setup |
| TEST-AGENT | Testing | Pytest backend tests, Vitest frontend tests |
| REVIEW-AGENT | Code review | Security review, RBAC verification, code quality |

---

## Validation

### Pre-commit
```bash
# Backend
ruff check backend/ && mypy backend/

# Frontend
npm run lint && npm run type-check
```

### Pre-deployment
```bash
# Backend tests
pytest

# Frontend tests
npm run test

# Docker build
docker-compose build

# Integration test
docker-compose up -d
curl http://localhost:8000/api/v1/health
```

---

## Module-Specific Rules

### Authentication Module
- Email/Password only (NO Google OAuth for MVP)
- JWT tokens with refresh mechanism
- Password min 8 characters
- Role selection during registration (admin/parent)

### Students Module
- Roll numbers must be unique and alphanumeric
- Each student linked to exactly one parent
- Soft delete only (is_active flag)
- Admin-only CRUD operations

### Fee Structures Module
- Amounts must be positive decimals
- Cannot delete if fee records exist
- Academic term format: "Q1 2024" or "Semester 1 2024"
- Admin-only creation and modification

### Fee Records Module
- Unique constraint: (student_id, fee_structure_id)
- Auto status updates based on dates and payments
- Parents read-only access to their children's records
- Admin can create, update, mark as paid

### Payments Module
- Immutable payment history records
- Auto-generated receipt numbers
- PDF receipt generation
- Payment date cannot be future
- Admin-only payment recording

### Admin Dashboard Module
- Platform-wide statistics
- Fee collection reports with filters
- Pending fees reports
- User management (activate/deactivate)

---

## Testing Guidelines

### Backend Tests
- Test all API endpoints (auth required and public)
- Test RBAC (parents cannot access other parents' data)
- Test business logic (status auto-updates)
- Test validations (Pydantic schemas)
- Use fixtures for test data
- Separate test database

### Frontend Tests
- Test component rendering
- Test user interactions (form submissions, clicks)
- Test API integration (mock responses)
- Test protected route guards
- Test role-based UI rendering

---

## Notes

- This is the MVP scope - focus on core features first
- Email notifications are post-MVP
- Bulk operations are post-MVP
- Advanced charts are post-MVP (use simple tables for now)
- PDF receipts are MVP scope (use ReportLab or WeasyPrint)
- shadcn/ui components for consistent UI
- Tailwind CSS for all styling
- NO Google OAuth for MVP (Email/Password only)
