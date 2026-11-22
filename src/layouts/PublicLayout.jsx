import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Camera, Globe, Mail, MapPin, Menu, Phone, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Logo from '../components/common/Logo'
import LanguageSelect from '../components/common/LanguageSelect'
import ThemeToggle from '../components/common/ThemeToggle'
import { Avatar } from '../components/common/ui'
import { useAuth } from '../context/useAuth'
import { useFetch } from '../hooks/useFetch'
import adminService from '../services/adminService'

export default function PublicLayout() {
  const { t } = useTranslation()
  const defaultSettings = {
    studioName: t('common.brand'),
    contactEmail: 'hello@everafter.lk',
    contactPhone: '+94 11 234 5678',
    address: t('mock.settings.address'),
    businessHours: t('mock.settings.businessHours'),
  }
  const [scrolled, setScrolled] = useState(false)
  const [menuState, setMenuState] = useState({ open: false, path: '' })
  const location = useLocation()
  const menuOpen = menuState.open && menuState.path === location.pathname
  const toggleMenu = () => setMenuState({ open: !menuOpen, path: location.pathname })
  const navigate = useNavigate()
  const { user, isAuthenticated, isAdmin, logout, authStatus } = useAuth()
  const { data: settings } = useFetch(() => adminService.settings(), 'footer-settings')
  const info = { ...defaultSettings, ...(settings || {}) }
  const [announcementBefore, announcementAfter] = t('common.announcement').split('✦')

  const navLinks = [
    { label: t('nav.home'), to: '/' },
    { label: t('nav.about'), to: '/about' },
    { label: t('nav.services'), to: '/services' },
    { label: t('nav.packages'), to: '/packages' },
    { label: t('nav.venues'), to: '/venues' },
    { label: t('nav.gallery'), to: '/gallery' },
    { label: t('nav.testimonials'), to: '/testimonials' },
    { label: t('nav.contact'), to: '/contact' },
  ]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname])

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <div className="hidden bg-charcoal py-2.5 text-center text-[0.65rem] uppercase tracking-[0.24em] text-white/70 md:block">
        {announcementBefore}<span className="mx-3 text-gold">✦</span>{announcementAfter}
      </div>

      <header className={`sticky top-0 z-50 border-b transition-all duration-300 ${scrolled ? 'border-border bg-surface/95 shadow-sm backdrop-blur-md' : 'border-transparent bg-surface'}`}>
        <div className="container-site flex h-[4.5rem] items-center justify-between gap-6">
          <Logo />

          <nav className="hidden items-center gap-2 2xl:flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `relative py-2 text-[0.7rem] font-semibold uppercase tracking-[0.12em] transition-colors ${
                    isActive ? 'text-gold-dark' : 'text-fg/75 hover:text-gold-dark'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="ms-1 flex items-center gap-1.5 border-s border-border ps-3">
              <ThemeToggle compact />
              <LanguageSelect compact />
            </div>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <div className="hidden items-center gap-3 md:flex">
                <button type="button" onClick={() => navigate(isAdmin ? '/admin' : '/customer')} className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-fg hover:text-gold-dark">
                  <Avatar name={user?.name} size={32} />
                  <span>{isAdmin ? t('nav.dashboard') : t('common.myPortal')}</span>
                </button>
                <button type="button" onClick={logout} disabled={authStatus === 'loading'} className="text-xs text-muted hover:text-rose disabled:opacity-50">{authStatus === 'loading' ? t('auth.logout.loading') : t('common.logout')}</button>
              </div>
            ) : (
              <Link to="/login" className="hidden text-xs font-semibold uppercase tracking-wider text-fg hover:text-gold-dark md:block">
                {t('nav.signIn')}
              </Link>
            )}
            <Link to="/booking" className="btn btn-primary btn-sm hidden sm:inline-flex">
              {t('nav.bookYourDate')} <ArrowRight size={14} />
            </Link>
            <button type="button" className="p-2 text-fg 2xl:hidden" onClick={toggleMenu} aria-label={t('common.toggleMenu')}>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-border bg-surface px-5 py-4 2xl:hidden">
            <nav className="grid gap-1">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) => `rounded px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-surface-alt text-gold-dark' : 'text-fg/80 hover:bg-surface-alt'}`}
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
              <ThemeToggle compact />
              <LanguageSelect compact />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link to="/booking" className="btn btn-primary btn-sm">{t('nav.bookYourDate')}</Link>
              {isAuthenticated ? (
                <>
                  <Link to={isAdmin ? '/admin' : '/customer'} className="btn btn-outline btn-sm">{t('nav.dashboard')}</Link>
                  <button type="button" onClick={logout} disabled={authStatus === 'loading'} className="btn btn-outline btn-sm">{authStatus === 'loading' ? t('auth.logout.loading') : t('common.logout')}</button>
                </>
              ) : (
                <Link to="/login" className="btn btn-outline btn-sm">{t('nav.signIn')}</Link>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-charcoal text-white/70">
        <div className="container-site grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          <div>
            <Logo light />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/55">
              {t('common.footer.tagline')}
            </p>
            <div className="mt-6 flex gap-3">
              {[Camera, Globe].map((Icon, index) => (
                <a key={index} href="#contact" className="flex h-9 w-9 items-center justify-center border border-white/20 text-white/70 transition hover:border-gold hover:text-gold" aria-label={index === 0 ? t('common.social.instagram') : t('common.social.facebook')}>
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-5 text-sm font-semibold uppercase tracking-[0.18em] text-gold">{t('common.footer.explore')}</h4>
            <ul className="space-y-3 text-sm">
              {navLinks.slice(1, 6).map((link) => (
                <li key={link.to}><Link to={link.to} className="transition hover:text-gold">{link.label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-5 text-sm font-semibold uppercase tracking-[0.18em] text-gold">{t('common.footer.more')}</h4>
            <ul className="space-y-3 text-sm">
              {navLinks.slice(6).map((link) => (
                <li key={link.to}><Link to={link.to} className="transition hover:text-gold">{link.label}</Link></li>
              ))}
              <li><Link to="/login" className="transition hover:text-gold">{t('common.footer.clientLogin')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-5 text-sm font-semibold uppercase tracking-[0.18em] text-gold">{t('common.footer.getInTouch')}</h4>
            <ul className="space-y-4 text-sm text-white/60">
              <li className="flex gap-3"><MapPin size={16} className="mt-0.5 shrink-0 text-gold" />{t('common.contact.address', { address: info.address })}</li>
              <li className="flex gap-3"><Phone size={16} className="shrink-0 text-gold" />{t('common.contact.phone', { phone: info.contactPhone })}</li>
              <li className="flex gap-3"><Mail size={16} className="shrink-0 text-gold" />{t('common.contact.email', { email: info.contactEmail })}</li>
            </ul>
            <p className="mt-5 text-xs uppercase tracking-[0.14em] text-white/40">{t('common.contact.hours', { hours: info.businessHours })}</p>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="container-site flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-white/40">
            <p>{t('common.footer.copyright', { year: new Date().getFullYear() })}</p>
            <p>{t('common.footer.crafted')}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
