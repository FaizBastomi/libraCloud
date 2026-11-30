import { useCallback, useEffect, useState } from 'react'

import ConfirmModal from '../components/ConfirmModal'
import DataTable from '../components/DataTable'
import ErrorAlert from '../components/ErrorAlert'
import FormInput from '../components/FormInput'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import { createBook, deleteBook, getBooks, updateBook } from '../services/api'

const INITIAL_FORM = {
  title: '',
  author: '',
  category: '',
  isbn: '',
  total_copies: '1',
}

export default function Books() {
  const [books, setBooks] = useState([])
  const [search, setSearch] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [tableError, setTableError] = useState('')
  const [actionError, setActionError] = useState('')

  const [form, setForm] = useState(INITIAL_FORM)
  const [editingBook, setEditingBook] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const loadBooks = useCallback(async (query = '') => {
    setLoading(true)
    setTableError('')
    try {
      const data = await getBooks(query)
      setBooks(data)
    } catch (err) {
      setTableError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadBooks(appliedSearch)
  }, [loadBooks, appliedSearch])

  const resetForm = () => {
    setForm(INITIAL_FORM)
    setEditingBook(null)
  }

  const handleFieldChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    setAppliedSearch(search)
  }

  const handleClearSearch = () => {
    setSearch('')
    setAppliedSearch('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setActionError('')

    const totalCopies = Number(form.total_copies)
    if (!Number.isInteger(totalCopies) || totalCopies < 0) {
      setActionError('Total stok harus berupa bilangan bulat minimal 0.')
      return
    }

    const payload = {
      title: form.title.trim(),
      author: form.author.trim(),
      category: form.category.trim(),
      isbn: form.isbn.trim(),
      total_copies: totalCopies,
    }

    if (!payload.title || !payload.author || !payload.category || !payload.isbn) {
      setActionError('Semua field buku wajib diisi.')
      return
    }

    setSubmitting(true)
    try {
      if (editingBook) {
        await updateBook(editingBook.id, payload)
      } else {
        await createBook(payload)
      }
      resetForm()
      await loadBooks(appliedSearch)
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (book) => {
    setActionError('')
    setEditingBook(book)
    setForm({
      title: book.title,
      author: book.author,
      category: book.category,
      isbn: book.isbn,
      total_copies: String(book.total_copies),
    })
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setActionError('')
    try {
      await deleteBook(deleteTarget.id)
      if (editingBook?.id === deleteTarget.id) {
        resetForm()
      }
      setDeleteTarget(null)
      await loadBooks(appliedSearch)
    } catch (err) {
      setActionError(err.message)
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    {
      key: 'title',
      label: 'Judul',
      render: (row) => <span className="font-medium text-slate-900">{row.title}</span>,
    },
    { key: 'author', label: 'Penulis' },
    { key: 'category', label: 'Kategori' },
    {
      key: 'isbn',
      label: 'ISBN',
      render: (row) => <span className="font-mono text-xs text-slate-700">{row.isbn}</span>,
    },
    { key: 'total_copies', label: 'Total Stok' },
    {
      key: 'available_copies',
      label: 'Stok Tersedia',
      render: (row) => <StatusBadge type="stock" count={row.available_copies} />,
    },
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
        title="Manajemen Buku"
        description="Kelola katalog buku perpustakaan. Buku dengan riwayat transaksi peminjaman tidak dapat dihapus."
      />

      <ErrorAlert message={actionError} onClose={() => setActionError('')} />

      <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-base font-bold text-main">
            {editingBook ? `Edit Buku: ${editingBook.title}` : 'Tambah Buku Baru'}
          </h3>
          {editingBook && (
            <button
              type="button"
              onClick={resetForm}
              className="min-h-11 rounded-md px-2 text-xs font-semibold text-main hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main"
            >
              Batal Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <FormInput
            name="title"
            label="Judul"
            value={form.title}
            onChange={handleFieldChange}
            placeholder="Judul buku"
            required
          />
          <FormInput
            name="author"
            label="Penulis"
            value={form.author}
            onChange={handleFieldChange}
            placeholder="Nama penulis"
            required
          />
          <FormInput
            name="category"
            label="Kategori"
            value={form.category}
            onChange={handleFieldChange}
            placeholder="Kategori buku"
            required
          />
          <FormInput
            name="isbn"
            label="ISBN"
            value={form.isbn}
            onChange={handleFieldChange}
            placeholder="Nomor ISBN"
            required
          />
          <FormInput
            name="total_copies"
            label="Total Stok"
            type="number"
            min={0}
            value={form.total_copies}
            onChange={handleFieldChange}
            hint={editingBook ? 'Stok tersedia dihitung otomatis oleh server' : undefined}
            required
          />

          <div className="flex flex-wrap items-end gap-2 md:col-span-2 lg:col-span-3 xl:col-span-5">
            <button
              type="submit"
              disabled={submitting}
              className="min-h-11 rounded-lg bg-main px-4 py-2 text-sm font-semibold text-secondary hover:bg-main-dark active:bg-main-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main disabled:opacity-60"
            >
              {submitting ? 'Menyimpan...' : editingBook ? 'Simpan Perubahan' : 'Tambah Buku'}
            </button>
            {editingBook && (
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
        title="Daftar Buku"
        columns={columns}
        data={books}
        loading={loading}
        loadingMessage="Memuat katalog buku..."
        error={tableError}
        emptyMessage={
          appliedSearch
            ? `Tidak ada buku yang cocok dengan "${appliedSearch}". Ubah kata kunci atau klik Reset.`
            : 'Belum ada buku di katalog. Gunakan formulir di atas untuk menambahkan buku pertama.'
        }
        onRefresh={() => loadBooks(appliedSearch)}
        toolbar={
          <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-2">
            <label htmlFor="book-search" className="sr-only">
              Cari buku
            </label>
            <input
              id="book-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari judul, penulis, kategori..."
              className="min-h-11 w-full rounded-lg border border-stone-300 bg-secondary/50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-600 focus:border-main focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-main sm:w-64"
            />
            <button
              type="submit"
              className="min-h-11 rounded-lg bg-main px-3.5 py-2 text-xs font-semibold text-secondary hover:bg-main-dark active:bg-main-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main"
            >
              Cari
            </button>
            {appliedSearch && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="min-h-11 rounded-lg border border-stone-300 bg-secondary px-3 py-2 text-xs font-medium text-slate-700 hover:bg-stone-200/60 active:bg-stone-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main"
              >
                Reset
              </button>
            )}
          </form>
        }
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus Buku"
        message={
          deleteTarget
            ? `Yakin ingin menghapus buku "${deleteTarget.title}"? Penghapusan ditolak jika buku memiliki riwayat transaksi peminjaman.`
            : ''
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
