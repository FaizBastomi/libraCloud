import { useCallback, useEffect, useMemo, useState } from 'react'

import ConfirmModal from '../components/ConfirmModal'
import DataTable from '../components/DataTable'
import ErrorAlert from '../components/ErrorAlert'
import FormInput from '../components/FormInput'
import FormSelect from '../components/FormSelect'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import {
  createBorrowing,
  deleteBorrowing,
  getBooks,
  getBorrowings,
  getMembers,
  returnBorrowing,
  updateBorrowing,
} from '../services/api'

function addDaysISO(baseDate, days) {
  const date = new Date(baseDate)
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

const createInitialForm = () => {
  const today = new Date().toISOString().slice(0, 10)
  return {
    member_id: '',
    book_id: '',
    borrow_date: today,
    due_date: addDaysISO(today, 7),
  }
}

export default function Borrowings() {
  const [borrowings, setBorrowings] = useState([])
  const [books, setBooks] = useState([])
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [tableError, setTableError] = useState('')
  const [actionError, setActionError] = useState('')

  const [form, setForm] = useState(createInitialForm)
  const [editingBorrowing, setEditingBorrowing] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [returningId, setReturningId] = useState(null)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const loadAll = useCallback(async () => {
    setLoading(true)
    setTableError('')
    try {
      const [borrowingList, bookList, memberList] = await Promise.all([
        getBorrowings(),
        getBooks(),
        getMembers(),
      ])
      setBorrowings(borrowingList)
      setBooks(bookList)
      setMembers(memberList)
    } catch (err) {
      setTableError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  const bookMap = useMemo(() => new Map(books.map((b) => [b.id, b])), [books])
  const memberMap = useMemo(() => new Map(members.map((m) => [m.id, m])), [members])

  const memberOptions = useMemo(
    () => members.map((m) => ({ value: String(m.id), label: `${m.name} (${m.email})` })),
    [members]
  )

  const bookOptions = useMemo(
    () =>
      books.map((b) => ({
        value: String(b.id),
        label:
          b.available_copies > 0
            ? `${b.title} (${b.available_copies} tersedia)`
            : `${b.title} (Habis)`,
        disabled: b.available_copies <= 0 && String(b.id) !== form.book_id,
      })),
    [books, form.book_id]
  )

  const resetForm = () => {
    setForm(createInitialForm())
    setEditingBorrowing(null)
  }

  const handleFieldChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setActionError('')

    if (form.due_date < form.borrow_date) {
      setActionError('Tanggal jatuh tempo tidak boleh lebih awal dari tanggal pinjam.')
      return
    }

    setSubmitting(true)
    try {
      if (editingBorrowing) {
        await updateBorrowing(editingBorrowing.id, { due_date: form.due_date })
      } else {
        if (!form.member_id || !form.book_id) {
          setActionError('Pilih anggota dan buku terlebih dahulu.')
          setSubmitting(false)
          return
        }
        await createBorrowing({
          book_id: Number(form.book_id),
          member_id: Number(form.member_id),
          borrow_date: form.borrow_date,
          due_date: form.due_date,
        })
      }
      resetForm()
      await loadAll()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (borrowing) => {
    setActionError('')
    setEditingBorrowing(borrowing)
    setForm({
      member_id: String(borrowing.member_id),
      book_id: String(borrowing.book_id),
      borrow_date: borrowing.borrow_date,
      due_date: borrowing.due_date,
    })
  }

  const handleReturn = async (borrowing) => {
    setActionError('')
    setReturningId(borrowing.id)
    try {
      await returnBorrowing(borrowing.id)
      if (editingBorrowing?.id === borrowing.id) {
        resetForm()
      }
      await loadAll()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setReturningId(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setActionError('')
    try {
      await deleteBorrowing(deleteTarget.id)
      if (editingBorrowing?.id === deleteTarget.id) {
        resetForm()
      }
      setDeleteTarget(null)
      await loadAll()
    } catch (err) {
      setActionError(err.message)
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  const sortedBorrowings = useMemo(
    () => [...borrowings].sort((a, b) => b.id - a.id),
    [borrowings]
  )

  const columns = [
    {
      key: 'book_id',
      label: 'Judul Buku',
      render: (row) => (
        <span className="font-medium text-slate-900">
          {bookMap.get(row.book_id)?.title || `Buku #${row.book_id}`}
        </span>
      ),
    },
    {
      key: 'member_id',
      label: 'Anggota',
      render: (row) => memberMap.get(row.member_id)?.name || `Anggota #${row.member_id}`,
    },
    { key: 'borrow_date', label: 'Tanggal Pinjam' },
    { key: 'due_date', label: 'Jatuh Tempo' },
    {
      key: 'return_date',
      label: 'Tanggal Kembali',
      render: (row) => row.return_date || '-',
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge type={row.status} />,
    },
    {
      key: 'actions',
      label: 'Aksi',
      render: (row) => (
        <div className="flex flex-wrap items-center gap-2">
          {row.status === 'borrowed' && (
            <>
              <button
                type="button"
                onClick={() => handleReturn(row)}
                disabled={returningId === row.id}
                className="min-h-11 rounded-md bg-main px-3 py-1.5 text-xs font-semibold text-secondary hover:bg-main-dark active:bg-main-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main disabled:opacity-60"
              >
                {returningId === row.id ? 'Memproses...' : 'Kembalikan'}
              </button>
              <button
                type="button"
                onClick={() => handleEdit(row)}
                className="min-h-11 rounded-md border border-stone-300 bg-secondary px-3 py-1.5 text-xs font-medium text-main hover:bg-stone-200/70 active:bg-stone-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main"
              >
                Edit
              </button>
            </>
          )}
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
        title="Transaksi Peminjaman"
        description="Catat peminjaman buku, perpanjang jatuh tempo transaksi aktif, dan proses pengembalian buku."
      />

      <ErrorAlert message={actionError} onClose={() => setActionError('')} />

      <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-base font-bold text-main">
            {editingBorrowing
              ? `Ubah Jatuh Tempo Transaksi #${editingBorrowing.id}`
              : 'Buat Peminjaman Baru'}
          </h3>
          {editingBorrowing && (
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
          <FormSelect
            name="member_id"
            label="Anggota"
            value={form.member_id}
            onChange={handleFieldChange}
            options={memberOptions}
            placeholder="Pilih anggota..."
            disabled={Boolean(editingBorrowing)}
            required
          />
          <FormSelect
            name="book_id"
            label="Buku"
            value={form.book_id}
            onChange={handleFieldChange}
            options={bookOptions}
            placeholder="Pilih buku tersedia..."
            disabled={Boolean(editingBorrowing)}
            hint={editingBorrowing ? 'Buku dan anggota tidak dapat diubah setelah dibuat' : undefined}
            required
          />
          <FormInput
            name="borrow_date"
            label="Tanggal Pinjam"
            type="date"
            value={form.borrow_date}
            onChange={handleFieldChange}
            disabled={Boolean(editingBorrowing)}
            required
          />
          <FormInput
            name="due_date"
            label="Jatuh Tempo"
            type="date"
            min={form.borrow_date}
            value={form.due_date}
            onChange={handleFieldChange}
            required
          />

          <div className="flex flex-wrap items-end gap-2 md:col-span-2 xl:col-span-4">
            <button
              type="submit"
              disabled={submitting}
              className="min-h-11 rounded-lg bg-main px-4 py-2 text-sm font-semibold text-secondary hover:bg-main-dark active:bg-main-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main disabled:opacity-60"
            >
              {submitting
                ? 'Menyimpan...'
                : editingBorrowing
                ? 'Simpan Jatuh Tempo'
                : 'Pinjam Buku'}
            </button>
            {editingBorrowing && (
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
        title="Daftar Transaksi Peminjaman"
        columns={columns}
        data={sortedBorrowings}
        loading={loading}
        loadingMessage="Memuat daftar transaksi peminjaman..."
        error={tableError}
        emptyMessage="Belum ada transaksi peminjaman. Gunakan formulir di atas untuk membuat peminjaman pertama."
        onRefresh={loadAll}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus Transaksi Peminjaman"
        message={
          deleteTarget
            ? deleteTarget.status === 'borrowed'
              ? `Transaksi #${deleteTarget.id} masih aktif. Menghapus transaksi ini akan mengembalikan 1 stok buku yang dipinjam.`
              : `Yakin ingin menghapus riwayat transaksi #${deleteTarget.id}?`
            : ''
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
