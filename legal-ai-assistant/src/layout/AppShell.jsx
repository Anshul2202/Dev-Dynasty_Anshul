import {
  Bot,
  FilePlus2,
  Files,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Scale,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { IconButton } from '../components/ui'

const navigation = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/chat', label: 'AI Assistant', icon: Bot },
  { to: '/upload', label: 'Document Intelligence', icon: Files },
  { to: '/generate', label: 'Drafting Studio', icon: FilePlus2 },
]

function Sidebar({ collapsed, onToggle, mobile = false, onNavigate }) {
  return (
    <aside
      className={`flex h-full shrink-0 flex-col border-r border-border bg-surface transition-[width] duration-200 ease-ui ${
        collapsed && !mobile ? 'w-[76px]' : 'w-[256px]'
      }`}
    >
      <div className="flex h-[68px] items-center justify-between border-b border-border px-4">
        <Link to="/" onClick={onNavigate} className="flex min-w-0 items-center gap-3 rounded-control focus-visible:outline-offset-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-brand-600 text-white">
            <Scale aria-hidden="true" size={19} />
          </span>
          {(!collapsed || mobile) && (
            <span className="min-w-0">
              <span className="block text-sm font-semibold tracking-tight text-text-primary">LexNode</span>
              <span className="mt-0.5 block text-xs text-text-muted">Legal workspace</span>
            </span>
          )}
        </Link>
        {mobile ? (
          <IconButton label="Close navigation" onClick={onNavigate} className="lg:hidden">
            <X size={18} aria-hidden="true" />
          </IconButton>
        ) : null}
      </div>

      <div className="px-3 pt-5">
        {(!collapsed || mobile) && (
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
            Workspace
          </p>
        )}
        <nav aria-label="Main navigation" className="space-y-1">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onNavigate}
              title={collapsed && !mobile ? label : undefined}
              className={({ isActive }) =>
                `group flex min-h-10 items-center gap-3 rounded-control px-3 text-sm transition-colors duration-150 ${
                  isActive
                    ? 'bg-brand-50 font-medium text-brand-700'
                    : 'text-text-secondary hover:bg-surface-muted hover:text-text-primary'
                } ${collapsed && !mobile ? 'justify-center px-0' : ''}`
              }
            >
              <Icon size={18} aria-hidden="true" className="shrink-0" />
              {(!collapsed || mobile) && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto border-t border-border p-3">
        {!collapsed && !mobile ? (
          <p className="px-2 py-2 text-xs leading-5 text-text-muted">
            Clearer legal work, in one place.
          </p>
        ) : null}
        {!mobile ? (
          <IconButton
            label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={onToggle}
            className="hidden w-full justify-center lg:flex"
          >
            {collapsed ? <PanelLeftOpen size={18} aria-hidden="true" /> : <PanelLeftClose size={18} aria-hidden="true" />}
            {!collapsed ? <span className="ml-2 text-sm">Collapse sidebar</span> : null}
          </IconButton>
        ) : null}
      </div>
    </aside>
  )
}

function AppShell({ children }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const currentPage = navigation.find(({ to, end }) => (end ? location.pathname === to : location.pathname.startsWith(to)))
  const page = currentPage || { label: 'Page not found' }

  useEffect(() => {
    if (!mobileOpen) return undefined
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [mobileOpen])

  return (
    <div className="min-h-screen bg-canvas text-text-primary">
      <div className="flex min-h-screen">
        <div className="sticky top-0 hidden h-screen shrink-0 lg:block">
          <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} />
        </div>

        {mobileOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-slate-950/30"
            />
            <div role="dialog" aria-modal="true" aria-label="Main navigation" className="relative h-full w-[min(84vw,300px)] shadow-popover">
              <Sidebar mobile onNavigate={() => setMobileOpen(false)} />
            </div>
          </div>
        ) : null}

        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-border bg-surface px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <IconButton label="Open navigation" onClick={() => setMobileOpen(true)} className="lg:hidden">
                <Menu size={19} aria-hidden="true" />
              </IconButton>
              <div className="min-w-0">
                <p className="hidden text-xs text-text-muted sm:block">Workspace</p>
                <h1 className="truncate text-base font-semibold tracking-tight text-text-primary">{page.label}</h1>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="hidden h-5 w-px bg-border sm:block" aria-hidden="true" />
              <span className="flex size-8 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700" aria-label="LexNode workspace">
                L
              </span>
            </div>
          </header>

          <main id="main-content" className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-7 sm:px-6 sm:py-8 lg:px-10">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}

export default AppShell
