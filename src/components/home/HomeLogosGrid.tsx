import { resolveMediaUrl } from '@/utils/mediaUrl'

interface ClientLogoItem {
  name: string
  logoUrl: string
  framed?: boolean
}

const CLIENT_LOGOS: ClientLogoItem[] = [
  { name: 'PT Alexandra Garmindo Perkasa', logoUrl: '/media/clients/agp.webp' },
  { name: 'Bahari Outbound & Event', logoUrl: '/media/clients/bahari-outbound.webp' },
  { name: 'Dahlia Group', logoUrl: '/media/clients/dahlia-group.webp' },
  { name: 'Masjid Ar-Rohmat', logoUrl: '/media/clients/ar-rohmat.webp', framed: true },
  { name: 'Estetikos', logoUrl: '/media/clients/estetikos.webp' },
  { name: 'Naratama', logoUrl: '/media/clients/naratama.webp' },
  { name: 'Nadira Sejahtera Indonesia', logoUrl: '/media/clients/nsi.webp' },
  { name: 'Mastah Properti', logoUrl: '/media/clients/mastah-properti.webp' },
  { name: 'Pawon Arep', logoUrl: '/media/clients/pawon-arep.webp' },
  { name: 'Punakawan Build', logoUrl: '/media/clients/punakawan.webp' },
]

export function HomeLogosGrid() {
  return (
    <div
      aria-label="Our Clients"
      className="bg-white py-12 sm:py-16 lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:py-12"
    >
      <div className="shell">
        <div className="grid grid-cols-2 items-center justify-items-center gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-10 lg:gap-y-12">
          {CLIENT_LOGOS.map((client) => (
            <div
              key={client.logoUrl}
              className="flex h-24 w-full items-center justify-center p-2 transition-transform duration-200 hover:scale-105 sm:h-28"
            >
              <img
                src={resolveMediaUrl(client.logoUrl)}
                alt={client.name}
                title={client.name}
                className={
                  client.framed
                    ? 'max-h-18 w-auto max-w-[140px] rounded-lg object-contain sm:max-h-20'
                    : 'max-h-20 w-auto max-w-[160px] object-contain sm:max-h-24'
                }
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
