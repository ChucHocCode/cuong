import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import toast from 'react-hot-toast'
import { User, Shield, Lock, Save } from 'lucide-react'
import { formatDateTime, formatRole } from '../utils/formatters'

export default function Profile() {
  const { user } = useAuth()
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [saving, setSaving] = useState(false)

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (form.newPassword !== form.confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp')
      return
    }
    if (form.newPassword.length < 6) {
      toast.error('Mật khẩu mới tối thiểu 6 ký tự')
      return
    }
    setSaving(true)
    try {
      await api.put(`/users/${user.userId}`, {
        fullName: user.fullName,
        role: user.role,
        email: user.email,
        password: form.newPassword,
        active: true,
      })
      toast.success('Đổi mật khẩu thành công!')
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra')
    } finally { setSaving(false) }
  }

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-800 mb-5">Hồ sơ cá nhân</h1>

      {/* User info card */}
      <div className="card mb-5">
        <div className="flex items-center gap-5 mb-5">
          <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold shadow-lg">
            {user?.fullName?.[0] || 'U'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">{user?.fullName}</h2>
            <p className="text-gray-500">@{user?.username}</p>
            <span className={`inline-flex items-center gap-1.5 mt-1.5 px-3 py-1 rounded-full text-xs font-medium ${
              user?.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
            }`}>
              {user?.role === 'ADMIN' ? <Shield size={13} /> : <User size={13} />}
              {formatRole(user?.role)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Email</p>
            <p className="text-gray-800">{user?.email || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Vai trò</p>
            <p className="text-gray-800">{formatRole(user?.role)}</p>
          </div>
        </div>
      </div>

      {/* Change password */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Lock size={20} className="text-blue-600" /> Đổi mật khẩu
        </h2>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="label">Mật khẩu mới *</label>
            <input
              type="password" required
              value={form.newPassword}
              onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
              className="input" placeholder="Tối thiểu 6 ký tự"
              minLength={6}
            />
          </div>
          <div>
            <label className="label">Xác nhận mật khẩu mới *</label>
            <input
              type="password" required
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              className="input" placeholder="Nhập lại mật khẩu mới"
            />
          </div>
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
            <Save size={16} /> {saving ? 'Đang lưu...' : 'Đổi mật khẩu'}
          </button>
        </form>
      </div>
    </div>
  )
}
