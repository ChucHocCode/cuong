import { useState, useEffect, useCallback } from 'react'
import { getAuditLogs, getUsers } from '../../services/api'
import { formatDateTime } from '../../utils/formatters'
import { Search, RefreshCw, ChevronLeft, ChevronRight, ScrollText } from 'lucide-react'

const ACTION_COLORS = {
  LOGIN: 'bg-green-100 text-green-700',
  LOGOUT: 'bg-gray-100 text-gray-600',
  VEHICLE_ENTRY: 'bg-blue-100 text-blue-700',
  VEHICLE_EXIT: 'bg-purple-100 text-purple-700',
  UPDATE_PRICING: 'bg-amber-100 text-amber-700',
  CREATE_USER: 'bg-teal-100 text-teal-700',
  UPDATE_USER: 'bg-indigo-100 text-indigo-700',
  DELETE_USER: 'bg-red-100 text-red-700',
}

export default function SystemLogs() {
  const [logs, setLogs] = useState([])
  const [users, setUsers] = useState([])
  const [pagination, setPagination] = useState({ page: 0, size: 20, totalPages: 0, totalElements: 0 })
  const [filters, setFilters] = useState({ userId: '', action: '', startDate: '', endDate: '' })
  const [loading, setLoading] = useState(false)

  const load = useCallback(async (page = 0) => {
    setLoading(true)
    try {
      const params = { page, size: pagination.size }
      if (filters.userId) params.userId = filters.userId
      if (filters.action) params.action = filters.action
      if (filters.startDate) params.startDate = new Date(filters.startDate).toISOString()
      if (filters.endDate) params.endDate = new Date(filters.endDate + 'T23:59:59').toISOString()
      const data = await getAuditLogs(params)
      setLogs(data?.content || [])
      setPagination(p => ({ ...p, page, totalPages: data?.totalPages || 0, totalElements: data?.totalElements || 0 }))
    } catch {
    } finally { setLoading(false) }
  }, [filters, pagination.size])

  useEffect(() => {
    load(0)
    getUsers().then(setUsers).catch(() => {})
  }, [])

  const handleSearch = (e) => { e.preventDefault(); load(0) }

  const actionBadge = (action) => (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${ACTION_COLORS[action] || 'bg-gray-100 text-gray-600'}`}>
      {action}
    </span>
  )

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <ScrollText size={24} className="text-blue-600" /> Nhật ký hệ thống
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">Tổng cộng: {pagination.totalElements} bản ghi</p>
        </div>
        <button onClick={() => load(pagination.page)} className="btn-outline flex items-center gap-2 text-sm">
          <RefreshCw size={16} /> Làm mới
        </button>
      </div>

      {/* Filters */}
      <form onSubmit={handleSearch} className="card mb-5">
        <div className="flex gap-3 flex-wrap items-end">
          <div>
            <label className="label">Nhân viên</label>
            <select value={filters.userId} onChange={(e) => setFilters({ ...filters, userId: e.target.value })} className="input w-44">
              <option value="">Tất cả</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.fullName}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Hành động</label>
            <select value={filters.action} onChange={(e) => setFilters({ ...filters, action: e.target.value })} className="input w-44">
              <option value="">Tất cả</option>
              {Object.keys(ACTION_COLORS).map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Từ ngày</label>
            <input type="date" value={filters.startDate} onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">Đến ngày</label>
            <input type="date" value={filters.endDate} onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} className="input" />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn-primary flex items-center gap-2">
              <Search size={16} /> Tìm kiếm
            </button>
            <button type="button" onClick={() => { setFilters({ userId: '', action: '', startDate: '', endDate: '' }); setTimeout(() => load(0), 0) }}
              className="btn-outline">Xóa lọc</button>
          </div>
        </div>
      </form>

      {/* Table */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                {['Thời gian', 'Nhân viên', 'Hành động', 'Chi tiết', 'Địa chỉ IP'].map(h => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={5} className="text-center py-12 text-gray-400">Đang tải...</td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-12 text-gray-400">Không có dữ liệu</td></tr>
              ) : logs.map(log => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="table-cell text-xs whitespace-nowrap">{formatDateTime(log.timestamp)}</td>
                  <td className="table-cell font-medium text-sm">{log.user?.fullName || 'Hệ thống'}</td>
                  <td className="table-cell">{actionBadge(log.action)}</td>
                  <td className="table-cell text-sm text-gray-600 max-w-xs truncate" title={log.details}>{log.details}</td>
                  <td className="table-cell font-mono text-xs text-gray-400">{log.ipAddress || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-3 border-t">
          <p className="text-sm text-gray-500">Trang {pagination.page + 1} / {pagination.totalPages || 1}</p>
          <div className="flex gap-2">
            <button onClick={() => load(pagination.page - 1)} disabled={pagination.page === 0} className="btn-outline p-2 disabled:opacity-40">
              <ChevronLeft size={18} />
            </button>
            <button onClick={() => load(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages - 1} className="btn-outline p-2 disabled:opacity-40">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
