import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  BadgeCheck,
  Bell,
  CalendarDays,
  ChevronLeft,
  CreditCard,
  GalleryVerticalEnd,
  HelpCircle,
  Image,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareHeart,
  Package,
  Search,
  Settings,
  Store,
  Ticket,
  Users,
  UserCog,
  X,
} from 'lucide-react'
import Logo from '../components/common/Logo'
import LanguageSelect from '../components/common/LanguageSelect'
import ThemeToggle from '../components/common/ThemeToggle'
import { Avatar } from '../components/common/ui'
import { useAuth } from '../context/useAuth'

const groups = [
  {
    labelKey: 'nav.admin.workspace',
    items: [
      { to: '/admin', labelKey: 'nav.admin.dashboard', icon: LayoutDashboard, end: true },
      { to: '/admin/bookings', labelKey: 'nav.admin.bookings', icon: Ticket },
      { to: '/admin/customers', labelKey: 'nav.admin.customers', icon: Users },
    ],
  },
  {
    labelKey: 'nav.admin.catalog',
    items: [
      { to: '/admin/packages', labelKey: 'nav.admin.packages', icon: Package },
      { to: '/admin/services', labelKey: 'nav.admin.services', icon: BadgeCheck },
      { to: '/admin/venues', labelKey: 'nav.admin.venues', icon: Store },
      { to: '/admin/vendors', labelKey: 'nav.admin.vendors', icon: UserCog },
    ],
  },
  {
    labelKey: 'nav.admin.operations',
    items: [
      { to: '/admin/schedules', labelKey: 'nav.admin.schedules', icon: CalendarDays },
      { to: '/admin/payments', labelKey: 'nav.admin.payments', icon: CreditCard },
      { to: '/admin/gallery', labelKey: 'nav.admin.gallery', icon: Image },
      { to: '/admin/testimonials', labelKey: 'nav.admin.testimonials', icon: MessageSquareHeart },
    ],
  },
  {
    labelKey: 'nav.admin.system',
    items: [
      { to: '/admin/reports', labelKey: 'nav.admin.reports', icon: GalleryVerticalEnd },
      { to: '/admin/users', labelKey: 'nav.admin.users', icon: Settings },
      { to: '/admin/settings', labelKey: 'nav.admin.settings', icon: HelpCircle },
    ],
  },
]

const roleLabel = (t, role) => {
  if (!role) return t('common.emptyValue')
  return t(`admin.users.roles.${String(role).toLowerCase()}`, { defaultValue: role })
}

export default function AdminLayout() {
  const { t } = useTranslation()
  const [menuState, setMenuState] = useState({ open: false, path: '' })
  const [collapsed, setCollapsed] = useState(false)
  const [search, setSearch] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout, authStatus } = useAuth()
  const mobileOpen = menuState.open && menuState.path === location.pathname
  const setMobileOpen = (value) => setMenuState({ open: value, path: location.pathname })

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname])

  const current = groups.flatMap((group) => group.items).find(
    (item) => (item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)),
  )

  const onSearch = (event) => {
    if (event.key === 'Enter' && search.trim()) {
      navigate(`/admin/bookings?search=${encodeURIComponent(search.trim())}`)
    }
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-charcoal text-white/70">
      <div className={`flex h-20 items-center border-b border-white/10 ${collapsed ? 'justify-center px-2' : 'justify-between px-5'}`}>
        {!collapsed && <Logo light compact to="/admin" />}
        <button type="button" onClick={() => setCollapsed((value) => !value)} className="hidden p-1.5 text-white/60 transition hover:text-gold lg:block" aria-label={t('common.aria.toggleSidebar')}>
          <ChevronLeft size={18} className={`transition-transform ${collapsed ? 'rotate-180' : ''}`} />
        </button>
        <button type="button" onClick={() => setMobileOpen(false)} className="p-1.5 text-white/60 lg:hidden" aria-label={t('common.aria.closeSidebar')}>
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        {groups.map((group) => (
          <div key={group.labelKey} className="mb-6">
            {!collapsed && <p className="mb-2 px-3 text-[0.58rem] font-semibold uppercase tracking-[0.22em] text-white/35">{t(group.labelKey)}</p>}
            <div className="flex flex-col gap-0.5">
              {group.items.map(({ to, labelKey, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  title={collapsed ? t(labelKey) : undefined}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-sm px-3 py-2.5 text-[0.82rem] transition ${
                      isActive ? 'bg-gold/15 font-semibold text-gold' : 'hover:bg-white/5 hover:text-white'
                    } ${collapsed ? 'justify-center' : ''}`
                  }
                >
                  <Icon size={17} strokeWidth={1.6} className="shrink-0" />
                  {!collapsed && <span className="truncate">{t(labelKey)}</span>}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10 p-3">
        <button type="button" onClick={logout} disabled={authStatus === 'loading'} className={`flex w-full items-center gap-3 rounded-sm px-3 py-2.5 text-sm text-white/60 transition hover:bg-white/5 hover:text-rose disabled:opacity-50 ${collapsed ? 'justify-center' : ''}`}>
          <LogOut size={17} strokeWidth={1.6} />
          {!collapsed && (authStatus === 'loading' ? t('auth.logout.loading') : t('common.logout'))}
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-surface-alt">
      {mobileOpen && <button type="button" aria-label={t('common.aria.closeSidebar')} className="fixed inset-0 z-30 bg-charcoal/50 lg:hidden" onClick={() => setMobileOpen(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-40 transition-all duration-300 lg:translate-x-0 ${collapsed ? 'w-[4.5rem]' : 'w-64'} ${mobileOpen ? 'translate-x-0 w-64' : '-translate-x-full'}`}>
        {sidebar}
      </aside>

      <div className={`transition-all duration-300 ${collapsed ? 'lg:pl-[4.5rem]' : 'lg:pl-64'}`}>
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between gap-2 border-b border-border bg-surface px-4 sm:gap-4 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" className="text-fg lg:hidden" onClick={() => setMobileOpen(true)} aria-label={t('common.aria.openMenu')}><Menu size={22} /></button>
            <div className="min-w-0">
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.22em] text-gold-dark">{t('common.administration')}</p>
              <h1 className="truncate text-xl leading-tight md:text-2xl">{current ? t(current.labelKey) : t('nav.admin.dashboard')}</h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={15} />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={onSearch}
                placeholder={t('admin.layout.searchBookingsPlaceholder')}
                aria-label={t('admin.layout.searchBookingsPlaceholder')}
                className="field-input w-56 pl-9"
              />
            </div>
            <ThemeToggle compact />
            <LanguageSelect compact />
            <button type="button" onClick={() => navigate('/admin/bookings')} className="relative rounded-full p-2 text-muted transition hover:bg-surface-alt hover:text-fg" aria-label={t('admin.layout.notifications')}>
              <Bell size={18} />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose" />
            </button>
            <div className="hidden items-center gap-2.5 border-l border-border pl-4 sm:flex">
              <Avatar name={user?.name} size={34} />
              <div className="hidden leading-tight lg:block">
                <p className="text-xs font-semibold text-fg">{user?.name || t('common.emptyValue')}</p>
                <p className="text-[0.65rem] text-muted">{roleLabel(t, user?.role)}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] px-4 py-7 sm:px-7">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
