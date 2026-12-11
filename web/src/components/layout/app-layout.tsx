import { Outlet, useRouteContext, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { authClient } from '@/lib/auth-client'
import { roleLabels } from '@/features/auth/session'
import { readStorage, writeStorage } from '@/lib/storage'
import { Footer } from './footer'
import { Sidebar } from './sidebar'
import { Topbar } from './topbar'

const SIDEBAR_COLLAPSED_KEY = 'sidebar-collapsed'

export function AppLayout() {
  // usuario logeado //
  const { user } = useRouteContext({ from : '/_app' })
  const navigate = useNavigate()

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

  async function handleLogout(){
    await authClient.signOut()
    await navigate({ to: '/login'})
  }

  return (
    <div className="min-h-screen">
      <Sidebar
        isOpen={isSidebarOpen}
        isCollapsed={isSidebarCollapsed}
        onClose={() => setIsSidebarOpen(false)}
        onToggleCollapsed={toggleSidebarCollapsed}
        onLogout={handleLogout}
        user={{ name: user.name, roleLabel: roleLabels[user.role], role : user.role }}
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
