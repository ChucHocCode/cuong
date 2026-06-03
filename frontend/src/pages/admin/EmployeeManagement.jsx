import { useState, useEffect } from 'react'
import { getUsers, createUser, updateUser, deleteUser } from '../../services/api'
import { formatDateTime, formatRole } from '../../utils/formatters'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, X, Search, Shield, User } from 'lucide-react'

const EMPTY_FORM = { username: '', password: '', fullName: '', role: 'STAFF', email: '', phone: '', active: true }

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

export default function EmployeeManagement() {
  const [users, setUsers] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null) // 'create' | 'edit' | 'delete'
  const [selectedUser, setSelectedUser] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const data = await getUsers()
      setUsers(data || [])
      setFiltered(data || [])
    } catch { toast.error('Lỗi tải danh sách') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  useEffect(() => {
    if (!search) { setFiltered(users); return }
    const q = search.toLowerCase()
    setFiltered(users.filter(u =>
      u.fullName?.toLowerCase().includes(q) ||
      u.username?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q)
    ))
  }, [search, users])

  const openCreate = () => { setForm(EMPTY_FORM); setModal('create') }
  const openEdit = (user) => {
    setSelectedUser(user)
    setForm({ ...user, password: '' })
    setModal('edit')
  }
  const openDelete = (user) => { setSelectedUser(user); setModal('delete') }
  const closeModal = () => { setModal(null); setSelectedUser(null) }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (modal === 'create') {
        await createUser(form)
        toast.success('Tạo tài khoản thành công')
      } else {
        await updateUser(selectedUser.id, form)
        toast.success('Cập nhật thành công')
      }
      closeModal()
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra')
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setSaving(true)
    try {
      await deleteUser(selectedUser.id)
      toast.success('Đã vô hiệu hóa tài khoản')
      closeModal()
      load()
    } catch { toast.error('Có lỗi xảy ra') }
    finally { setSaving(false) }
  }

  const F = ({ label, children }) => (
    <div><label className="label">{label}</label>{children}</div>
  )

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-gray-800">Quản lý nhân viên</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Thêm nhân viên
        </button>
      </div>

      {/* Search */}
      <div className="card mb-5">
        <div className="relative max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            className="input pl-9" placeholder="Tìm theo tên, username, email..."
          />
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden p-0">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              {['STT', 'Họ tên', 'Tên đăng nhập', 'Email', 'SĐT', 'Vai trò', 'Trạng thái', 'Ngày tạo', 'Thao tác'].map(h => (
                <th key={h} className="table-header">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={9} className="text-center py-12 text-gray-400">Đang tải...</td></tr>
            ) : filtered.map((u, i) => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="table-cell text-gray-400">{i + 1}</td>
                <td className="table-cell font-medium">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">
                      {u.fullName?.[0]}
                    </div>
                    {u.fullName}
                  </div>
                </td>
                <td className="table-cell font-mono text-sm">{u.username}</td>
                <td className="table-cell text-sm">{u.email || '—'}</td>
                <td className="table-cell text-sm">{u.phone || '—'}</td>
                <td className="table-cell">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${u.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                    {u.role === 'ADMIN' ? <Shield size={12} /> : <User size={12} />}
                    {formatRole(u.role)}
                  </span>
                </td>
                <td className="table-cell">
                  {u.active
                    ? <span className="badge-in">Hoạt động</span>
                    : <span className="badge-out">Vô hiệu</span>}
                </td>
                <td className="table-cell text-xs">{formatDateTime(u.createdAt)}</td>
                <td className="table-cell">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(u)} className="text-blue-600 hover:text-blue-800 transition-colors p-1">
                      <Pencil size={16} />
                    </button>
                    <button onClick={() => openDelete(u)} className="text-red-500 hover:text-red-700 transition-colors p-1">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Modal */}
      {(modal === 'create' || modal === 'edit') && (
        <Modal title={modal === 'create' ? 'Thêm nhân viên mới' : 'Chỉnh sửa nhân viên'} onClose={closeModal}>
          <form onSubmit={handleSave} className="space-y-4">
            <F label="Họ và tên *">
              <input type="text" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="input" placeholder="Nguyễn Văn A" />
            </F>
            {modal === 'create' && (
              <F label="Tên đăng nhập *">
                <input type="text" required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="input" placeholder="nhanvien01" />
              </F>
            )}
            <F label={modal === 'create' ? 'Mật khẩu *' : 'Mật khẩu mới (để trống để giữ nguyên)'}>
              <input type="password" required={modal === 'create'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input" placeholder="Tối thiểu 6 ký tự" />
            </F>
            <div className="grid grid-cols-2 gap-3">
              <F label="Vai trò *">
                <select required value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="input">
                  <option value="STAFF">Nhân viên</option>
                  <option value="ADMIN">Quản trị viên</option>
                </select>
              </F>
              <F label="Trạng thái">
                <select value={form.active} onChange={(e) => setForm({ ...form, active: e.target.value === 'true' })} className="input">
                  <option value="true">Hoạt động</option>
                  <option value="false">Vô hiệu hóa</option>
                </select>
              </F>
            </div>
            <F label="Email">
              <input type="email" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" placeholder="example@email.com" />
            </F>
            <F label="Số điện thoại">
              <input type="tel" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input" placeholder="0912345678" />
            </F>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={saving} className="flex-1 btn-primary py-2.5">
                {saving ? 'Đang lưu...' : (modal === 'create' ? 'Tạo tài khoản' : 'Lưu thay đổi')}
              </button>
              <button type="button" onClick={closeModal} className="btn-outline px-4">Hủy</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Modal */}
      {modal === 'delete' && (
        <Modal title="Xác nhận vô hiệu hóa" onClose={closeModal}>
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={28} className="text-red-600" />
            </div>
            <p className="text-gray-700 mb-1">Bạn có chắc muốn vô hiệu hóa tài khoản</p>
            <p className="font-bold text-gray-900 text-lg mb-4">"{selectedUser?.fullName}"?</p>
            <p className="text-sm text-gray-500 mb-6">Nhân viên sẽ không thể đăng nhập sau khi bị vô hiệu hóa.</p>
            <div className="flex gap-3">
              <button onClick={handleDelete} disabled={saving} className="flex-1 btn-danger py-2.5">
                {saving ? 'Đang xử lý...' : 'Vô hiệu hóa'}
              </button>
              <button onClick={closeModal} className="flex-1 btn-outline py-2.5">Hủy</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
