import { useRef, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'

import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Books from './pages/Books'
import Borrowings from './pages/Borrowings'
import Dashboard from './pages/Dashboard'
import Members from './pages/Members'
import TeamProfile from './pages/TeamProfile'

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const menuButtonRef = useRef(null)

  return (
    <div className="flex min-h-screen bg-secondary">
      <a href="#main-content" className="skip-link">
        Lewati ke konten utama
      </a>

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        returnFocusRef={menuButtonRef}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          sidebarOpen={sidebarOpen}
          menuButtonRef={menuButtonRef}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="w-full flex-1 p-4 sm:p-6 focus:outline-none"
        >
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/books" element={<Books />} />
            <Route path="/members" element={<Members />} />
            <Route path="/borrowings" element={<Borrowings />} />
            <Route path="/team" element={<TeamProfile />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
