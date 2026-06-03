import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, History, BarChart3, Users, Tag,
  FileText, ScrollText, Settings, LogOut, Car, User
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const NavItem = ({ to, icon: Icon, label }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
        isActive
          ? 'bg-blue-600 text-white'
          : 'text-gray-300 hover:bg-gray-700 hover:text-white'
      }`
    }
  >
    <Icon size={18} />
    {label}
  </NavLink>
)

const SectionTitle = ({ label }) => (
  <p className="px-4 pt-4 pb-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">
    {label}
  </p>
)

export default function Sidebar() {
  const { user, logout, isAdmin, isCustomer } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    toast.success('Đã đăng xuất')
    navigate('/login')
  }

  return (
    <aside className="w-64 min-h-screen bg-gray-900 flex flex-col">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center">
            <Car size={20} className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">Quản Lý</p>
            <p className="text-blue-400 text-xs">Bãi Xe Thông Minh</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {isCustomer ? (
          <>
            <SectionTitle label="Bãi xe" />
            <NavItem to="/customer/dashboard" icon={Car} label="Tình trạng bãi xe" />
          </>
        ) : (
          <>
            <SectionTitle label="Vận hành" />
            <NavItem to="/staff/dashboard" icon={LayoutDashboard} label="Bốt điều khiển" />
            <NavItem to="/staff/history" icon={History} label="Lịch sử giao dịch" />

            {isAdmin && (
              <>
                <SectionTitle label="Quản trị" />
                <NavItem to="/admin/dashboard" icon={BarChart3} label="Tổng quan" />
                <NavItem to="/admin/employees" icon={Users} label="Nhân viên" />
                <NavItem to="/admin/pricing" icon={Tag} label="Vé & Giá cước" />
                <NavItem to="/admin/reports" icon={FileText} label="Báo cáo" />
                <NavItem to="/admin/logs" icon={ScrollText} label="Nhật ký hệ thống" />
              </>
            )}
          </>
        )}

        <SectionTitle label="Cá nhân" />
        <NavItem to="/profile" icon={User} label="Hồ sơ cá nhân" />
      </nav>

      {/* User info + logout */}
      <div className="px-4 py-4 border-t border-gray-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
            {user?.fullName?.[0] || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate">{user?.fullName}</p>
            <p className="text-gray-400 text-xs">
            {user?.role === 'ADMIN' ? 'Quản trị viên' : user?.role === 'CUSTOMER' ? 'Khách hàng' : 'Nhân viên'}
          </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-400 hover:bg-gray-700 hover:text-red-400 transition-colors"
        >
          <LogOut size={16} />
          Đăng xuất
        </button>
      </div>
    </aside>
  )
}
