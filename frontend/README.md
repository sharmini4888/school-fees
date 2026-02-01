# School Fees Determination - Frontend

React + TypeScript + Vite frontend for the School Fees Determination System.

## Tech Stack

- **Framework:** React 18 with TypeScript
- **Build Tool:** Vite
- **Routing:** React Router v6
- **State Management:** React Context + TanStack Query
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **HTTP Client:** Axios

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Update .env with your API URL
# VITE_API_URL=http://localhost:8000
```

### Development

```bash
# Start development server
npm run dev

# The app will be available at http://localhost:5173
```

### Build

```bash
# Type check
npm run type-check

# Lint
npm run lint

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── common/          # Navbar, Sidebar, Layout, LoadingSpinner
│   ├── ui/              # GlassCard, GradientButton, AnimatedInput, AnimatedList
│   ├── layout/          # PageWrapper, MeshBackground
│   ├── auth/            # ProtectedRoute
│   ├── students/        # Student components (Phase 2)
│   ├── fees/            # Fee components (Phase 2)
│   └── admin/           # Admin components (Phase 2)
├── pages/
│   ├── admin/           # Admin pages (Phase 2)
│   └── parent/          # Parent pages (Phase 2)
├── hooks/               # Custom React hooks
├── services/            # API service layer
├── context/             # React Context (Auth)
├── types/               # TypeScript interfaces
├── lib/                 # Utility functions
├── App.tsx              # Main app component
└── main.tsx             # Entry point
```

## Features

### Foundation (Phase 1) ✅

- [x] Modern UI components with Framer Motion animations
- [x] Authentication context with JWT support
- [x] Protected routes with role-based access
- [x] Axios API client with token refresh
- [x] Responsive sidebar and navbar
- [x] TypeScript strict mode
- [x] Tailwind CSS configuration

### Phase 2 (To be implemented)

- [ ] Login and Register pages
- [ ] Admin Dashboard
- [ ] Parent Dashboard
- [ ] Student management (Admin)
- [ ] Fee structure management (Admin)
- [ ] Fee records management (Admin)
- [ ] Payment tracking (Admin)
- [ ] Reports (Admin)
- [ ] User management (Admin)
- [ ] Parent views (My Children, Fee Details, Payment History)

## Environment Variables

Create a `.env` file based on `.env.example`:

```env
VITE_API_URL=http://localhost:8000
VITE_APP_NAME=School Fees Determination
```

## Code Standards

- **TypeScript Strict Mode:** Enabled
- **No 'any' types:** Use proper interfaces
- **Component Structure:** Functional components with React.FC
- **Styling:** Tailwind CSS only (no inline styles)
- **Animations:** All interactive elements use Framer Motion
- **API Calls:** Service layer with proper error handling

## Animation Requirements

Per `skills/FRONTEND.md`:

- ✅ All pages wrapped in `PageWrapper`
- ✅ All cards use `GlassCard` with hover effects
- ✅ All primary buttons use `GradientButton`
- ✅ All inputs use `AnimatedInput`
- ✅ All lists use `AnimatedList` with stagger
- ✅ Auth pages will have `MeshBackground`

## Notes

- This is the foundation phase - UI pages will be implemented in Phase 2
- All route placeholders are ready for implementation
- Follow the project rules in `CLAUDE.md`
- Use the skills in `skills/FRONTEND.md` for all UI work
