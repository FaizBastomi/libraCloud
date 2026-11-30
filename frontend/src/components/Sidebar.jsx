import { useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'

import BrandLogo from './BrandLogo'

const NAV_ITEMS = [
  {
    to: '/',
    label: 'Dashboard',
    icon: (
      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13h8V3H3v10zm10 8h8V11h-8v10zM3 21h8v-6H3v6zm10-10h8V3h-8v8z" />
      </svg>
    ),
  },
  {
    to: '/books',
    label: 'Buku',
    icon: (
      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5V6.5A2.5 2.5 0 0 1 6.5 4H20v16H6.5A2.5 2.5 0 0 1 4 19.5z" />
      </svg>
    ),
  },
  {
    to: '/members',
    label: 'Anggota',
    icon: (
      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm14 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    to: '/borrowings',
    label: 'Peminjaman',
    icon: (
      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z" />
      </svg>
    ),
  },
]

export default function Sidebar({ isOpen, onClose, returnFocusRef }) {
  const closeButtonRef = useRef(null)

  const handleClose = () => {
    onClose()
    requestAnimationFrame(() => returnFocusRef?.current?.focus())
  }

  useEffect(() => {
    if (!isOpen) return undefined
    closeButtonRef.current?.focus()
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') handleClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
          onClick={handleClose}
          aria-hidden="true"
        />
      )}

      <aside
        id="main-sidebar"
        aria-label="Navigasi utama"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-stone-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-stone-200 px-5 sm:h-16">
          <div className="flex items-center gap-2.5">
            <BrandLogo variant="tile" size={36} />
            <div>
              <p className="font-heading text-sm font-bold text-main">LibraCloud</p>
              <p className="text-xs text-slate-600">Sistem Perpustakaan</p>
            </div>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-slate-600 hover:bg-secondary active:bg-stone-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main lg:hidden"
            aria-label="Tutup menu navigasi"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <nav className="flex-1 p-3" aria-label="Daftar menu">
          <p className="px-3 pb-2 text-xs font-semibold text-slate-600">Menu Utama</p>
          <div className="space-y-1.5">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main ${
                    isActive
                      ? 'border-l-4 border-secondary/90 bg-main font-semibold text-secondary'
                      : 'font-medium text-slate-700 hover:bg-secondary hover:text-main active:bg-stone-200/70'
                  }`
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        </nav>

        <div className="m-3 rounded-lg border border-stone-200 bg-secondary p-3.5">
          <p className="text-xs leading-relaxed text-slate-700">
            Data disimpan di memori server (in-memory). Perubahan kembali ke data awal saat server dimulai ulang.
          </p>
        </div>
      </aside>
    </>
  )
}
