import { useState, useEffect, useRef, useCallback } from 'react'
import { vehicleEntry, vehicleExit, getDashboardStats, getSessions } from '../../services/api'
import { formatCurrency, formatDateTime, formatDuration, formatVehicleType } from '../../utils/formatters'
import toast from 'react-hot-toast'
import { Car, Bike, LogIn, LogOut, Search, RefreshCw, Camera, Scan } from 'lucide-react'

const INITIAL_ENTRY = { licensePlate: '', vehicleType: 'MOTORBIKE', cardCode: '', ownerName: '' }
const INITIAL_EXIT  = { sessionId: '', exitLicensePlate: '' }

const MOCK_PLATES = ['51A-12345','59B-67890','30C-11111','43D-22222','51G-33333','70H-44444','29A-55555','51K-66666','77L-99999','63M-55566']

function StatCard({ label, value, color }) {
  return (
    <div className={`flex-1 text-center p-3 rounded-xl ${color}`}>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs mt-0.5 opacity-80">{label}</p>
    </div>
  )
}

function VehicleTypeSelector({ value, onChange, colors }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {[
        { v: 'MOTORBIKE', label: 'Xe máy', Icon: Bike },
        { v: 'CAR', label: 'Ô tô', Icon: Car },
      ].map(({ v, label, Icon }) => (
        <button key={v} type="button" onClick={() => onChange(v)}
          className={`flex items-center justify-center gap-2 py-2.5 border-2 rounded-xl font-medium text-sm transition-all ${
            value === v ? colors.active : 'border-gray-200 hover:border-gray-300 text-gray-600'
          }`}>
          <Icon size={18} /> {label}
        </button>
      ))}
    </div>
  )
}

export default function OperationDashboard() {
  const [entryForm, setEntryForm]   = useState(INITIAL_ENTRY)
  const [exitForm, setExitForm]     = useState(INITIAL_EXIT)
  const [exitSession, setExitSession] = useState(null)
  const [stats, setStats]           = useState(null)
  const [recentSessions, setRecentSessions] = useState([])
  const [loadingEntry, setLoadingEntry]   = useState(false)
  const [loadingExit, setLoadingExit]     = useState(false)
  const [loadingSearch, setLoadingSearch] = useState(false)
  const [scanningEntry, setScanningEntry] = useState(false)
  const [scanningExit, setScanningExit]   = useState(false)
  const entryPlateRef = useRef(null)
  const exitSearchRef = useRef(null)

  const loadStats = useCallback(async () => {
    try {
      const [s, sessions] = await Promise.all([
        getDashboardStats(),
        getSessions({ status: 'IN', page: 0, size: 10 }),
      ])
      setStats(s)
      setRecentSessions(sessions?.content || [])
    } catch {}
  }, [])

  useEffect(() => {
    loadStats()
    const id = setInterval(loadStats, 30000)
    return () => clearInterval(id)
  }, [loadStats])

  // F1 / F2 shortcut
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'F1') { e.preventDefault(); setTimeout(() => entryPlateRef.current?.focus(), 50) }
      if (e.key === 'F2') { e.preventDefault(); setTimeout(() => exitSearchRef.current?.focus(), 50) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const mockScan = (side) => {
    const plate = MOCK_PLATES[Math.floor(Math.random() * MOCK_PLATES.length)]
    if (side === 'entry') {
      setScanningEntry(true)
      setTimeout(() => {
        setEntryForm(f => ({ ...f, licensePlate: plate }))
        setScanningEntry(false)
        toast.success(`Camera quét: ${plate}`)
      }, 1200)
    } else {
      setScanningExit(true)
      setTimeout(() => {
        setExitForm(f => ({ ...f, exitLicensePlate: plate }))
        setScanningExit(false)
        toast.success(`Camera quét: ${plate}`)
      }, 1200)
    }
  }

  const handleEntry = async (e) => {
    e.preventDefault()
    if (!entryForm.licensePlate.trim()) { toast.error('Nhập biển số xe'); return }
    setLoadingEntry(true)
    try {
      const session = await vehicleEntry({
        licensePlate: entryForm.licensePlate.toUpperCase().trim(),
        vehicleType: entryForm.vehicleType,
        cardCode: entryForm.cardCode || null,
        ownerName: entryForm.ownerName || null,
      })
      toast.success(`${session.licensePlate} vào bãi thành công!`)
      setEntryForm(INITIAL_ENTRY)
      entryPlateRef.current?.focus()
      loadStats()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi xử lý xe vào')
    } finally {
      setLoadingEntry(false)
    }
  }

  const handleSearchExit = async () => {
    if (!exitForm.exitLicensePlate.trim()) { toast.error('Nhập biển số'); return }
    setLoadingSearch(true)
    try {
      const result = await getSessions({ licensePlate: exitForm.exitLicensePlate.trim(), status: 'IN', page: 0, size: 1 })
      const session = result?.content?.[0]
      if (!session) { toast.error('Không tìm thấy xe trong bãi'); setExitSession(null); return }
      setExitSession(session)
      setExitForm(f => ({ ...f, sessionId: session.id }))
    } catch { toast.error('Lỗi tìm kiếm') }
    finally { setLoadingSearch(false) }
  }

  const handleExit = async (e) => {
    e.preventDefault()
    if (!exitForm.sessionId) { toast.error('Tìm xe trước'); return }
    setLoadingExit(true)
    try {
      const session = await vehicleExit({ sessionId: Number(exitForm.sessionId) })
      toast.success(`${session.licensePlate} ra bãi — Phí: ${formatCurrency(session.totalFee)}`, { duration: 5000 })
      setExitForm(INITIAL_EXIT)
      setExitSession(null)
      loadStats()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi xử lý xe ra')
    } finally {
      setLoadingExit(false)
    }
  }

  return (
    <div className="p-6 flex flex-col gap-5 h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Bốt điều khiển</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Phím tắt: <kbd className="bg-gray-200 px-1.5 py-0.5 rounded text-xs">F1</kbd> focus Xe vào &nbsp;
            <kbd className="bg-gray-200 px-1.5 py-0.5 rounded text-xs">F2</kbd> focus Xe ra
          </p>
        </div>
        <button onClick={loadStats} className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors">
          <RefreshCw size={16} /> Làm mới
        </button>
      </div>

      {/* Stats */}
      <div className="flex gap-3">
        <StatCard label="Xe trong bãi"       value={stats?.totalVehiclesInside ?? '—'} color="bg-blue-100 text-blue-800" />
        <StatCard label="Vào hôm nay"        value={stats?.todayEntries ?? '—'}        color="bg-green-100 text-green-800" />
        <StatCard label="Ra hôm nay"         value={stats?.todayExits ?? '—'}          color="bg-gray-100 text-gray-700" />
        <StatCard label="Doanh thu hôm nay"  value={formatCurrency(stats?.todayRevenue)} color="bg-amber-100 text-amber-800" />
      </div>

      {/* 2 panels side by side */}
      <div className="flex gap-5 flex-1">

        {/* LEFT: XE VÀO */}
        <div className="flex-1 flex flex-col gap-3">
          <div className="bg-green-600 text-white rounded-xl px-4 py-2.5 font-bold flex items-center gap-2">
            <LogIn size={18} /> XE VÀO (F1)
          </div>

          <div className="bg-white rounded-2xl shadow border border-gray-100 p-5 flex-1 flex flex-col gap-4">
            {/* Camera button */}
            <button type="button" onClick={() => mockScan('entry')} disabled={scanningEntry}
              className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed font-medium text-sm transition-all
                ${scanningEntry ? 'border-green-400 bg-green-50 text-green-600' : 'border-gray-300 text-gray-500 hover:border-green-400 hover:text-green-600 hover:bg-green-50'}`}>
              {scanningEntry
                ? <><Scan size={18} className="animate-pulse" /> Đang quét biển số...</>
                : <><Camera size={18} /> Quét camera tự động</>}
            </button>

            <form onSubmit={handleEntry} className="flex flex-col gap-4 flex-1">
              {/* License plate */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  Biển số xe <span className="text-red-500">*</span>
                </label>
                <input ref={entryPlateRef} type="text"
                  value={entryForm.licensePlate}
                  onChange={e => setEntryForm(f => ({ ...f, licensePlate: e.target.value.toUpperCase() }))}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-xl font-mono font-bold tracking-widest focus:outline-none focus:border-green-500 transition-colors"
                  placeholder="51A-12345" />
              </div>

              {/* Vehicle type */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Loại xe</label>
                <VehicleTypeSelector value={entryForm.vehicleType}
                  onChange={v => setEntryForm(f => ({ ...f, vehicleType: v }))}
                  colors={{ active: 'border-green-500 bg-green-50 text-green-700' }} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Mã thẻ</label>
                  <input type="text" value={entryForm.cardCode}
                    onChange={e => setEntryForm(f => ({ ...f, cardCode: e.target.value.toUpperCase() }))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 font-mono text-sm focus:outline-none focus:border-green-500"
                    placeholder="CARD001" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Tên chủ xe</label>
                  <input type="text" value={entryForm.ownerName}
                    onChange={e => setEntryForm(f => ({ ...f, ownerName: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-green-500"
                    placeholder="Tùy chọn" />
                </div>
              </div>

              <div className="flex gap-2 mt-auto">
                <button type="submit" disabled={loadingEntry}
                  className="flex-1 bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 transition-colors">
                  <LogIn size={20} />
                  {loadingEntry ? 'Đang xử lý...' : 'XÁC NHẬN VÀO'}
                </button>
                <button type="button" onClick={() => setEntryForm(INITIAL_ENTRY)}
                  className="px-4 border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-50 transition-colors">
                  Xóa
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* RIGHT: XE RA */}
        <div className="flex-1 flex flex-col gap-3">
          <div className="bg-red-600 text-white rounded-xl px-4 py-2.5 font-bold flex items-center gap-2">
            <LogOut size={18} /> XE RA (F2)
          </div>

          <div className="bg-white rounded-2xl shadow border border-gray-100 p-5 flex-1 flex flex-col gap-4">
            {/* Camera button */}
            <button type="button" onClick={() => mockScan('exit')} disabled={scanningExit}
              className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed font-medium text-sm transition-all
                ${scanningExit ? 'border-red-400 bg-red-50 text-red-600' : 'border-gray-300 text-gray-500 hover:border-red-400 hover:text-red-600 hover:bg-red-50'}`}>
              {scanningExit
                ? <><Scan size={18} className="animate-pulse" /> Đang quét biển số...</>
                : <><Camera size={18} /> Quét camera tự động</>}
            </button>

            {/* Search */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                Biển số xe cần tìm
              </label>
              <div className="flex gap-2">
                <input ref={exitSearchRef} type="text"
                  value={exitForm.exitLicensePlate}
                  onChange={e => setExitForm(f => ({ ...f, exitLicensePlate: e.target.value.toUpperCase() }))}
                  onKeyDown={e => e.key === 'Enter' && handleSearchExit()}
                  className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-3 text-xl font-mono font-bold tracking-widest focus:outline-none focus:border-red-500 transition-colors"
                  placeholder="51A-12345" />
                <button onClick={handleSearchExit} disabled={loadingSearch}
                  className="px-4 bg-gray-700 hover:bg-gray-600 text-white rounded-xl flex items-center gap-1.5 text-sm font-medium disabled:opacity-50 transition-colors">
                  <Search size={16} /> {loadingSearch ? '...' : 'Tìm'}
                </button>
              </div>
            </div>

            {/* Session info */}
            {exitSession ? (
              <div className="bg-red-50 rounded-xl p-4 border border-red-200 flex-1">
                <p className="font-bold text-red-700 mb-3 flex items-center gap-2">
                  <Car size={16} /> Thông tin xe
                </p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-500 text-xs">Biển số</p>
                    <p className="font-bold font-mono text-lg text-gray-800">{exitSession.licensePlate}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Loại xe</p>
                    <p className="font-semibold text-gray-800">{formatVehicleType(exitSession.vehicleType)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Giờ vào</p>
                    <p className="font-semibold text-gray-800">{formatDateTime(exitSession.entryTime)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Thời gian đỗ</p>
                    <p className="font-bold text-amber-600">{formatDuration(exitSession.durationMinutes)}</p>
                  </div>
                  {exitSession.cardCode && (
                    <div className="col-span-2">
                      <p className="text-gray-500 text-xs">Mã thẻ</p>
                      <p className="font-mono font-semibold">{exitSession.cardCode}</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-xl text-gray-400 text-sm">
                Nhập biển số và bấm Tìm
              </div>
            )}

            <form onSubmit={handleExit}>
              <div className="flex gap-2">
                <button type="submit" disabled={loadingExit || !exitSession}
                  className="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 disabled:opacity-40 transition-colors">
                  <LogOut size={20} />
                  {loadingExit ? 'Đang xử lý...' : 'XÁC NHẬN RA'}
                </button>
                <button type="button"
                  onClick={() => { setExitForm(INITIAL_EXIT); setExitSession(null) }}
                  className="px-4 border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-50 transition-colors">
                  Xóa
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* RIGHT: Live list */}
        <div className="w-72 bg-white rounded-2xl shadow border border-gray-100 p-4 flex flex-col">
          <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
            <Car size={16} className="text-blue-600" /> Xe đang trong bãi
            <span className="ml-auto bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full">
              {stats?.totalVehiclesInside ?? 0}
            </span>
          </h3>
          <div className="overflow-y-auto flex-1 space-y-1.5">
            {recentSessions.length === 0 ? (
              <p className="text-center text-gray-400 py-8 text-sm">Bãi xe trống</p>
            ) : recentSessions.map(s => (
              <div key={s.id}
                className="flex items-center gap-2.5 p-2.5 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                onClick={() => { setExitForm({ sessionId: s.id, exitLicensePlate: s.licensePlate }); setExitSession(s) }}>
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${s.vehicleType === 'CAR' ? 'bg-blue-500' : 'bg-orange-500'}`} />
                <div className="flex-1 min-w-0">
                  <p className="font-mono font-bold text-sm text-gray-800 truncate">{s.licensePlate}</p>
                  <p className="text-xs text-gray-500">{formatVehicleType(s.vehicleType)} · {formatDuration(s.durationMinutes)}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-gray-400 pt-2 border-t border-gray-100 mt-2">
            Click vào xe để xử lý ra
          </p>
        </div>
      </div>
    </div>
  )
}
