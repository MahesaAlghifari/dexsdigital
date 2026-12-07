import type { ProjectStackKey } from '@/types'
import { getStackItem, StackLogoIcon } from '@/components/work/StackLogoRegistry'

const STACK_GRID_KEYS: ProjectStackKey[] = [
  'react',
  'nextjs',
  'typescript',
  'tailwindcss',
  'vite',
  'supabase',
  'postgresql',
  'vercel',
  'cloudflare',
  'figma',
  'webflow',
  'shopify',
  'meta-ads',
  'google-ads',
  'tiktok-ads',
  'youtube-ads',
  'ga4',
  'gtm',
  'looker-studio',
  'hubspot',
]

export function HomeLogosGrid() {
  return (
    <section aria-label="Technology and Marketing Stack" className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="shell">
        <div className="grid grid-cols-2 items-center justify-items-center gap-x-6 gap-y-10 sm:grid-cols-3 sm:gap-x-8 sm:gap-y-12 lg:grid-cols-4">
          {STACK_GRID_KEYS.map((key) => {
            const item = getStackItem(key)
            if (!item) return null

            return (
              <div
                key={item.key}
                className="flex max-w-full items-center justify-center gap-2.5 px-2 py-2 opacity-80 transition duration-200 hover:opacity-100 sm:gap-3"
              >
                <StackLogoIcon stackKey={item.key} className="h-7 w-7 shrink-0 sm:h-9 sm:w-9" />
                <span className="font-display text-[13px] leading-tight font-bold tracking-[-0.01em] text-navy sm:text-base sm:whitespace-nowrap">
                  {item.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
