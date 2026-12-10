import { type RefObject, useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import dexsLogo from '@/assets/logo-dexs.png'
import { type SiteLang, useLanguage } from '@/i18n'
import type { SiteSettings } from '@/types'
import { ArrowIcon } from '@/components/ui/ArrowIcon'

interface HeaderProps {
  settings: SiteSettings
  menuOpen: boolean
  setMenuOpen: (open: boolean | ((prev: boolean) => boolean)) => void
  toggleButtonRef: RefObject<HTMLButtonElement | null>
}

function LanguageSwitchToggle({
  lang,
  onSelect,
  ariaLabel,
  inTitle,
  engTitle,
  compact = false,
  className = '',
}: {
  lang: SiteLang
  onSelect: (next: SiteLang) => void
  ariaLabel: string
  inTitle: string
  engTitle: string
  compact?: boolean
  className?: string
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`inline-flex items-stretch divide-x-2 divide-navy rounded-none border-2 border-navy bg-white ${
        compact ? 'min-h-9' : 'min-h-11'
      } ${className}`}
    >
      {(['IN', 'ENG'] as const).map((code) => {
        const isActive = lang === code
        return (
          <button
            key={code}
            type="button"
            onClick={() => onSelect(code)}
            aria-pressed={isActive}
            title={code === 'IN' ? inTitle : engTitle}
            className={`font-display font-bold tracking-[0.1em] uppercase transition-colors ${
              compact ? 'px-2.5 text-[11px] sm:px-3 sm:text-xs' : 'px-3 text-xs'
            } ${
              isActive ? 'bg-navy text-white' : 'bg-white text-navy hover:bg-soft hover:text-blue'
            }`}
          >
            {code}
          </button>
        )
      })}
    </div>
  )
}

export function Header({ settings, menuOpen, setMenuOpen, toggleButtonRef }: HeaderProps) {
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const { lang, setLang, t } = useLanguage()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname, setMenuOpen])

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 64rem)')
    const onResize = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false)
    }
    mq.addEventListener('change', onResize)
    return () => mq.removeEventListener('change', onResize)
  }, [setMenuOpen])

  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen)
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false)
        toggleButtonRef.current?.focus()
      }
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.classList.remove('menu-open')
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [menuOpen, setMenuOpen, toggleButtonRef])

  return (
    <header
      className={`sticky top-0 z-50 h-16 border-b border-navy/9 bg-white transition-shadow duration-300 sm:h-20 ${
        scrolled ? 'shadow-[0_10px_30px_rgba(17,24,39,0.06)]' : ''
      }`}
    >
      <div className="shell relative z-2 flex h-full items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center lg:justify-self-start"
          onClick={() => setMenuOpen(false)}
        >
          <img
            src={dexsLogo}
            alt={settings.siteName || 'DEXS Digital'}
            className="h-10 w-auto object-contain sm:h-12 md:h-14"
          />
        </Link>

        <nav
          id="main-navigation"
          aria-label={t.chrome.navMainAria}
          className={`fixed top-16 right-0 z-2 flex h-[calc(100svh-64px)] w-[min(430px,86vw)] flex-col items-stretch justify-start gap-0 overflow-y-auto overscroll-contain bg-white px-6 pt-6 pb-8 shadow-[-24px_30px_60px_rgba(17,24,39,0.1)] transition-[transform,visibility] duration-300 ease-out sm:top-20 sm:h-[calc(100svh-80px)] sm:px-10 sm:pt-9 sm:pb-11 lg:static lg:flex lg:h-auto lg:w-auto lg:translate-x-0 lg:visible lg:flex-row lg:items-center lg:justify-self-center lg:gap-1.5 lg:overflow-visible lg:bg-transparent lg:p-0 lg:shadow-none xl:gap-2.5 ${
            menuOpen ? 'translate-x-0 visible' : 'translate-x-full invisible lg:translate-x-0 lg:visible'
          }`}
        >
          {settings.navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `nav-link flex items-center whitespace-nowrap border-b border-line py-4 font-display text-[21px] leading-[1.2] font-semibold tracking-[-0.035em] transition-colors sm:py-[22px] sm:text-[25px] lg:border-0 lg:px-3.5 lg:py-2.5 lg:font-display lg:text-[15px] lg:leading-none lg:font-bold lg:tracking-[-0.015em] xl:px-4.5 xl:text-[16px] ${
                  isActive
                    ? 'active text-blue lg:bg-soft/75 lg:text-blue lg:hover:bg-blue lg:hover:text-white'
                    : 'text-navy hover:bg-ice hover:text-blue lg:hover:bg-blue lg:hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="mt-6 flex flex-col gap-3 sm:mt-8 lg:hidden">
            <Link
              to="/contact"
              className="inline-flex min-h-[54px] items-center justify-between gap-2.5 rounded-none bg-blue px-6 py-3 font-display text-xs font-bold tracking-[0.12em] whitespace-nowrap text-white uppercase transition-colors hover:bg-navy"
              onClick={() => setMenuOpen(false)}
            >
              <span>{settings.headerCtaLabel?.trim() || t.chrome.letsTalk}</span>
              <ArrowIcon />
            </Link>
          </div>
        </nav>

        <div className="hidden items-center gap-2.5 lg:inline-flex lg:justify-self-end">
          <LanguageSwitchToggle
            lang={lang}
            onSelect={setLang}
            ariaLabel={t.chrome.langSwitchAria}
            inTitle={t.chrome.langInTitle}
            engTitle={t.chrome.langEngTitle}
          />
          <Link
            to="/contact"
            className="inline-flex min-h-11 items-center justify-center gap-2.5 rounded-none bg-blue px-5 py-3 font-display text-xs font-bold tracking-[0.12em] whitespace-nowrap text-white uppercase transition-colors hover:bg-navy xl:px-6"
            onClick={() => setMenuOpen(false)}
          >
            <span>{settings.headerCtaLabel?.trim() || t.chrome.letsTalk}</span>
            <ArrowIcon />
          </Link>
        </div>

        <div className="z-3 flex items-center gap-2 lg:hidden">
          <LanguageSwitchToggle
            lang={lang}
            onSelect={setLang}
            ariaLabel={t.chrome.langSwitchAria}
            inTitle={t.chrome.langInTitle}
            engTitle={t.chrome.langEngTitle}
            compact
          />
          <button
            ref={toggleButtonRef}
            type="button"
            className={`menu-toggle ${menuOpen ? 'active' : ''}`}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            aria-label={menuOpen ? t.chrome.closeMenuAria : t.chrome.openMenuAria}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <button
        type="button"
        className={`fixed inset-0 top-16 z-1 bg-navy/22 transition-[opacity,visibility] duration-300 sm:top-20 lg:hidden ${
          menuOpen ? 'visible opacity-100' : 'invisible opacity-0 pointer-events-none'
        }`}
        onClick={() => setMenuOpen(false)}
        aria-label={t.chrome.closeMenuAria}
        aria-hidden={!menuOpen}
        tabIndex={menuOpen ? 0 : -1}
      />
    </header>
  )
}
