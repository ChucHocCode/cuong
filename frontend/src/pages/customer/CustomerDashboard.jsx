import { useState, useEffect, useCallback } from 'react'
import { getAvailability } from '../../services/api'
import { Car, Bike, RefreshCw, CheckCircle, XCircle, Clock, Sun, Moon } from 'lucide-react'
import { formatCurrency } from '../../utils/formatters'

const ROWS = ['A', 'B', 'C', 'D', 'E']
const COLS = [1, 2, 3, 4, 5, 6]

function CarSlot({ slot }) {
  const available = slot.status === 'AVAILABLE'
  return (
    <div className={`relative rounded-lg border-2 p-2 flex flex-col items-center justify-center h-20 transition-all duration-300 cursor-default select-none
      ${available
        ? 'border-green-400 bg-green-50 hover:bg-green-100'
        : 'border-red-400 bg-red-50'}`}>
      <span className={`text-xs font-bold mb-1 ${available ? 'text-green-600' : 'text-red-500'}`}>
        {slot.slotNumber}
      </span>
      {available ? (
        <>
          <Car size={22} className="text-green-400" />
          <span className="text-xs text-green-500 mt-0.5">Trống</span>
        </>
      ) : (
        <>
          <Car size={22} className="text-red-400" />
          <span className="text-xs font-mono font-bold text-red-700 mt-0.5 truncate w-full text-center">
            {slot.licensePlate || '—'}
          </span>
        </>
      )}
    </div>
  )
}

function MotoCounter({ available, total }) {
  const pct = Math.round((available / total) * 100)
  const color = pct > 40 ? 'bg-green-500' : pct > 15 ? 'bg-yellow-500' : 'bg-red-500'
  return (
    <div className="bg-white rounded-2xl shadow p-6 flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
          <Bike size={22} className="text-orange-600" />
        </div>
        <div>
          <h3 className="font-bold text-gray-800 text-lg">Khu vực xe máy</h3>
          <p className="text-gray-500 text-sm">Sức chứa tối đa {total} xe</p>
        </div>
      </div>
      <div className="flex items-end gap-4">
        <div className="text-center flex-1">
          <p className="text-5xl font-extrabold text-green-600">{available}</p>
          <p className="text-sm text-gray-500 mt-1">Chỗ còn trống</p>
        </div>
        <div className="text-center flex-1">
          <p className="text-5xl font-extrabold text-red-500">{total - available}</p>
          <p className="text-sm text-gray-500 mt-1">Đang sử dụng</p>
        </div>
      </div>
      <div>
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Tỷ lệ trống</span>
          <span className={`font-bold ${pct > 40 ? 'text-green-600' : pct > 15 ? 'text-yellow-600' : 'text-red-600'}`}>{pct}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div className={`${color} h-3 rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  )
}

function PricingCard({ pricing }) {
  const car = pricing?.find(p => p.vehicleType === 'CAR')
  const moto = pricing?.find(p => p.vehicleType === 'MOTORBIKE')
  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <h3 className="font-bold text-gray-800 text-lg mb-4 flex items-center gap-2">
        <Clock size={20} className="text-blue-600" /> Bảng giá hiện tại
      </h3>
      <div className="space-y-4">
        {[{ label: 'Ô tô', p: car, icon: Car, color: 'blue' }, { label: 'Xe máy', p: moto, icon: Bike, color: 'orange' }].map(({ label, p, icon: Icon, color }) => (
          <div key={label} className={`rounded-xl p-4 bg-${color}-50 border border-${color}-100`}>
            <div className={`flex items-center gap-2 text-${color}-700 font-bold mb-3`}>
              <Icon size={18} /> {label}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-lg p-3 text-center shadow-sm">
                <div className="flex items-center justify-center gap-1 text-amber-500 text-xs mb-1">
                  <Sun size={14} /> Ban ngày (6h–22h)
                </div>
                <p className={`text-xl font-extrabold text-${color}-700`}>
                  {p ? formatCurrency(p.ratePerHourDay) : '—'}
                </p>
                <p className="text-xs text-gray-400">/giờ</p>
              </div>
              <div className="bg-white rounded-lg p-3 text-center shadow-sm">
                <div className="flex items-center justify-center gap-1 text-indigo-400 text-xs mb-1">
                  <Moon size={14} /> Ban đêm (22h–6h)
                </div>
                <p className={`text-xl font-extrabold text-${color}-700`}>
                  {p ? formatCurrency(p.ratePerHourNight) : '—'}
                </p>
                <p className="text-xs text-gray-400">/giờ</p>
              </div>
            </div>
          </div>
        ))}
        <p className="text-xs text-gray-400 text-center">* Tối thiểu tính 1 giờ</p>
      </div>
    </div>
  )
}

export default function CustomerDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState(null)

  const load = useCallback(async () => {
    try {
      const result = await getAvailability()
      setData(result)
      setLastUpdate(new Date())
    } catch {
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    const interval = setInterval(load, 30000)
    return () => clearInterval(interval)
  }, [load])

  const slots = data?.slots || []
  const carAvailable = data?.carAvailable ?? 0
  const carTotal = data?.carTotal ?? 30

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Tình trạng bãi xe</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Cập nhật tự động mỗi 30 giây
            {lastUpdate && <span> · Lần cuối: {lastUpdate.toLocaleTimeString('vi-VN')}</span>}
          </p>
        </div>
        <button onClick={load}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Làm mới
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className={`rounded-2xl p-5 flex items-center gap-4 ${carAvailable > 0 ? 'bg-green-500' : 'bg-red-500'} text-white shadow`}>
          <Car size={36} className="opacity-80" />
          <div>
            <p className="text-3xl font-extrabold">{carAvailable}/{carTotal}</p>
            <p className="text-sm opacity-90">Chỗ ô tô còn trống</p>
          </div>
          {carAvailable > 0
            ? <CheckCircle size={28} className="ml-auto opacity-80" />
            : <XCircle size={28} className="ml-auto opacity-80" />}
        </div>
        <div className={`rounded-2xl p-5 flex items-center gap-4 ${(data?.motoAvailable ?? 1) > 0 ? 'bg-orange-500' : 'bg-red-500'} text-white shadow`}>
          <Bike size={36} className="opacity-80" />
          <div>
            <p className="text-3xl font-extrabold">{data?.motoAvailable ?? '—'}/{data?.motoTotal ?? 100}</p>
            <p className="text-sm opacity-90">Chỗ xe máy còn trống</p>
          </div>
          {(data?.motoAvailable ?? 1) > 0
            ? <CheckCircle size={28} className="ml-auto opacity-80" />
            : <XCircle size={28} className="ml-auto opacity-80" />}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Car parking map */}
        <div className="xl:col-span-2 bg-white rounded-2xl shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
              <Car size={20} className="text-blue-600" /> Sơ đồ bãi đỗ ô tô
            </h3>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-green-400 inline-block" /> Còn trống
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-red-400 inline-block" /> Đã có xe
              </span>
            </div>
          </div>

          {/* Road label top */}
          <div className="text-center text-xs text-gray-400 mb-2 font-medium tracking-widest uppercase">
            ← Lối vào / Ra →
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-48 text-gray-400">
              <RefreshCw size={24} className="animate-spin mr-2" /> Đang tải...
            </div>
          ) : (
            <div className="space-y-2">
              {ROWS.map(row => (
                <div key={row} className="flex items-center gap-2">
                  <span className="w-6 text-center text-xs font-bold text-gray-400 flex-shrink-0">{row}</span>
                  <div className="flex-1 grid grid-cols-6 gap-2">
                    {COLS.map(col => {
                      const slotNum = `${row}-0${col}`
                      const slot = slots.find(s => s.slotNumber === slotNum) || { slotNumber: slotNum, status: 'AVAILABLE' }
                      return <CarSlot key={slotNum} slot={slot} />
                    })}
                  </div>
                </div>
              ))}
              <div className="flex items-center gap-2 mt-1">
                <span className="w-6" />
                <div className="flex-1 grid grid-cols-6 gap-2">
                  {COLS.map(c => (
                    <div key={c} className="text-center text-xs text-gray-300 font-medium">{c}</div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-sm">
            <span className="text-gray-500">Đường đi (lối vào/ra)</span>
            <div className="h-3 flex-1 mx-4 bg-gray-200 rounded" />
            <span className="text-gray-500">Đường đi (lối vào/ra)</span>
          </div>
        </div>

        {/* Right column: moto + pricing */}
        <div className="space-y-4">
          <MotoCounter available={data?.motoAvailable ?? 0} total={data?.motoTotal ?? 100} />
          <PricingCard pricing={data?.pricing} />
        </div>
      </div>
    </div>
  )
}
