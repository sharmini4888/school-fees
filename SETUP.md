# 🎓 School Fees Determination System - Setup Guide

Congratulations! Your project is **100% COMPLETE**! 🎉

This guide will help you get your application running.

---

## 📋 Project Status

### ✅ Backend (Python/FastAPI) - COMPLETE
- ✅ 5 Database models with relationships
- ✅ Alembic migrations configured
- ✅ 6 API routers (auth, students, fee_structures, fee_records, payments, admin)
- ✅ JWT authentication with RBAC
- ✅ Pydantic schemas for validation
- ✅ Service layer for business logic
- ✅ PDF receipt generation
- ✅ Exception handling
- ✅ CORS configuration

### ✅ Frontend (React/TypeScript) - COMPLETE
- ✅ 11 pages (Login, Register, 5 admin pages, 4 parent pages)
- ✅ 31 components with animations
- ✅ 7 API services
- ✅ 5 custom hooks
- ✅ React Query for data fetching
- ✅ Protected routes with role-based access
- ✅ Tailwind CSS + Framer Motion
- ✅ Modern UI components (Glass cards, gradient buttons, animated inputs)

### ✅ DevOps - COMPLETE
- ✅ Docker configuration (production & development)
- ✅ GitHub Actions CI/CD pipeline
- ✅ PostgreSQL database setup
- ✅ Nginx configuration
- ✅ Environment templates

---

## 🚀 Quick Start (Using Docker - RECOMMENDED)

This is the easiest way to get started!

### 1. Prerequisites
- Docker Desktop installed and running
- Git (already have it)

### 2. Start the Application

```bash
# Navigate to project directory
cd "C:\Users\ashwi\Desktop\Final week AI\final"

# Start all services (backend, frontend, database)
docker-compose up -d

# Check if services are running
docker-compose ps
```

### 3. Access the Application

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:8000
- **API Docs:** http://localhost:8000/docs

### 4. Create First Admin User

You'll need to register the first admin user through the registration page:
1. Go to http://localhost:5173/register
2. Fill in the form and select "Admin" role
3. Login at http://localhost:5173/login

### 5. Stop the Application

```bash
docker-compose down
```

---

## 💻 Development Setup (Manual)

If you want to run the services separately for development:

### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run database migrations
alembic upgrade head

# Start development server
uvicorn app.main:app --reload
```

Backend will be available at: http://localhost:8000

### Frontend Setup

```bash
# Navigate to frontend directory (in a new terminal)
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will be available at: http://localhost:5173

### Database Setup (PostgreSQL)

You'll need PostgreSQL running. You can either:

**Option A: Use Docker for just the database**
```bash
docker run -d \
  --name school-fees-db \
  -e POSTGRES_USER=school_fees_user \
  -e POSTGRES_PASSWORD=school_fees_password \
  -e POSTGRES_DB=school_fees \
  -p 5432:5432 \
  postgres:15-alpine
```

**Option B: Install PostgreSQL locally**
- Install PostgreSQL 15+
- Create database: `school_fees`
- Create user: `school_fees_user` with password `school_fees_password`
- Update `backend/.env` with your database URL

---

## 📁 Project Structure

```
school-fees-determination/
├── backend/                  # FastAPI Backend
│   ├── app/
│   │   ├── models/          # 5 SQLAlchemy models
│   │   ├── schemas/         # 6 Pydantic schemas
│   │   ├── routers/         # 6 API routers
│   │   ├── services/        # 6 business logic services
│   │   ├── auth/            # JWT & RBAC utilities
│   │   ├── utils/           # PDF generator
│   │   ├── main.py          # FastAPI app
│   │   ├── config.py        # Settings
│   │   └── database.py      # DB connection
│   ├── alembic/             # Database migrations
│   ├── requirements.txt     # Python dependencies
│   └── .env                 # Backend environment variables
│
├── frontend/                # React Frontend
│   ├── src/
│   │   ├── pages/           # 11 page components
│   │   ├── components/      # 31 reusable components
│   │   ├── services/        # 7 API services
│   │   ├── hooks/           # 5 custom hooks
│   │   ├── context/         # Auth context
│   │   ├── types/           # TypeScript definitions
│   │   └── App.tsx          # Main app with routing
│   ├── package.json         # Node dependencies
│   └── .env                 # Frontend environment variables
│
├── docker-compose.yml       # Production Docker setup
├── docker-compose.dev.yml   # Development Docker setup
├── .github/workflows/       # CI/CD pipeline
└── README.md               # Project documentation
```

---

## 🔑 Default Credentials

After registration, use the credentials you created to login.

**Admin Account:**
- Register with role: "Admin"
- Can manage students, fees, payments, and view all data

**Parent Account:**
- Register with role: "Parent"
- Can only view their own children's fee information

---

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest
pytest --cov=app tests/  # With coverage
```

### Frontend Tests
```bash
cd frontend
npm run test
```

---

## 📦 Available Features

### For Admins
1. **Dashboard** - View statistics and charts
   - Total students, fees collected, pending amounts
   - Revenue charts
   - Recent payments
   - Overdue fees alerts

2. **Student Management**
   - Add/Edit/Delete students
   - Link students to parents
   - Manage student information

3. **Fee Structures**
   - Create fee structures (tuition, transport, library, sports, misc)
   - Set amounts and due dates
   - Assign to classes/grades

4. **Fee Records**
   - Assign fees to students
   - Track payment status
   - Mark fees as paid
   - View overdue fees

5. **Payments**
   - Record payments (cash, bank transfer, cheque, online)
   - Generate PDF receipts
   - View payment history
   - Track transactions

### For Parents
1. **Dashboard** - Overview of children's fees
   - Children summary
   - Fees summary
   - Upcoming due dates

2. **My Children** - View linked children
3. **My Fees** - View all fee records for children
4. **Payment History** - View all payment receipts

---

## 🎨 UI Features

- **Modern Glass Morphism Design** - Beautiful translucent cards
- **Smooth Animations** - Powered by Framer Motion
- **Gradient Buttons** - Eye-catching call-to-action buttons
- **Animated Inputs** - Interactive form fields
- **Responsive Layout** - Works on all screen sizes
- **Purple/Pink Theme** - Professional gradient color scheme
- **Collapsible Sidebar** - Clean navigation
- **Loading States** - Smooth transitions
- **Error Handling** - User-friendly error messages

---

## 🛠️ Technology Stack

### Backend
- **FastAPI** - Modern Python web framework
- **SQLAlchemy 2.0** - ORM for database
- **PostgreSQL** - Relational database
- **Alembic** - Database migrations
- **Pydantic** - Data validation
- **JWT** - Authentication
- **ReportLab** - PDF generation
- **Pytest** - Testing

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **React Router** - Navigation
- **React Query** - Data fetching
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Recharts** - Data visualization
- **Lucide React** - Icons

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **GitHub Actions** - CI/CD
- **Nginx** - Web server

---

## 🔐 Security Features

- ✅ Password hashing with bcrypt
- ✅ JWT token authentication
- ✅ Role-based access control (RBAC)
- ✅ SQL injection prevention (SQLAlchemy ORM)
- ✅ XSS prevention (React auto-escaping)
- ✅ CORS configuration
- ✅ Input validation (Pydantic schemas)
- ✅ Environment variable management
- ✅ Secure headers in Nginx

---

## 📝 Environment Variables

All environment variables are already configured in `.env` files. You can customize them if needed.

### Backend (.env)
- `DATABASE_URL` - PostgreSQL connection string
- `SECRET_KEY` - JWT secret (change in production!)
- `ALLOWED_ORIGINS` - CORS origins

### Frontend (.env)
- `VITE_API_URL` - Backend API URL

---

## 🐛 Troubleshooting

### Docker Issues

**Problem:** "Port already in use"
```bash
# Stop any running services
docker-compose down

# Check what's using the port
netstat -ano | findstr :5173
netstat -ano | findstr :8000

# Kill the process or change ports in docker-compose.yml
```

**Problem:** "Database connection failed"
```bash
# Check database is running
docker-compose ps

# View database logs
docker-compose logs postgres

# Restart database
docker-compose restart postgres
```

**Problem:** "Frontend can't reach backend"
- Check `frontend/.env` has correct `VITE_API_URL`
- Default should be: `VITE_API_URL=http://localhost:8000`

### Manual Setup Issues

**Problem:** "Module not found" (Backend)
```bash
# Make sure virtual environment is activated
venv\Scripts\activate

# Reinstall dependencies
pip install -r requirements.txt
```

**Problem:** "Database migration failed"
```bash
# Check database is running and accessible
# Check backend/.env has correct DATABASE_URL

# Try running migrations again
alembic upgrade head
```

**Problem:** "npm install failed" (Frontend)
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Install again
npm install
```

---

## 📚 Next Steps

Now that your project is set up:

1. **Test the Application**
   - Register an admin account
   - Create some test students
   - Create fee structures
   - Assign fees to students
   - Record payments
   - Download PDF receipts

2. **Customize**
   - Update colors in `tailwind.config.js`
   - Modify dashboard charts
   - Add your school logo
   - Customize email templates (future)

3. **Deploy to Production**
   - Update `SECRET_KEY` in backend/.env
   - Set `ENVIRONMENT=production`
   - Configure production database
   - Set up HTTPS
   - Deploy using Docker or cloud platforms

---

## 💡 Tips for Your First Project

1. **Start Simple**
   - Use Docker for easiest setup
   - Test with the API docs first: http://localhost:8000/docs
   - Create test data before building complex workflows

2. **Learn by Exploring**
   - Check the code in `backend/app/routers/` for API logic
   - Look at `frontend/src/pages/` for page structure
   - Review `frontend/src/components/` for reusable components

3. **Debugging**
   - Backend logs: `docker-compose logs backend`
   - Frontend: Open browser DevTools (F12)
   - Database: Use TablePlus, pgAdmin, or DBeaver

4. **Making Changes**
   - Backend changes: File auto-reloads in dev mode
   - Frontend changes: Instant hot reload
   - Database changes: Create new Alembic migration

---

## 🎉 You're All Set!

Your School Fees Determination System is ready to use!

**Start with Docker:**
```bash
docker-compose up -d
```

**Then visit:**
http://localhost:5173

**Happy coding! 🚀**

For questions or issues, check:
- API Documentation: http://localhost:8000/docs
- Project README: README.md
- Code comments in source files
