import { useCallback, useEffect, useState } from 'react'

import ConfirmModal from '../components/ConfirmModal'
import DataTable from '../components/DataTable'
import ErrorAlert from '../components/ErrorAlert'
import FormInput from '../components/FormInput'
import PageHeader from '../components/PageHeader'
import { createMember, deleteMember, getMembers, updateMember } from '../services/api'

const todayISO = () => new Date().toISOString().slice(0, 10)

const createInitialForm = () => ({
  name: '',
  email: '',
  phone: '',
  membership_date: todayISO(),
})

export default function Members() {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [tableError, setTableError] = useState('')
  const [actionError, setActionError] = useState('')

  const [form, setForm] = useState(createInitialForm)
  const [editingMember, setEditingMember] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const loadMembers = useCallback(async () => {
    setLoading(true)
    setTableError('')
    try {
      const data = await getMembers()
      setMembers(data)
    } catch (err) {
      setTableError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadMembers()
  }, [loadMembers])

  const resetForm = () => {
    setForm(createInitialForm())
    setEditingMember(null)
  }

  const handleFieldChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setActionError('')

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      membership_date: form.membership_date,
    }

    if (!payload.name || !payload.email || !payload.phone || !payload.membership_date) {
      setActionError('Semua field anggota wajib diisi.')
      return
    }

    setSubmitting(true)
    try {
      if (editingMember) {
        await updateMember(editingMember.id, payload)
      } else {
        await createMember(payload)
      }
      resetForm()
      await loadMembers()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (member) => {
    setActionError('')
    setEditingMember(member)
    setForm({
      name: member.name,
      email: member.email,
      phone: member.phone,
      membership_date: member.membership_date,
    })
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setActionError('')
    try {
      await deleteMember(deleteTarget.id)
      if (editingMember?.id === deleteTarget.id) {
        resetForm()
      }
      setDeleteTarget(null)
      await loadMembers()
    } catch (err) {
      setActionError(err.message)
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    {
      key: 'name',
      label: 'Nama',
      render: (row) => <span className="font-medium text-slate-900">{row.name}</span>,
    },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Telepon' },
    { key: 'membership_date', label: 'Tanggal Bergabung' },
    {
      key: 'actions',
      label: 'Aksi',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleEdit(row)}
            className="min-h-11 rounded-md border border-stone-300 bg-secondary px-3 py-1.5 text-xs font-medium text-main hover:bg-stone-200/70 active:bg-stone-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="min-h-11 rounded-md border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 active:bg-rose-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
          >
            Hapus
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Anggota"
        description="Kelola data anggota perpustakaan. Anggota dengan riwayat transaksi peminjaman tidak dapat dihapus."
      />

      <ErrorAlert message={actionError} onClose={() => setActionError('')} />

      <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-base font-bold text-main">
            {editingMember ? `Edit Anggota: ${editingMember.name}` : 'Tambah Anggota Baru'}
          </h3>
          {editingMember && (
            <button
              type="button"
              onClick={resetForm}
              className="min-h-11 rounded-md px-2 text-xs font-semibold text-main hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main"
            >
              Batal Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <FormInput
            name="name"
            label="Nama Lengkap"
            value={form.name}
            onChange={handleFieldChange}
            placeholder="Nama lengkap anggota"
            required
          />
          <FormInput
            name="email"
            label="Email"
            type="email"
            value={form.email}
            onChange={handleFieldChange}
            placeholder="email@example.com"
            required
          />
          <FormInput
            name="phone"
            label="Telepon"
            value={form.phone}
            onChange={handleFieldChange}
            placeholder="Nomor telepon aktif"
            required
          />
          <FormInput
            name="membership_date"
            label="Tanggal Bergabung"
            type="date"
            value={form.membership_date}
            onChange={handleFieldChange}
            required
          />

          <div className="flex flex-wrap items-end gap-2 md:col-span-2 xl:col-span-4">
            <button
              type="submit"
              disabled={submitting}
              className="min-h-11 rounded-lg bg-main px-4 py-2 text-sm font-semibold text-secondary hover:bg-main-dark active:bg-main-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main disabled:opacity-60"
            >
              {submitting ? 'Menyimpan...' : editingMember ? 'Simpan Perubahan' : 'Tambah Anggota'}
            </button>
            {editingMember && (
              <button
                type="button"
                onClick={resetForm}
                disabled={submitting}
                className="min-h-11 rounded-lg border border-stone-300 bg-secondary px-4 py-2 text-sm font-medium text-slate-700 hover:bg-stone-200/60 active:bg-stone-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main disabled:opacity-60"
              >
                Batal
              </button>
            )}
          </div>
        </form>
      </section>

      <DataTable
        title="Daftar Anggota"
        columns={columns}
        data={members}
        loading={loading}
        loadingMessage="Memuat daftar anggota..."
        error={tableError}
        emptyMessage="Belum ada anggota terdaftar. Gunakan formulir di atas untuk mendaftarkan anggota pertama."
        onRefresh={loadMembers}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus Anggota"
        message={
          deleteTarget
            ? `Yakin ingin menghapus anggota "${deleteTarget.name}"? Penghapusan ditolak jika anggota memiliki riwayat transaksi peminjaman.`
            : ''
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
