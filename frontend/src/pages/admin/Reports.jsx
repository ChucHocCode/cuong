import { useState } from 'react'
import { getRevenueReport, exportExcel } from '../../services/api'
import { formatCurrency } from '../../utils/formatters'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { FileDown, BarChart3, Search } from 'lucide-react'
import toast from 'react-hot-toast'
import { format, startOfDay, endOfDay } from 'date-fns'

export default function Reports() {
  const today = format(new Date(), 'yyyy-MM-dd')
  const [filters, setFilters] = useState({ startDate: today, endDate: today, groupBy: 'day' })
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(false)
  const [exporting, setExporting] = useState(false)

  const handleGenerate = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = await getRevenueReport({
        startDate: startOfDay(new Date(filters.startDate)).toISOString(),
        endDate: endOfDay(new Date(filters.endDate)).toISOString(),
        groupBy: filters.groupBy,
      })
      setReport(data)
    } catch {
      toast.error('Lỗi tạo báo cáo')
    } finally { setLoading(false) }
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      const res = await exportExcel({
        startDate: startOfDay(new Date(filters.startDate)).toISOString(),
        endDate: endOfDay(new Date(filters.endDate)).toISOString(),
      })
      const blob = new Blob([res.data], { type: res.headers['content-type'] })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `BaoCaoBaiXe_${format(new Date(), 'yyyyMMdd')}.xlsx`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('Xuất file thành công!')
    } catch {
      toast.error('Lỗi xuất file')
    } finally { setExporting(false) }
  }

  const chartData = (report?.data || []).map(r => ({
    date: r.date, 'Doanh thu': r.revenue, 'Số lượt': r.count
  }))

  return (
    <div className="p-6 space-y-5">
      <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
        <BarChart3 size={24} className="text-blue-600" /> Báo cáo doanh thu
      </h1>

      {/* Filter form */}
      <form onSubmit={handleGenerate} className="card">
        <div className="flex gap-4 flex-wrap items-end">
          <div>
            <label className="label">Từ ngày</label>
            <input type="date" value={filters.startDate} onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">Đến ngày</label>
            <input type="date" value={filters.endDate} onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">Nhóm theo</label>
            <select value={filters.groupBy} onChange={(e) => setFilters({ ...filters, groupBy: e.target.value })} className="input w-36">
              <option value="day">Ngày</option>
              <option value="month">Tháng</option>
            </select>
          </div>
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            <Search size={16} /> {loading ? 'Đang tải...' : 'Xem báo cáo'}
          </button>
          {report && (
            <button type="button" onClick={handleExport} disabled={exporting}
              className="btn-success flex items-center gap-2">
              <FileDown size={16} /> {exporting ? 'Đang xuất...' : 'Xuất Excel'}
            </button>
          )}
        </div>
      </form>

      {report && (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-4">
            <div className="card text-center border-l-4 border-green-500">
              <p className="text-sm text-gray-500">Tổng doanh thu</p>
              <p className="text-2xl font-bold text-green-700">{formatCurrency(report.totalRevenue)}</p>
            </div>
            <div className="card text-center border-l-4 border-blue-500">
              <p className="text-sm text-gray-500">Tổng số lượt</p>
              <p className="text-2xl font-bold text-blue-700">{report.totalTransactions}</p>
            </div>
            <div className="card text-center border-l-4 border-amber-500">
              <p className="text-sm text-gray-500">Trung bình/lượt</p>
              <p className="text-2xl font-bold text-amber-700">
                {report.totalTransactions > 0
                  ? formatCurrency(Math.round(report.totalRevenue / report.totalTransactions))
                  : '—'}
              </p>
            </div>
          </div>

          {/* Chart */}
          {chartData.length > 0 && (
            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-4">Biểu đồ doanh thu</h2>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData} margin={{ right: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => new Intl.NumberFormat('vi-VN', { notation: 'compact' }).format(v)} />
                  <Tooltip formatter={(v, name) => name === 'Doanh thu' ? new Intl.NumberFormat('vi-VN').format(v) + ' VNĐ' : v} />
                  <Bar dataKey="Doanh thu" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Data table */}
          <div className="card overflow-hidden p-0">
            <div className="px-6 py-4 border-b">
              <h2 className="font-semibold text-gray-800">Chi tiết theo ngày</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="table-header">STT</th>
                    <th className="table-header">Ngày</th>
                    <th className="table-header text-right">Số lượt xe</th>
                    <th className="table-header text-right">Doanh thu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {report.data?.length === 0 ? (
                    <tr><td colSpan={4} className="text-center py-8 text-gray-400">Không có dữ liệu</td></tr>
                  ) : report.data?.map((row, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="table-cell text-gray-400">{i + 1}</td>
                      <td className="table-cell font-medium">{row.date}</td>
                      <td className="table-cell text-right">{row.count}</td>
                      <td className="table-cell text-right font-semibold text-green-700">{formatCurrency(row.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
                {report.data?.length > 0 && (
                  <tfoot className="bg-gray-50 font-bold">
                    <tr>
                      <td colSpan={2} className="table-cell">TỔNG CỘNG</td>
                      <td className="table-cell text-right">{report.totalTransactions}</td>
                      <td className="table-cell text-right text-green-700">{formatCurrency(report.totalRevenue)}</td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
