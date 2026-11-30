import { Link } from 'react-router-dom'

import BrandLogo from './BrandLogo'

export default function Navbar({ sidebarOpen = false, menuButtonRef, onMenuClick }) {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-stone-200 bg-secondary px-4 sm:h-16 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onMenuClick}
          aria-expanded={sidebarOpen}
          aria-controls="main-sidebar"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-main hover:bg-stone-100 active:bg-stone-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main lg:hidden"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <span>Menu</span>
        </button>

        <Link
          to="/"
          className="inline-flex items-center gap-2 font-heading text-lg font-bold tracking-tight text-main focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main"
        >
          <BrandLogo variant="mark" size={24} className="text-main lg:hidden" />
          <span>LibraCloud</span>
        </Link>
      </div>

      <span className="hidden text-xs font-medium text-slate-600 sm:inline">
        Manajemen Perpustakaan
      </span>
    </header>
  )
}
