# School Fees Determination System

> A comprehensive web-based system for managing school fees, student records, and payment tracking with role-based access control.

---

## Overview

The School Fees Determination System is a full-stack web application designed to streamline school fee management for educational institutions. It provides separate interfaces for administrators and parents, enabling efficient fee structure management, student registration, payment tracking, and comprehensive reporting.

### Key Features

- **Role-Based Access Control (RBAC)**: Separate dashboards for administrators and parents
- **Student Management**: Complete student profile management with academic details
- **Fee Structure Management**: Flexible fee structures by grade, term, and fee type
- **Payment Tracking**: Comprehensive payment history with receipt generation
- **Automated Status Updates**: Real-time fee status updates (pending, partial, paid, overdue)
- **PDF Receipt Generation**: Automatic receipt generation for all payments
- **Comprehensive Reporting**: Platform-wide statistics and fee collection reports

---

## Tech Stack

### Backend
- **Framework**: FastAPI (Python 3.11+)
- **Database**: PostgreSQL 15
- **ORM**: SQLAlchemy 2.0
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: Bcrypt
- **Migrations**: Alembic
- **PDF Generation**: ReportLab / WeasyPrint
- **Testing**: Pytest with 80%+ coverage

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **UI Library**: Tailwind CSS + shadcn/ui
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Routing**: React Router v6
- **Testing**: Vitest + React Testing Library

### DevOps
- **Containerization**: Docker & Docker Compose
- **CI/CD**: GitHub Actions
- **Web Server**: Nginx (for frontend)
- **Process Manager**: Uvicorn (for backend)

---

## Quick Start with Docker

The fastest way to get the system running is using Docker Compose:

```bash
# 1. Clone the repository
git clone <repository-url>
cd school-fees-determination

# 2. Create environment file
cp backend/.env.example backend/.env
# Edit backend/.env with your configuration

# 3. Start all services
docker-compose up -d

# 4. Access the application
# Frontend: http://localhost:5173
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

The system will automatically:
- Start PostgreSQL database
- Run database migrations
- Start the backend API server
- Build and serve the frontend

---

## Development Setup

### Prerequisites

- Python 3.11 or higher
- Node.js 20 or higher
- PostgreSQL 15 or higher
- Git

### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env
# Edit .env with your database credentials

# Run database migrations
alembic upgrade head

# Start development server
uvicorn app.main:app --reload

# Backend will be available at http://localhost:8000
# API documentation at http://localhost:8000/docs
```

### Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env.local
# Edit .env.local with your API URL

# Start development server
npm run dev

# Frontend will be available at http://localhost:5173
```

### Database Setup

```bash
# Create PostgreSQL database
createdb school_fees

# Or using psql
psql -U postgres
CREATE DATABASE school_fees;
CREATE USER school_fees_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE school_fees TO school_fees_user;
\q

# Update DATABASE_URL in backend/.env
DATABASE_URL=postgresql://school_fees_user:your_password@localhost:5432/school_fees
```

---

## Environment Variables

### Backend (.env)

```env
# Database Configuration
DATABASE_URL=postgresql://school_fees_user:password@localhost:5432/school_fees

# Authentication & Security
SECRET_KEY=your-secret-key-min-32-chars-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# Application Settings
APP_NAME=School Fees Determination
ENVIRONMENT=development
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000

# Logging
LOG_LEVEL=INFO

# Docker Database Settings (for docker-compose)
DB_USER=school_fees_user
DB_PASSWORD=school_fees_password
DB_NAME=school_fees
```

### Frontend (.env.local)

```env
# API Configuration
VITE_API_URL=http://localhost:8000

# Application Settings
VITE_APP_NAME=School Fees Determination
```

---

## API Documentation

Once the backend is running, you can access the interactive API documentation:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### API Base Path

All API endpoints are prefixed with `/api/v1/`

### Main Endpoints

- **Authentication**: `/api/v1/auth/*`
  - POST `/auth/register` - Register new user
  - POST `/auth/login` - Login user
  - POST `/auth/refresh` - Refresh access token
  - POST `/auth/logout` - Logout user

- **Students**: `/api/v1/students/*`
  - GET `/students` - List students (filtered by role)
  - GET `/students/{id}` - Get student details
  - POST `/students` - Create student (admin only)
  - PUT `/students/{id}` - Update student (admin only)
  - DELETE `/students/{id}` - Soft delete student (admin only)

- **Fee Structures**: `/api/v1/fee-structures/*`
  - GET `/fee-structures` - List fee structures
  - GET `/fee-structures/{id}` - Get fee structure details
  - POST `/fee-structures` - Create fee structure (admin only)
  - PUT `/fee-structures/{id}` - Update fee structure (admin only)
  - DELETE `/fee-structures/{id}` - Delete fee structure (admin only)

- **Fee Records**: `/api/v1/fee-records/*`
  - GET `/fee-records` - List fee records (filtered by role)
  - GET `/fee-records/{id}` - Get fee record details
  - POST `/fee-records` - Create fee record (admin only)
  - PUT `/fee-records/{id}` - Update fee record (admin only)

- **Payments**: `/api/v1/payments/*`
  - GET `/payments` - List payment history (filtered by role)
  - POST `/payments` - Record new payment (admin only)
  - GET `/payments/{id}/receipt` - Download PDF receipt

- **Admin**: `/api/v1/admin/*`
  - GET `/admin/stats` - Platform statistics
  - GET `/admin/reports/fees` - Fee collection reports
  - GET `/admin/reports/pending` - Pending fees report
  - GET `/admin/users` - User management

---

## Testing

### Backend Tests

```bash
cd backend

# Run all tests
pytest

# Run with coverage
pytest --cov=app tests/

# Run with coverage report
pytest --cov=app --cov-report=html tests/

# Run specific test file
pytest tests/test_auth.py

# Run with verbose output
pytest -v
```

### Frontend Tests

```bash
cd frontend

# Run all tests
npm run test

# Run tests with coverage
npm run test -- --coverage

# Run tests in watch mode
npm run test -- --watch
```

### Integration Tests

```bash
# Start all services with docker-compose
docker-compose up -d

# Wait for services to be ready
sleep 30

# Test backend health
curl http://localhost:8000/api/v1/health

# Test frontend
curl http://localhost:5173

# View logs
docker-compose logs backend
docker-compose logs frontend

# Stop services
docker-compose down
```

---

## Code Quality

### Backend Linting & Formatting

```bash
cd backend

# Lint with Ruff
ruff check app/

# Auto-fix with Ruff
ruff check app/ --fix

# Format with Black
black app/

# Type check with MyPy
mypy app/ --ignore-missing-imports
```

### Frontend Linting & Type Checking

```bash
cd frontend

# Lint with ESLint
npm run lint

# Auto-fix linting issues
npm run lint -- --fix

# Type check with TypeScript
npm run type-check
```

---

## Docker Commands

### Development Mode (with hot reload)

```bash
# Start development environment
docker-compose -f docker-compose.dev.yml up -d

# View logs
docker-compose -f docker-compose.dev.yml logs -f

# Stop development environment
docker-compose -f docker-compose.dev.yml down
```

### Production Mode

```bash
# Start production environment
docker-compose up -d

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Rebuild images
docker-compose build --no-cache

# Stop and remove volumes
docker-compose down -v

# Restart specific service
docker-compose restart backend
```

### Database Management

```bash
# Run migrations inside container
docker-compose exec backend alembic upgrade head

# Create new migration
docker-compose exec backend alembic revision -m "description"

# Access database
docker-compose exec postgres psql -U school_fees_user -d school_fees

# Backup database
docker-compose exec postgres pg_dump -U school_fees_user school_fees > backup.sql

# Restore database
docker-compose exec -T postgres psql -U school_fees_user school_fees < backup.sql
```

---

## Project Structure

```
school-fees-determination/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI application entry point
│   │   ├── config.py            # Configuration management
│   │   ├── database.py          # Database connection
│   │   ├── models/              # SQLAlchemy models
│   │   │   ├── user.py
│   │   │   ├── student.py
│   │   │   ├── fee_structure.py
│   │   │   ├── fee_record.py
│   │   │   └── payment.py
│   │   ├── schemas/             # Pydantic schemas
│   │   ├── routers/             # API endpoints
│   │   ├── services/            # Business logic
│   │   ├── auth/                # JWT authentication
│   │   └── utils/               # Utility functions
│   ├── alembic/                 # Database migrations
│   ├── tests/                   # Backend tests
│   ├── requirements.txt         # Python dependencies
│   ├── Dockerfile              # Production Docker image
│   └── .env.example            # Environment variables template
├── frontend/
│   ├── src/
│   │   ├── components/         # Reusable React components
│   │   ├── pages/              # Page components
│   │   ├── hooks/              # Custom React hooks
│   │   ├── services/           # API services
│   │   ├── context/            # React Context providers
│   │   ├── types/              # TypeScript type definitions
│   │   ├── App.tsx             # Main App component
│   │   └── main.tsx            # Application entry point
│   ├── public/                 # Static assets
│   ├── package.json            # Node dependencies
│   ├── Dockerfile              # Production Docker image
│   ├── Dockerfile.dev          # Development Docker image
│   ├── nginx.conf              # Nginx configuration
│   └── .env.example            # Environment variables template
├── skills/                     # Implementation patterns
├── agents/                     # Agent definitions
├── .github/
│   └── workflows/
│       └── ci.yml              # CI/CD pipeline
├── docker-compose.yml          # Production compose file
├── docker-compose.dev.yml      # Development compose file
├── .gitignore                  # Git ignore rules
├── .dockerignore               # Docker ignore rules
├── CLAUDE.md                   # Project rules
├── INITIAL.md                  # Product definition
└── README.md                   # This file
```

---

## User Roles

### Administrator
- Full access to all system features
- Create, read, update, delete students
- Manage fee structures
- Create and manage fee records
- Record payments and generate receipts
- View platform-wide statistics and reports
- Manage user accounts

### Parent
- View their children's information
- View fee records for their children
- View payment history for their children
- Download payment receipts
- Read-only access (cannot create or modify records)

---

## Business Rules

### Student Management
1. Each student must be linked to exactly one parent
2. Roll numbers must be unique (alphanumeric format)
3. Students cannot be hard-deleted if they have fee records
4. Only admins can create, edit, or delete students
5. Parents can only view their own children

### Fee Structures
1. Fee amounts must be positive (> 0)
2. Cannot delete fee structure with associated fee records
3. Fee types: tuition, transport, library, sports, misc
4. Only admins can create or modify fee structures
5. Academic terms format: "Q1 2024" or "Semester 1 2024"

### Fee Records
1. Unique constraint: one fee structure per student
2. Auto-status updates:
   - pending → overdue (when due_date < today)
   - pending → partial (when 0 < amount_paid < amount_due)
   - partial → paid (when amount_paid = amount_due)
3. amount_paid cannot exceed amount_due
4. paid_date required when status = 'paid'
5. Payment status cannot go from 'paid' back to 'pending'

### Payment Tracking
1. Payments are immutable (no updates or deletes)
2. Each payment creates a record in payment_history
3. Receipt number auto-generated: RCP-YYYYMMDD-XXXXX
4. Payment date cannot be in the future
5. Payment methods: cash, bank_transfer, cheque, online

---

## Security Features

- **Password Security**: Bcrypt hashing with cost factor 12
- **JWT Authentication**: Access tokens (30min) and refresh tokens (7 days)
- **Role-Based Access Control**: Middleware-based permission checks
- **SQL Injection Prevention**: SQLAlchemy ORM (no raw SQL)
- **XSS Prevention**: React auto-escaping
- **CORS Configuration**: Whitelisted origins only
- **HTTPS Enforcement**: In production
- **Secure Headers**: HSTS, X-Frame-Options, X-Content-Type-Options
- **Input Validation**: Pydantic schemas for all requests
- **Parent Isolation**: Parents can only access their children's data

---

## Deployment

### Production Checklist

- [ ] Change SECRET_KEY to a strong random value
- [ ] Update database credentials
- [ ] Enable HTTPS
- [ ] Configure CORS with production domain
- [ ] Set ENVIRONMENT=production
- [ ] Configure backup strategy
- [ ] Set up monitoring and logging
- [ ] Review and apply security headers
- [ ] Configure rate limiting
- [ ] Set up error tracking (e.g., Sentry)

### Docker Production Deployment

```bash
# Build production images
docker-compose build

# Start services
docker-compose up -d

# Check logs
docker-compose logs -f

# Monitor resource usage
docker stats
```

---

## CI/CD Pipeline

The project includes a comprehensive GitHub Actions pipeline that runs on every push and pull request:

1. **Backend Linting**: Ruff and MyPy checks
2. **Backend Tests**: Pytest with coverage reporting
3. **Frontend Linting**: ESLint checks
4. **Frontend Type Check**: TypeScript compilation
5. **Frontend Tests**: Vitest with coverage
6. **Docker Build**: Verify all images build successfully
7. **Integration Tests**: End-to-end service testing

---

## Troubleshooting

### Database Connection Issues

```bash
# Check if PostgreSQL is running
docker-compose ps postgres

# View PostgreSQL logs
docker-compose logs postgres

# Restart PostgreSQL
docker-compose restart postgres

# Connect to database manually
docker-compose exec postgres psql -U school_fees_user -d school_fees
```

### Backend Issues

```bash
# View backend logs
docker-compose logs -f backend

# Restart backend
docker-compose restart backend

# Access backend shell
docker-compose exec backend sh

# Check migrations
docker-compose exec backend alembic current
```

### Frontend Issues

```bash
# View frontend logs
docker-compose logs -f frontend

# Restart frontend
docker-compose restart frontend

# Rebuild frontend
docker-compose build frontend --no-cache
docker-compose up -d frontend
```

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run tests and linting
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

---

## License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## Support

For issues, questions, or contributions, please:
- Open an issue on GitHub
- Contact the development team
- Review the API documentation at `/docs`

---

## Acknowledgments

Built with modern web technologies and best practices for educational institutions looking to streamline their fee management processes.
