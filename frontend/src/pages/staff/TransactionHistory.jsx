import { useState, useEffect, useCallback } from 'react'
import { getSessions } from '../../services/api'
import { formatCurrency, formatDateTime, formatDuration, formatVehicleType } from '../../utils/formatters'
import { Search, Filter, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react'

export default function TransactionHistory() {
  const [sessions, setSessions] = useState([])
  const [pagination, setPagination] = useState({ page: 0, size: 20, totalPages: 0, totalElements: 0 })
  const [filters, setFilters] = useState({ status: '', licensePlate: '', startDate: '', endDate: '' })
  const [loading, setLoading] = useState(false)

  const load = useCallback(async (page = 0) => {
    setLoading(true)
    try {
      const params = { page, size: pagination.size }
      if (filters.status) params.status = filters.status
      if (filters.licensePlate) params.licensePlate = filters.licensePlate
      if (filters.startDate) params.startDate = new Date(filters.startDate).toISOString()
      if (filters.endDate) params.endDate = new Date(filters.endDate + 'T23:59:59').toISOString()
      const data = await getSessions(params)
      setSessions(data?.content || [])
      setPagination(p => ({ ...p, page, totalPages: data?.totalPages || 0, totalElements: data?.totalElements || 0 }))
    } catch {
    } finally {
      setLoading(false)
    }
  }, [filters, pagination.size])

  useEffect(() => { load(0) }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    load(0)
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Lịch sử giao dịch</h1>
          <p className="text-gray-500 text-sm mt-0.5">Tổng cộng: {pagination.totalElements} giao dịch</p>
        </div>
        <button onClick={() => load(pagination.page)} className="btn-outline flex items-center gap-2 text-sm">
          <RefreshCw size={16} /> Làm mới
        </button>
      </div>

      {/* Filters */}
      <form onSubmit={handleSearch} className="card mb-5">
        <div className="flex gap-3 flex-wrap items-end">
          <div className="flex-1 min-w-48">
            <label className="label">Biển số xe</label>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={filters.licensePlate}
                onChange={(e) => setFilters({ ...filters, licensePlate: e.target.value.toUpperCase() })}
                className="input pl-9 font-mono"
                placeholder="Tìm biển số..."
              />
            </div>
          </div>
          <div>
            <label className="label">Trạng thái</label>
            <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="input w-36">
              <option value="">Tất cả</option>
              <option value="IN">Đang trong bãi</option>
              <option value="OUT">Đã ra</option>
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
              <Filter size={16} /> Lọc
            </button>
            <button type="button" onClick={() => { setFilters({ status: '', licensePlate: '', startDate: '', endDate: '' }); setTimeout(() => load(0), 0) }}
              className="btn-outline">
              Xóa lọc
            </button>
          </div>
        </div>
      </form>

      {/* Table */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['STT', 'Biển số', 'Loại xe', 'Thẻ', 'Giờ vào', 'Giờ ra', 'Thời gian', 'Phí', 'Trạng thái', 'Nhân viên'].map(h => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={10} className="text-center py-12 text-gray-400">Đang tải...</td></tr>
              ) : sessions.length === 0 ? (
                <tr><td colSpan={10} className="text-center py-12 text-gray-400">Không có dữ liệu</td></tr>
              ) : sessions.map((s, i) => (
                <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                  <td className="table-cell text-gray-400">{pagination.page * pagination.size + i + 1}</td>
                  <td className="table-cell font-mono font-bold text-gray-900">{s.licensePlate}</td>
                  <td className="table-cell">{formatVehicleType(s.vehicleType)}</td>
                  <td className="table-cell font-mono text-xs">{s.cardCode || <span className="text-gray-400">Lượt</span>}</td>
                  <td className="table-cell text-xs">{formatDateTime(s.entryTime)}</td>
                  <td className="table-cell text-xs">{s.exitTime ? formatDateTime(s.exitTime) : <span className="text-gray-400">—</span>}</td>
                  <td className="table-cell text-xs">{formatDuration(s.durationMinutes)}</td>
                  <td className="table-cell font-semibold text-green-700">{formatCurrency(s.totalFee)}</td>
                  <td className="table-cell">
                    {s.status === 'IN'
                      ? <span className="badge-in">Trong bãi</span>
                      : <span className="badge-out">Đã ra</span>}
                  </td>
                  <td className="table-cell text-xs">{s.staffEntryName || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            Trang {pagination.page + 1} / {pagination.totalPages || 1}
          </p>
          <div className="flex gap-2">
            <button onClick={() => load(pagination.page - 1)} disabled={pagination.page === 0}
              className="btn-outline p-2 disabled:opacity-40">
              <ChevronLeft size={18} />
            </button>
            <button onClick={() => load(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages - 1}
              className="btn-outline p-2 disabled:opacity-40">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
