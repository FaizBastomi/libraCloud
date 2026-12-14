import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import DataTable from '../components/DataTable'
import ErrorAlert from '../components/ErrorAlert'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import { getBooks, getBorrowings, getDashboard, getMembers } from '../services/api'

export default function Dashboard() {
  const navigate = useNavigate()
  const secretClicksRef = useRef(0)
  const secretTimerRef = useRef(null)

  const [summary, setSummary] = useState(null)
  const [borrowings, setBorrowings] = useState([])
  const [books, setBooks] = useState([])
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [dashData, borrowingList, bookList, memberList] = await Promise.all([
        getDashboard(),
        getBorrowings(),
        getBooks(),
        getMembers(),
      ])
      setSummary(dashData)
      setBorrowings(borrowingList)
      setBooks(bookList)
      setMembers(memberList)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    return () => {
      if (secretTimerRef.current) clearTimeout(secretTimerRef.current)
    }
  }, [])

  const handleSecretTitleClick = () => {
    secretClicksRef.current += 1
    if (secretTimerRef.current) clearTimeout(secretTimerRef.current)

    if (secretClicksRef.current >= 5) {
      secretClicksRef.current = 0
      navigate('/team')
      return
    }

    secretTimerRef.current = setTimeout(() => {
      secretClicksRef.current = 0
    }, 1500)
  }

  const bookMap = useMemo(() => new Map(books.map((b) => [b.id, b.title])), [books])
  const memberMap = useMemo(() => new Map(members.map((m) => [m.id, m.name])), [members])

  const recentBorrowings = useMemo(
    () => [...borrowings].sort((a, b) => b.id - a.id).slice(0, 8),
    [borrowings]
  )

  const columns = [
    {
      key: 'book_id',
      label: 'Judul Buku',
      render: (row) => (
        <span className="font-medium text-slate-900">
          {bookMap.get(row.book_id) || `Buku #${row.book_id}`}
        </span>
      ),
    },
    {
      key: 'member_id',
      label: 'Anggota',
      render: (row) => memberMap.get(row.member_id) || `Anggota #${row.member_id}`,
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
  ]

  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        title={
          <span onClick={handleSecretTitleClick} className="select-none">
            Dashboard Perpustakaan
          </span>
        }
        description="Pantau ketersediaan stok buku dan status peminjaman aktif sebelum memproses transaksi baru."
        actions={
          <Link
            to="/borrowings"
            className="inline-flex min-h-11 items-center rounded-lg bg-main px-4 py-2 text-sm font-semibold text-secondary hover:bg-main-dark active:bg-main-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main"
          >
            Kelola Peminjaman
          </Link>
        }
      />

      <ErrorAlert message={error} onClose={() => setError('')} />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Eksemplar Tersedia"
          value={summary?.available_copies ?? 0}
          hint="Total stok siap dipinjam saat ini"
          accent="emerald"
          loading={loading}
        />
        <StatCard
          label="Peminjaman Aktif"
          value={summary?.active_borrowings ?? 0}
          hint="Transaksi menunggu pengembalian"
          accent="amber"
          loading={loading}
        />
        <StatCard
          label="Total Judul Buku"
          value={summary?.total_books ?? 0}
          hint="Jumlah judul di katalog"
          accent="main"
          loading={loading}
        />
        <StatCard
          label="Total Anggota"
          value={summary?.total_members ?? 0}
          hint="Anggota aktif perpustakaan"
          accent="soft"
          loading={loading}
        />
      </div>

      <DataTable
        title="Transaksi Peminjaman Terbaru"
        columns={columns}
        data={recentBorrowings}
        loading={loading}
        loadingMessage="Memuat ringkasan transaksi peminjaman..."
        error={error}
        emptyMessage="Belum ada transaksi peminjaman. Buka halaman Peminjaman untuk mencatat transaksi pertama."
        onRefresh={loadData}
      />
    </div>
  )
}
