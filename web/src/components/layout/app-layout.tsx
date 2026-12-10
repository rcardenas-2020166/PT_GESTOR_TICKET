import { Outlet } from '@tanstack/react-router'
import { useState } from 'react'
import { readStorage, writeStorage } from '../../lib/storage'
import { Footer } from './footer'
import { Sidebar } from './sidebar'
import { Topbar } from './topbar'

// Usuario temporal hasta conectar la sesión de Better Auth //
const placeholderUser = { name: 'Usuario Demo', roleLabel: 'Empleado' }

const SIDEBAR_COLLAPSED_KEY = 'sidebar-collapsed'

export function AppLayout() {
  // drawer en móvil //
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  // sidebar comprimido en escritorio (se recuerda entre visitas) //
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(
    () => readStorage(SIDEBAR_COLLAPSED_KEY) === 'true',
  )

  function toggleSidebarCollapsed() {
    const nextValue = !isSidebarCollapsed
    writeStorage(SIDEBAR_COLLAPSED_KEY, String(nextValue))
    setIsSidebarCollapsed(nextValue)
  }

  return (
    <div className="min-h-screen">
      <Sidebar
        isOpen={isSidebarOpen}
        isCollapsed={isSidebarCollapsed}
        onClose={() => setIsSidebarOpen(false)}
        onToggleCollapsed={toggleSidebarCollapsed}
        user={placeholderUser}
      />

      <div
        className={`flex min-h-screen flex-col transition-[padding] duration-300 ${
          isSidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[272px]'
        }`}
      >
        <Topbar onOpenSidebar={() => setIsSidebarOpen(true)} />

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>

        <Footer />
      </div>
    </div>
  )
}
