import { useState, useEffect } from 'react'
import { getPricing, updatePricing } from '../../services/api'
import { formatCurrency, formatDateTime } from '../../utils/formatters'
import toast from 'react-hot-toast'
import { Pencil, X, Tag, Info } from 'lucide-react'

export default function PricingManagement() {
  const [pricingList, setPricingList] = useState([])
  const [loading, setLoading] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [form, setForm] = useState({ ratePerHourDay: '', ratePerHourNight: '', description: '' })
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try { setPricingList(await getPricing()) }
    catch { toast.error('Lỗi tải bảng giá') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const openEdit = (item) => {
    setEditItem(item)
    setForm({ ratePerHourDay: item.ratePerHourDay, ratePerHourNight: item.ratePerHourNight, description: item.description || '' })
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await updatePricing(editItem.id, {
        ratePerHourDay: Number(form.ratePerHourDay),
        ratePerHourNight: Number(form.ratePerHourNight),
        description: form.description
      })
      toast.success('Cập nhật bảng giá thành công')
      setEditItem(null)
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra')
    } finally { setSaving(false) }
  }

  const vehicleLabel = (type) => type === 'CAR' ? '🚗 Ô tô' : '🏍️ Xe máy'

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Tag size={24} className="text-blue-600" /> Quản lý vé & Giá cước
        </h1>
      </div>

      {/* Info banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5 flex gap-3">
        <Info size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-800">
          <p className="font-semibold mb-1">Phân loại khung giờ:</p>
          <p>🌞 <strong>Ban ngày (6:00 - 22:00):</strong> Áp dụng giá ban ngày</p>
          <p>🌙 <strong>Ban đêm (22:00 - 6:00):</strong> Áp dụng giá ban đêm</p>
          <p className="mt-1 text-blue-600">Phí được tính theo từng giờ (tối thiểu 1 giờ), tự động chia theo khung giờ.</p>
        </div>
      </div>

      {/* Pricing cards */}
      <div className="grid grid-cols-2 gap-5 mb-6">
        {loading ? (
          <div className="col-span-2 text-center py-12 text-gray-400">Đang tải...</div>
        ) : pricingList.map((item) => (
          <div key={item.id} className="card border-2 border-gray-200 hover:border-blue-300 transition-colors">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">{vehicleLabel(item.vehicleType)}</h2>
              <button onClick={() => openEdit(item)} className="text-blue-600 hover:text-blue-800 flex items-center gap-1.5 text-sm font-medium">
                <Pencil size={16} /> Chỉnh sửa
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-amber-50 rounded-xl">
                <div>
                  <p className="text-sm text-amber-700 font-medium">🌞 Giá ban ngày</p>
                  <p className="text-xs text-amber-600">(6:00 - 22:00)</p>
                </div>
                <p className="text-xl font-bold text-amber-800">{formatCurrency(item.ratePerHourDay)}<span className="text-sm font-normal">/giờ</span></p>
              </div>
              <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-xl">
                <div>
                  <p className="text-sm text-indigo-700 font-medium">🌙 Giá ban đêm</p>
                  <p className="text-xs text-indigo-600">(22:00 - 6:00)</p>
                </div>
                <p className="text-xl font-bold text-indigo-800">{formatCurrency(item.ratePerHourNight)}<span className="text-sm font-normal">/giờ</span></p>
              </div>
            </div>

            {item.description && (
              <p className="text-sm text-gray-500 mt-3 pt-3 border-t">{item.description}</p>
            )}
            <p className="text-xs text-gray-400 mt-2">Cập nhật: {formatDateTime(item.updatedAt)}</p>
          </div>
        ))}
      </div>

      {/* Edit modal */}
      {editItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="text-lg font-semibold">Chỉnh sửa giá - {vehicleLabel(editItem.vehicleType)}</h2>
              <button onClick={() => setEditItem(null)}><X size={20} className="text-gray-400 hover:text-gray-600" /></button>
            </div>
            <form onSubmit={handleSave} className="px-6 py-5 space-y-4">
              <div>
                <label className="label">Giá ban ngày (VNĐ/giờ) *</label>
                <input type="number" required min="1000" step="500" value={form.ratePerHourDay}
                  onChange={(e) => setForm({ ...form, ratePerHourDay: e.target.value })}
                  className="input" placeholder="5000" />
                <p className="text-xs text-gray-400 mt-1">Áp dụng từ 6:00 đến 22:00</p>
              </div>
              <div>
                <label className="label">Giá ban đêm (VNĐ/giờ) *</label>
                <input type="number" required min="1000" step="500" value={form.ratePerHourNight}
                  onChange={(e) => setForm({ ...form, ratePerHourNight: e.target.value })}
                  className="input" placeholder="7000" />
                <p className="text-xs text-gray-400 mt-1">Áp dụng từ 22:00 đến 6:00</p>
              </div>
              <div>
                <label className="label">Ghi chú</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input resize-none" rows={2} placeholder="Ghi chú thêm..." />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="flex-1 btn-primary py-2.5">
                  {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
                <button type="button" onClick={() => setEditItem(null)} className="btn-outline px-4">Hủy</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
