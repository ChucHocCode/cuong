import { useState, useEffect } from 'react'
import { getDashboardStats, getRecentSessions, getRevenueReport } from '../../services/api'
import { formatCurrency, formatDateTime, formatVehicleType, formatDuration } from '../../utils/formatters'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, ResponsiveContainer
} from 'recharts'
import { TrendingUp, Car, Users, DollarSign, Activity } from 'lucide-react'
import { format, subDays, startOfDay, endOfDay } from 'date-fns'

const COLORS = ['#3b82f6', '#f97316']

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className={`card flex items-center gap-4 border-l-4 ${color}`}>
      <div className={`p-3 rounded-xl bg-opacity-10 ${color.replace('border-', 'bg-')}`}>
        <Icon size={24} className={color.replace('border-', 'text-')} />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

export default function AnalyticsDashboard() {
  const [stats, setStats] = useState(null)
  const [revenueData, setRevenueData] = useState([])
  const [pieData, setPieData] = useState([])
  const [recentSessions, setRecentSessions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const end = new Date()
        const start = subDays(end, 6)
        const [s, report, recent] = await Promise.all([
          getDashboardStats(),
          getRevenueReport({
            startDate: startOfDay(start).toISOString(),
            endDate: endOfDay(end).toISOString(),
            groupBy: 'day'
          }),
          getRecentSessions(10)
        ])
        setStats(s)
        setRecentSessions(recent || [])

        const chartData = (report?.data || []).map(row => ({
          date: row.date,
          'Doanh thu': row.revenue,
          'Lượt xe': row.count,
        }))
        setRevenueData(chartData)

        const breakdown = s?.vehicleTypeBreakdown || {}
        setPieData([
          { name: 'Ô tô', value: breakdown['CAR'] || 0 },
          { name: 'Xe máy', value: breakdown['MOTORBIKE'] || 0 },
        ])
      } catch {
      } finally {
        setLoading(false)
      }
    }
    load()
    const iv = setInterval(load, 60000)
    return () => clearInterval(iv)
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full" /></div>

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Tổng quan hệ thống</h1>

      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Car} label="Xe trong bãi" value={stats?.totalVehiclesInside ?? 0} color="border-blue-500" />
        <StatCard icon={DollarSign} label="Doanh thu hôm nay" value={formatCurrency(stats?.todayRevenue)} color="border-green-500" />
        <StatCard icon={Activity} label="Xe vào hôm nay" value={stats?.todayEntries ?? 0} color="border-amber-500" />
        <StatCard icon={TrendingUp} label="Xe ra hôm nay" value={stats?.todayExits ?? 0} color="border-purple-500" />
      </div>

      <div className="grid grid-cols-3 gap-5">
        {/* Revenue chart */}
        <div className="col-span-2 card">
          <h2 className="font-semibold text-gray-800 mb-4">Doanh thu 7 ngày gần nhất</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={revenueData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => new Intl.NumberFormat('vi-VN').format(v)} />
              <Tooltip formatter={(v) => new Intl.NumberFormat('vi-VN').format(v) + ' VNĐ'} />
              <Bar dataKey="Doanh thu" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">Tỷ lệ loại xe hôm nay</h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 mt-2">
            {pieData.map((item, i) => (
              <div key={i} className="flex items-center gap-1.5 text-sm">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                <span className="text-gray-600">{item.name}: <strong>{item.value}</strong></span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent sessions */}
      <div className="card overflow-hidden p-0">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="font-semibold text-gray-800">Giao dịch gần nhất</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                {['Biển số', 'Loại xe', 'Giờ vào', 'Thời gian', 'Phí', 'Trạng thái'].map(h => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentSessions.map(s => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="table-cell font-mono font-bold">{s.licensePlate}</td>
                  <td className="table-cell">{formatVehicleType(s.vehicleType)}</td>
                  <td className="table-cell text-xs">{formatDateTime(s.entryTime)}</td>
                  <td className="table-cell text-xs">{formatDuration(s.durationMinutes)}</td>
                  <td className="table-cell font-semibold text-green-700">{formatCurrency(s.totalFee)}</td>
                  <td className="table-cell">
                    {s.status === 'IN' ? <span className="badge-in">Trong bãi</span> : <span className="badge-out">Đã ra</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
