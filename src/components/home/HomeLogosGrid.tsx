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
  'shopify',
  'wordpress',
  'meta-ads',
  'google-ads',
  'tiktok-ads',
  'ga4',
]

export function HomeLogosGrid() {
  return (
    <div
      aria-label="Technology and Marketing Stack"
      className="bg-white py-12 sm:py-16 lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:py-12"
    >
      <div className="shell">
        <div className="grid grid-cols-2 items-center justify-items-center gap-x-6 gap-y-7 sm:grid-cols-4 sm:gap-x-8 sm:gap-y-10">
          {STACK_GRID_KEYS.map((key) => {
            const item = getStackItem(key)
            if (!item) return null

            return (
              <div
                key={item.key}
                className="group flex max-w-full items-center justify-center gap-2.5 px-2 py-1.5 sm:gap-3"
              >
                <StackLogoIcon
                  stackKey={item.key}
                  className="h-8 w-8 shrink-0 grayscale opacity-75 transition duration-200 group-hover:grayscale-0 group-hover:opacity-100 sm:h-10 sm:w-10"
                />
                <span className="font-display text-sm leading-tight font-extrabold tracking-[-0.01em] text-navy/80 transition-colors group-hover:text-navy sm:text-base lg:text-lg sm:whitespace-nowrap">
                  {item.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
