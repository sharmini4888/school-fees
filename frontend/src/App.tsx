import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { Layout } from './components/common/Layout';
import { Login } from './pages/Login';
import { Register } from './pages/Register';

// Admin Pages
import AdminDashboardPage from './pages/admin/Dashboard';
import StudentsPage from './pages/admin/Students';
import FeeStructuresPage from './pages/admin/FeeStructures';
import FeeRecordsPage from './pages/admin/FeeRecords';
import PaymentsPage from './pages/admin/Payments';

// Parent Pages
import ParentDashboardPage from './pages/parent/Dashboard';
import MyChildrenPage from './pages/parent/MyChildren';
import MyFeesPage from './pages/parent/MyFees';
import PaymentHistoryPage from './pages/parent/PaymentHistory';

// Create QueryClient instance
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
        <p className="text-xl text-gray-600 mb-8">Page not found</p>
        <a
          href="/"
          className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full font-semibold hover:shadow-lg transition-shadow"
        >
          Go Home
        </a>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected routes with Layout */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Layout>
                    <div className="p-8">Dashboard - To be implemented</div>
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* Admin routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Layout>
                    <AdminDashboardPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/students"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Layout>
                    <StudentsPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/fee-structures"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Layout>
                    <FeeStructuresPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/fee-records"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Layout>
                    <FeeRecordsPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/payments"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Layout>
                    <PaymentsPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* Parent routes */}
            <Route
              path="/parent/dashboard"
              element={
                <ProtectedRoute allowedRoles={['parent']}>
                  <Layout>
                    <ParentDashboardPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/parent/children"
              element={
                <ProtectedRoute allowedRoles={['parent']}>
                  <Layout>
                    <MyChildrenPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/parent/fees"
              element={
                <ProtectedRoute allowedRoles={['parent']}>
                  <Layout>
                    <MyFeesPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/parent/payment-history"
              element={
                <ProtectedRoute allowedRoles={['parent']}>
                  <Layout>
                    <PaymentHistoryPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
