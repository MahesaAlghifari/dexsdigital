import { useEffect, useRef, useState } from 'react'
import { Outlet, ScrollRestoration, useLoaderData, useLocation } from 'react-router'
import { SITE_SETTINGS } from '@/data/site'
import { syncRobotsMeta } from '@/hooks/usePageMeta'
import { localizeSiteSettings, useLanguage } from '@/i18n'
import type { SiteSettings } from '@/types'
import { Footer } from './Footer'
import { Header } from './Header'
import { SkipLink } from './SkipLink'
import { ScrollToTopButton } from '@/components/ui/ScrollToTopButton'
import { WhatsAppButton } from '@/components/ui/WhatsAppButton'
import { CustomCursor } from '@/components/ui/CustomCursor'

export function RootLayout() {
  const rawSettings = (useLoaderData() as SiteSettings | undefined) ?? SITE_SETTINGS
  const { lang } = useLanguage()
  const settings = localizeSiteSettings(rawSettings, lang)
  const [menuOpen, setMenuOpen] = useState(false)
  const toggleButtonRef = useRef<HTMLButtonElement>(null)
  const { pathname } = useLocation()

  useEffect(() => {
    syncRobotsMeta(!(settings.robotsIndex ?? false))
  }, [settings.robotsIndex])

  return (
    <>
      <CustomCursor />
      <SkipLink />
      <Header settings={settings} menuOpen={menuOpen} setMenuOpen={setMenuOpen} toggleButtonRef={toggleButtonRef} />
      <main id="main-content" tabIndex={-1} key={pathname} className="page-enter" inert={menuOpen}>
        <Outlet />
      </main>
      <Footer settings={settings} inert={menuOpen} />
      <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2.5 sm:right-6 sm:bottom-6">
        <ScrollToTopButton hidden={menuOpen} stacked />
        <WhatsAppButton
          whatsappNumber={settings.whatsappNumber}
          whatsappMessage={settings.whatsappMessage}
          hidden={menuOpen}
        />
      </div>
      <ScrollRestoration />
    </>
  )
}
