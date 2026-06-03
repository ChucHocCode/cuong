import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import CustomerDashboard from './pages/customer/CustomerDashboard'
import OperationDashboard from './pages/staff/OperationDashboard'
import TransactionHistory from './pages/staff/TransactionHistory'
import AnalyticsDashboard from './pages/admin/AnalyticsDashboard'
import EmployeeManagement from './pages/admin/EmployeeManagement'
import PricingManagement from './pages/admin/PricingManagement'
import Reports from './pages/admin/Reports'
import SystemLogs from './pages/admin/SystemLogs'
import Profile from './pages/Profile'

function HomeRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />
  if (user.role === 'CUSTOMER') return <Navigate to="/customer/dashboard" replace />
  return <Navigate to="/staff/dashboard" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<HomeRedirect />} />

          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="/customer/dashboard" element={<CustomerDashboard />} />
            <Route path="/staff/dashboard" element={<OperationDashboard />} />
            <Route path="/staff/history" element={<TransactionHistory />} />
            <Route path="/profile" element={<Profile />} />

            <Route path="/admin/dashboard" element={
              <ProtectedRoute adminOnly><AnalyticsDashboard /></ProtectedRoute>
            } />
            <Route path="/admin/employees" element={
              <ProtectedRoute adminOnly><EmployeeManagement /></ProtectedRoute>
            } />
            <Route path="/admin/pricing" element={
              <ProtectedRoute adminOnly><PricingManagement /></ProtectedRoute>
            } />
            <Route path="/admin/reports" element={
              <ProtectedRoute adminOnly><Reports /></ProtectedRoute>
            } />
            <Route path="/admin/logs" element={
              <ProtectedRoute adminOnly><SystemLogs /></ProtectedRoute>
            } />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
