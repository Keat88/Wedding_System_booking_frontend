import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  CalendarDays,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Ticket,
  UserRound,
  X,
} from 'lucide-react'
import Logo from '../components/common/Logo'
import LanguageSelect from '../components/common/LanguageSelect'
import ThemeToggle from '../components/common/ThemeToggle'
import { Avatar } from '../components/common/ui'
import { useAuth } from '../context/useAuth'

const links = [
  { to: '/customer', labelKey: 'nav.customer.overview', icon: LayoutDashboard, end: true },
  { to: '/customer/bookings', labelKey: 'nav.customer.bookings', icon: Ticket },
  { to: '/customer/payments', labelKey: 'nav.customer.payments', icon: CreditCard },
  { to: '/customer/schedule', labelKey: 'nav.customer.schedule', icon: CalendarDays },
  { to: '/customer/checklist', labelKey: 'nav.customer.checklist', icon: ClipboardList },
  { to: '/customer/notifications', labelKey: 'nav.customer.notifications', icon: Bell },
  { to: '/customer/profile', labelKey: 'nav.customer.profile', icon: UserRound },
]

const titles = {
  '/customer': 'customer.overview.documentTitle',
  '/customer/bookings': 'nav.customer.bookings',
  '/customer/payments': 'nav.customer.payments',
  '/customer/schedule': 'nav.customer.schedule',
  '/customer/checklist': 'nav.customer.checklist',
  '/customer/notifications': 'nav.customer.notifications',
  '/customer/profile': 'nav.customer.profile',
}

export default function CustomerLayout() {
  const { t } = useTranslation()
  const [menuState, setMenuState] = useState({ open: false, path: '' })
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout, authStatus } = useAuth()
  const open = menuState.open && menuState.path === location.pathname
  const setOpen = (value) => setMenuState({ open: value, path: location.pathname })

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname])

  const titleKey = titles[location.pathname]
    || (location.pathname.startsWith('/customer/booking') ? 'customer.bookings.details.documentTitle' : 'common.myPortal')
  const title = t(titleKey)

  const nav = (
    <nav className="flex flex-col gap-1">
      {links.map(({ to, labelKey, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-sm px-4 py-3 text-sm transition ${
              isActive ? 'bg-gold-light/30 font-semibold text-gold-dark dark:bg-gold/15' : 'text-fg/65 hover:bg-surface-alt hover:text-fg'
            }`
          }
        >
          <Icon size={17} strokeWidth={1.6} /> {t(labelKey)}
        </NavLink>
      ))}
    </nav>
  )

  return (
    <div className="min-h-screen bg-surface-alt">
      {open && <button type="button" aria-label={t('common.aria.closeSidebar')} className="fixed inset-0 z-30 bg-overlay lg:hidden" onClick={() => setOpen(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-surface transition-transform duration-300 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-20 items-center justify-between border-b border-border px-5">
          <Logo compact to="/customer" />
          <button type="button" className="text-muted lg:hidden" onClick={() => setOpen(false)} aria-label={t('common.aria.closeMenu')}><X size={20} /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-6">
          <p className="mb-3 px-4 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-muted">{t('common.portalLabel')}</p>
          {nav}
        </div>
        <div className="border-t border-border p-3">
          <button type="button" onClick={logout} disabled={authStatus === 'loading'} className="flex w-full items-center gap-3 rounded-sm px-4 py-3 text-sm text-muted transition hover:bg-surface-alt hover:text-rose disabled:opacity-50">
            <LogOut size={17} strokeWidth={1.6} /> {authStatus === 'loading' ? t('auth.logout.loading') : t('common.logout')}
          </button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between gap-4 border-b border-border bg-surface/95 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3">
            <button type="button" className="text-fg lg:hidden" onClick={() => setOpen(true)} aria-label={t('common.aria.openMenu')}><Menu size={22} /></button>
            <div>
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.22em] text-gold-dark">{t('common.portalLabel')}</p>
              <h1 className="text-xl leading-tight md:text-2xl">{title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-3">
            <div className="hidden items-center gap-2 lg:flex">
              <ThemeToggle />
              <LanguageSelect />
            </div>
            <div className="flex items-center gap-1.5 lg:hidden">
              <ThemeToggle compact />
              <LanguageSelect compact />
            </div>
            <button type="button" onClick={() => navigate('/customer/notifications')} className="relative rounded-full p-2 text-muted transition hover:bg-surface-alt hover:text-fg" aria-label={t('common.aria.notifications')}>
              <Bell size={18} />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose" />
            </button>
            <div className="hidden items-center gap-2.5 border-l border-border pl-4 sm:flex">
              <Avatar name={user?.name} size={34} />
              <div className="leading-tight">
                <p className="text-xs font-semibold text-fg">{user?.name}</p>
                <p className="text-[0.65rem] text-muted">{user?.email}</p>
              </div>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-7 sm:px-7">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
