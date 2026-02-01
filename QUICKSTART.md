# 🚀 Quick Start - Get Running in 5 Minutes!

## Step 1: Open Docker Desktop
Make sure Docker Desktop is running on your computer.

## Step 2: Navigate to Project
```bash
cd "C:\Users\ashwi\Desktop\Final week AI\final"
```

## Step 3: Start Everything
```bash
docker-compose up -d
```

This will start:
- PostgreSQL database
- FastAPI backend (http://localhost:8000)
- React frontend (http://localhost:5173)

## Step 4: Wait for Services (30 seconds)
Check status:
```bash
docker-compose ps
```

All services should show "Up" and "healthy"

## Step 5: Open Your Browser
Go to: **http://localhost:5173**

## Step 6: Create Admin Account
1. Click "Register" (or go to /register)
2. Fill in the form:
   - Full Name: Your Name
   - Email: admin@school.com
   - Password: admin123 (or your choice)
   - Role: Select "Admin"
3. Click "Register"

## Step 7: Login
1. Email: admin@school.com
2. Password: admin123
3. Click "Login"

## Step 8: Explore!
You'll be redirected to the Admin Dashboard. Try:
- Adding students
- Creating fee structures
- Assigning fees
- Recording payments
- Downloading PDF receipts

---

## 🛑 To Stop Everything
```bash
docker-compose down
```

---

## 🔧 Troubleshooting

**Problem: "Port already in use"**
- Something else is using port 5173, 8000, or 5432
- Stop other services or change ports in docker-compose.yml

**Problem: "Cannot connect to database"**
- Wait 30 seconds for database to initialize
- Check: `docker-compose logs postgres`

**Problem: "Frontend shows error"**
- Check backend is running: http://localhost:8000/docs
- Check backend logs: `docker-compose logs backend`

---

## 📚 Next Steps

Once running, check out:
- **SETUP.md** - Detailed setup guide
- **PROJECT_SUMMARY.md** - Complete project overview
- **README.md** - Full documentation
- **API Docs** - http://localhost:8000/docs

---

## 🎉 That's It!

You now have a complete school fees management system running!

**Have fun exploring your first full-stack project!** 🚀
