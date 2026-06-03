import { format, formatDistanceToNow } from 'date-fns'
import { vi } from 'date-fns/locale'

export const formatCurrency = (amount) => {
  if (amount == null) return '—'
  return new Intl.NumberFormat('vi-VN').format(amount) + ' VNĐ'
}

export const formatDateTime = (date) => {
  if (!date) return '—'
  return format(new Date(date), 'dd/MM/yyyy HH:mm:ss')
}

export const formatDate = (date) => {
  if (!date) return '—'
  return format(new Date(date), 'dd/MM/yyyy')
}

export const formatTime = (date) => {
  if (!date) return '—'
  return format(new Date(date), 'HH:mm:ss')
}

export const formatDuration = (minutes) => {
  if (minutes == null || minutes < 0) return '—'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m} phút`
  if (m === 0) return `${h} giờ`
  return `${h} giờ ${m} phút`
}

export const formatVehicleType = (type) => {
  return type === 'CAR' ? 'Ô tô' : type === 'MOTORBIKE' ? 'Xe máy' : type
}

export const formatRole = (role) => {
  return role === 'ADMIN' ? 'Quản trị viên' : 'Nhân viên'
}

export const formatTimeAgo = (date) => {
  if (!date) return '—'
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: vi })
}
