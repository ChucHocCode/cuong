import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getAvailability } from '../services/api'
import toast from 'react-hot-toast'
import { Car, Eye, EyeOff, Lock, Phone, User, Mail, Hash, Shield } from 'lucide-react'

const initialForm = {
  username: '',
  password: '',
  confirmPassword: '',
  fullName: '',
  licensePlate: '',
  vehicleType: 'CAR',
  vehicleBrand: '',
  parkingSlotId: '',
  email: '',
  phone: '',
}

export default function RegisterPage() {
  const [form, setForm] = useState(initialForm)
  const [availableSlots, setAvailableSlots] = useState([])
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const loadAvailability = async () => {
      setLoadingSlots(true)
      try {
        const data = await getAvailability()
        setAvailableSlots((data.slots || []).filter((slot) => slot.status === 'AVAILABLE'))
      } catch {
        setAvailableSlots([])
      } finally {
        setLoadingSlots(false)
      }
    }

    loadAvailability()
  }, [])

  const isCar = form.vehicleType === 'CAR'
  const carSlotOptions = useMemo(() => availableSlots, [availableSlots])

  const handleVehicleTypeChange = (vehicleType) => {
    setForm((current) => ({
      ...current,
      vehicleType,
      vehicleBrand: vehicleType === 'MOTORBIKE' ? '' : current.vehicleBrand,
      parkingSlotId: vehicleType === 'CAR' ? current.parkingSlotId : '',
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.username || !form.password || !form.fullName || !form.licensePlate) {
      toast.error('Vui lòng nhập đầy đủ thông tin bắt buộc')
      return
    }

    if (form.password.length < 6) {
      toast.error('Mật khẩu tối thiểu 6 ký tự')
      return
    }

    if (form.password !== form.confirmPassword) {
      toast.error('Xác nhận mật khẩu không khớp')
      return
    }

    if (form.vehicleType === 'CAR') {
      if (!form.vehicleBrand.trim()) {
        toast.error('Ô tô cần nhập hãng xe')
        return
      }
      if (!form.parkingSlotId) {
        toast.error('Ô tô cần chọn chỗ đỗ xe')
        return
      }
    }

    if (form.vehicleType === 'MOTORBIKE' && form.vehicleBrand.trim()) {
      toast.error('Xe máy không cần nhập hãng xe')
      return
    }

    setLoading(true)
    try {
      const user = await register({
        username: form.username,
        password: form.password,
        fullName: form.fullName,
        licensePlate: form.licensePlate,
        vehicleType: form.vehicleType,
        vehicleBrand: isCar ? form.vehicleBrand.trim() : null,
        parkingSlotId: isCar ? Number(form.parkingSlotId) : null,
        email: form.email || null,
        phone: form.phone || null,
      })

      toast.success(`Đăng ký thành công, ${user.fullName}!`)
      navigate(user.role === 'CUSTOMER' ? '/customer/dashboard' : '/', { replace: true })
    } catch (err) {
      const msg = err.response?.data?.message || 'Đăng ký thất bại'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-950 to-blue-950 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-600 rounded-2xl mb-4 shadow-2xl shadow-emerald-600/30">
            <Car size={40} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">Đăng ký tài khoản</h1>
          <p className="text-emerald-200 mt-2 text-sm">Tạo tài khoản khách hàng để sử dụng bãi xe thông minh</p>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/10">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Họ và tên *</label>
              <div className="relative">
                <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  placeholder="Nguyễn Văn A"
                  autoComplete="name"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Tên đăng nhập *</label>
              <div className="relative">
                <Shield size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  placeholder="username"
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Mật khẩu *</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full pl-10 pr-12 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  placeholder="Tối thiểu 6 ký tự"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Xác nhận mật khẩu *</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  placeholder="Nhập lại mật khẩu"
                  autoComplete="new-password"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Biển số xe *</label>
              <div className="relative">
                <Hash size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={form.licensePlate}
                  onChange={(e) => setForm({ ...form, licensePlate: e.target.value.toUpperCase() })}
                  className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  placeholder="51A-12345"
                  autoComplete="off"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Loại xe *</label>
              <select
                value={form.vehicleType}
                onChange={(e) => handleVehicleTypeChange(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              >
                <option value="CAR" className="text-gray-900">Ô tô</option>
                <option value="MOTORBIKE" className="text-gray-900">Xe máy</option>
              </select>
            </div>

            {isCar ? (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Hãng xe *</label>
                <input
                  type="text"
                  value={form.vehicleBrand}
                  onChange={(e) => setForm({ ...form, vehicleBrand: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  placeholder="Toyota, Honda..."
                  autoComplete="off"
                />
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Hãng xe</label>
                <input
                  type="text"
                  value={form.vehicleBrand}
                  onChange={(e) => setForm({ ...form, vehicleBrand: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  placeholder="Để trống nếu là xe máy"
                  autoComplete="off"
                />
              </div>
            )}

            {isCar && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Chỗ đỗ xe *</label>
                <select
                  value={form.parkingSlotId}
                  onChange={(e) => setForm({ ...form, parkingSlotId: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  disabled={loadingSlots}
                >
                  <option value="" className="text-gray-900">
                    {loadingSlots ? 'Đang tải...' : 'Chọn chỗ đỗ'}
                  </option>
                  {carSlotOptions.map((slot) => (
                    <option key={slot.id} value={slot.id} className="text-gray-900">
                      {slot.slotNumber}
                    </option>
                  ))}
                </select>
                {!loadingSlots && carSlotOptions.length === 0 && (
                  <p className="mt-2 text-xs text-red-300">Không còn chỗ đỗ cho ô tô.</p>
                )}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Email</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  placeholder="email@example.com"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Số điện thoại</label>
              <div className="relative">
                <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  placeholder="0912345678"
                  autoComplete="tel"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="md:col-span-2 w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/30 mt-2"
            >
              {loading ? 'Đang đăng ký...' : 'Tạo tài khoản'}
            </button>
          </form>

          <p className="text-center text-gray-300 text-sm mt-6">
            Đã có tài khoản?{' '}
            <Link to="/login" className="text-emerald-300 hover:text-emerald-200 font-medium">Đăng nhập ngay</Link>
          </p>
        </div>
      </div>
    </div>
  )
}