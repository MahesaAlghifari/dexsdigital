import { useSectionInView } from '@/hooks/useSectionInView'
import { resolveMediaUrl } from '@/utils/mediaUrl'

interface ClientLogoItem {
  name: string
  logoUrl: string
  framed?: boolean
}

const CLIENT_LOGOS: ClientLogoItem[] = [
  { name: 'PT Alexandra Garmindo Perkasa', logoUrl: '/media/clients/agp.webp' },
  { name: 'PT Saudagar Property Syariah', logoUrl: '/media/clients/saudagar-properti.webp' },
  { name: 'PT Maju Usaha Kolaborasi (muco)', logoUrl: '/media/clients/muco.webp' },
  { name: 'PT Baja Sumber Rezeki', logoUrl: '/media/clients/baja-sumber-rezeki.webp' },
  { name: 'Tasnim Garden', logoUrl: '/media/clients/tasnim-garden.webp' },
  { name: 'PT Tiga Cipta Estetika', logoUrl: '/media/clients/tiga-cipta-estetika.webp' },
  { name: 'CDI Facility Services', logoUrl: '/media/clients/cdi-facility.webp' },
  { name: 'PT Organik Inti Indonesia', logoUrl: '/media/clients/organik-inti.webp' },
  { name: 'Punakawan Build', logoUrl: '/media/clients/punakawan.webp' },
  { name: 'PT Dinar Multi Gemilang', logoUrl: '/media/clients/dinar-multi-gemilang.webp' },
  { name: 'CV Berkah Amanah', logoUrl: '/media/clients/berkah-amanah.webp' },
  { name: 'Mastah Properti', logoUrl: '/media/clients/mastah-properti.webp' },
  { name: 'Bahari Outbound & Event', logoUrl: '/media/clients/bahari-outbound.webp' },
  { name: 'Dahlia Group', logoUrl: '/media/clients/dahlia-group.webp' },
  { name: 'Masjid Ar-Rohmat', logoUrl: '/media/clients/ar-rohmat.webp', framed: true },
  { name: 'Estetikos', logoUrl: '/media/clients/estetikos.webp' },
  { name: 'Naratama', logoUrl: '/media/clients/naratama.webp' },
  { name: 'Nadira Sejahtera Indonesia', logoUrl: '/media/clients/nsi.webp' },
  { name: 'Pawon Arep', logoUrl: '/media/clients/pawon-arep.webp' },
  { name: 'Talaga Hijau Cianjur', logoUrl: '/media/clients/talaga-hijau.webp' },
  { name: 'Enzo Room', logoUrl: '/media/clients/enzo-room.webp' },
  { name: 'Azkail', logoUrl: '/media/clients/azkail.webp' },
  { name: 'Zona Fried Chicken', logoUrl: '/media/clients/zona-fried-chicken.webp' },
  { name: 'Sa Ta Ra', logoUrl: '/media/clients/sa-ta-ra.webp' },
  { name: 'SRM Saudi Rental Mobil', logoUrl: '/media/clients/saudi-rental-mobil.webp' },
  { name: 'Toko Jaya', logoUrl: '/media/clients/toko-jaya.webp' },
  { name: 'Tripitory', logoUrl: '/media/clients/tripitory.webp' },
  { name: 'Usman Properties', logoUrl: '/media/clients/usman-properties.webp' },
  { name: 'Organic Brand Partner', logoUrl: '/media/clients/a-natural-brand.webp' },
  { name: 'Babyboo', logoUrl: '/media/clients/babyboo.webp' },
  { name: 'CV Karya Verisa', logoUrl: '/media/clients/karya-verisa.webp' },
  { name: 'Facilitator to Competent', logoUrl: '/media/clients/facilitator-competent.webp' },
  { name: 'Wisuda.id', logoUrl: '/media/clients/wisuda-id.webp' },
  { name: 'Kabisa+', logoUrl: '/media/clients/kabisa.webp' },
  { name: 'Kafidza Hijab', logoUrl: '/media/clients/kafidza-hijab.webp' },
  { name: 'Kangen Water (Enagic)', logoUrl: '/media/clients/kangen-water.webp' },
  { name: 'Kavling Buah Tin', logoUrl: '/media/clients/kavling-buah-tin.webp' },
  { name: 'Apotek Kawi Jaya', logoUrl: '/media/clients/apotek-kawi-jaya.webp' },
  { name: 'Konsen', logoUrl: '/media/clients/konsen.webp' },
  { name: 'Mata Pena News', logoUrl: '/media/clients/mata-pena-news.webp' },
  { name: 'MG', logoUrl: '/media/clients/mg-gold.webp' },
  { name: 'Momo Coffee', logoUrl: '/media/clients/momo-coffee.webp' },
  { name: "Ma'had Abu Bakar Bogor", logoUrl: '/media/clients/mahad-abu-bakar.webp' },
  { name: 'Utsman Properti Indonesia', logoUrl: '/media/clients/utsman-properti.webp' },
  { name: 'Roti Datoek', logoUrl: '/media/clients/roti-datoek.webp' },
  { name: 'Yayasan Al-Muchtar Cimande', logoUrl: '/media/clients/al-muchtar-cimande.webp' },
  { name: 'Karamiharjo', logoUrl: '/media/clients/karamiharjo.webp' },
  { name: 'Be Lemonade', logoUrl: '/media/clients/be-lemonade.webp' },
  { name: 'Ernoth Screenprinting', logoUrl: '/media/clients/ernoth-screenprinting.webp' },
  { name: 'Kampoeng Salaf', logoUrl: '/media/clients/kampoeng-salaf.webp' },
  { name: 'Nazhif', logoUrl: '/media/clients/nazhif.webp' },
  { name: 'Miniatur Madinah Al-Amien', logoUrl: '/media/clients/miniatur-madinah.webp' },
  { name: 'OMC! Oh My Chicken!', logoUrl: '/media/clients/oh-my-chicken.webp' },
]

export function HomeLogosGrid() {
  const { ref, inView } = useSectionInView<HTMLDivElement>({ threshold: 0.08 })

  return (
    <div
      ref={ref}
      aria-label="Our Clients"
      className="bg-white py-10 sm:py-12 lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:py-10"
    >
      <div className="shell">
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          {CLIENT_LOGOS.map((client, index) => {
            const delayMs = Math.min(420, (index % 8) * 30 + Math.floor(index / 8) * 45)
            return (
              <div
                key={client.logoUrl}
                className={`dexs-logo-wave w-[calc(33.333%-7px)] sm:w-[calc(20%-10px)] md:w-[calc(16.666%-10px)] lg:w-[calc(12.5%-10.5px)] ${
                  inView ? 'is-inview' : ''
                }`}
                style={{ transitionDelay: inView ? `${delayMs}ms` : '0ms' }}
              >
                <div className="flex h-16 w-full items-center justify-center rounded-none border border-line/70 bg-white p-2 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-blue hover:shadow-[4px_4px_0_0_#245bdb] sm:h-18 lg:h-20 lg:p-2.5">
                  <img
                    src={resolveMediaUrl(client.logoUrl)}
                    alt={client.name}
                    title={client.name}
                    className={
                      client.framed
                        ? 'max-h-12 w-auto max-w-full rounded-none object-contain sm:max-h-14'
                        : 'max-h-12 w-auto max-w-full object-contain sm:max-h-14'
                    }
                    loading="lazy"
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
