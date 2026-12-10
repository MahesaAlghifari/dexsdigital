import type {
  AboutData,
  CaseStudySection,
  ContactData,
  ContentBlock,
  HomeData,
  InsightArticle,
  InsightDetail,
  Project,
  ProjectDetail,
  ServicePlanHighlight,
  ServicePlanItem,
  ServicesOverviewData,
  SiteSettings,
} from '@/types'
import { HOME_BRIEF_DEFAULT, SERVICES_PORTFOLIO_PROOF_DEFAULT } from '@/data/services'
import { SITE_SETTINGS } from '@/data/site'
import type { SiteLang } from './ui'

const NAV_LABELS_IN: Record<string, string> = {
  '/services': 'Layanan',
  '/work': 'Portofolio',
  '/about': 'Tentang',
  '/insights': 'Insight',
  '/services#web-development': 'Web Development',
  '/services#performance-marketing': 'Performance Marketing',
  'All Services': 'Semua Layanan',
  'Privacy Policy': 'Kebijakan Privasi',
  'Terms & Conditions': 'Syarat & Ketentuan',
}

export function localizeSiteSettings(settings: SiteSettings, lang: SiteLang): SiteSettings {
  if (lang === 'ENG') return settings

  const tagLower = settings.tagline.trim().toLowerCase()
  const isDefaultTagline =
    settings.tagline.trim() === SITE_SETTINGS.tagline.trim() ||
    tagLower.includes('digital marketing, web & creative agency helping brands') ||
    tagLower.includes('digital growth partner')

  const isDefaultResponse =
    settings.responseTimeText.trim().toLowerCase() === 'within 1x24 hours.'

  const isDefaultWaMsg =
    !settings.whatsappMessage ||
    settings.whatsappMessage.trim() === SITE_SETTINGS.whatsappMessage?.trim()

  return {
    ...settings,
    tagline: isDefaultTagline
      ? 'Agensi Digital Marketing, Web & Kreatif yang membantu brand meningkatkan leads berkualitas, penjualan, dan pertumbuhan merek jangka panjang melalui strategi, konten kreatif, dan iklan berbasis data.'
      : settings.tagline,
    responseTimeText: isDefaultResponse ? 'Dalam 1x24 jam.' : settings.responseTimeText,
    whatsappMessage: isDefaultWaMsg
      ? 'Halo Dexs Digital, saya ingin berdiskusi tentang proyek.'
      : settings.whatsappMessage,
    navLinks: settings.navLinks.map((item) => ({
      ...item,
      label: NAV_LABELS_IN[item.to] ?? NAV_LABELS_IN[item.label] ?? item.label,
    })),
    footerServices: settings.footerServices.map((item) => ({
      ...item,
      label: NAV_LABELS_IN[item.label] ?? NAV_LABELS_IN[item.to] ?? item.label,
    })),
    footerCompany: settings.footerCompany.map((item) => ({
      ...item,
      label: NAV_LABELS_IN[item.to] ?? NAV_LABELS_IN[item.label] ?? item.label,
    })),
    legalLinks: settings.legalLinks.map((item) => ({
      ...item,
      label: NAV_LABELS_IN[item.label] ?? item.label,
    })),
  }
}

const HOME_PILLARS_IN: Record<string, { description: string; ctaLabel: string }> = {
  'meta-ads': {
    description:
      'Kampanye akuisisi berbasis materi kreatif di Instagram & Facebook yang dirancang untuk menjaring permintaan berkualitas.',
    ctaLabel: 'PELAJARI',
  },
  'google-ads': {
    description:
      'Penangkapan audiens berintensitas tinggi melalui Search & Display yang terstruktur sesuai unit ekonomi bisnis.',
    ctaLabel: 'PELAJARI',
  },
  'commercial-paid': {
    description:
      'Kampanye komersial berbayar menyeluruh dari perumusan penawaran hingga konversi penjualan nyata.',
    ctaLabel: 'PELAJARI',
  },
  'web-development': {
    description:
      'Website dan aplikasi web kustom dengan konversi tinggi yang cepat, jelas, dan sepenuhnya Anda miliki.',
    ctaLabel: 'PELAJARI',
  },
  'seo-geo': {
    description:
      'Visibilitas pencarian organik dan mesin penjawab AI (GEO) yang didukung arsitektur teknis yang bersih.',
    ctaLabel: 'PELAJARI',
  },
  'ads-creative': {
    description:
      'Materi kreatif statis, carousel, dan video singkat berbasis data yang diuji terus-menerus untuk menemukan angle pemenang.',
    ctaLabel: 'PELAJARI',
  },
}

export function localizeHomeData(home: HomeData, lang: SiteLang): HomeData {
  if (lang === 'ENG') return home

  const heroTitleLower = (home.hero?.titlePrefix ?? '').trim().toLowerCase()
  const isDefaultHero =
    !heroTitleLower ||
    heroTitleLower.includes('we turn digital potential') ||
    heroTitleLower.includes('beyond traffic')

  const introTitleLower = (home.intro?.title ?? '').trim().toLowerCase()
  const isDefaultIntro =
    !introTitleLower ||
    introTitleLower.includes('great digital experiences start') ||
    introTitleLower.includes('the right strategy delivers')

  const localizedTestimonials = (home.testimonials ?? []).map((item) => {
    const quoteLower = (item.quote ?? '').toLowerCase()
    const isDefaultAbout =
      quoteLower.includes('uniting strategy, creative content, web engineering') ||
      item.eyebrow.trim().toUpperCase() === 'ABOUT DEXS'
    if (!isDefaultAbout) return item
    return {
      ...item,
      eyebrow: 'ABOUT DEXS',
      heading: item.heading || 'DEXS DIGITAL',
      quote:
        'Dexs Digital adalah agensi Digital Marketing, Web & Kreatif yang menyatukan strategi, konten kreatif, pengembangan web, dan iklan berbasis data dalam satu sistem terintegrasi demi leads berkualitas dan pertumbuhan yang terukur.',
      author: 'SISTEM PERTUMBUHAN TERINTEGRASI',
      role: 'Strategi · Kreatif · Web · Iklan Berbayar',
    }
  })

  const rawBrief = home.briefSection?.heading ? home.briefSection : HOME_BRIEF_DEFAULT
  const briefHeadingLower = (rawBrief.heading ?? '').toLowerCase()
  const isDefaultBrief = !briefHeadingLower || briefHeadingLower.includes('digital brief')

  return {
    ...home,
    hero: isDefaultHero
      ? {
          ...home.hero,
          tag: 'PARTNER PERTUMBUHAN DIGITAL',
          titlePrefix: 'Kami ubah potensi digital menjadi',
          titleEmphasis: 'pertumbuhan yang terukur.',
          description:
            'Kami membangun website berkinerja tinggi dan kampanye iklan strategis untuk membantu bisnis bertumbuh lebih cepat.',
          primaryCta: { ...home.hero.primaryCta, label: 'HUBUNGI KAMI' },
          secondaryCta: { ...home.hero.secondaryCta, label: 'Jelajahi Layanan' },
        }
      : home.hero,
    intro: isDefaultIntro
      ? {
          ...home.intro,
          index: '01 / PENDEKATAN',
          title: 'Strategi yang tepat menekan biaya iklan dan memaksimalkan hasil.',
          text: 'Tanpa strategi yang jelas, biaya iklan membengkak sementara konversi tertinggal. Kami memadukan strategi, konten kreatif, pengembangan web, dan iklan berbasis data dalam satu sistem terintegrasi.',
        }
      : home.intro,
    pillars: (home.pillars ?? []).map((pillar) => {
      const mapped = HOME_PILLARS_IN[pillar.id]
      if (!mapped) return pillar
      return {
        ...pillar,
        description: mapped.description,
        ctaLabel: mapped.ctaLabel,
      }
    }),
    testimonials: localizedTestimonials,
    briefSection: isDefaultBrief
      ? {
          ...rawBrief,
          eyebrow: 'DAFTAR KE',
          heading: 'DIGITAL BRIEF',
          boxTitle: 'PANDUAN PENGGUNAAN',
          boxBody:
            'Ikuti strategi performa web, UX konversi, dan taktik pertumbuhan berbayar untuk bisnis modern.',
          highlightText:
            'Setiap edisi menyajikan strategi digital praktis, bedah studi kasus, dan catatan teknis langsung dari tim Dexs — tanpa spam.',
          emailPlaceholder: 'EMAIL ANDA',
          buttonLabel: 'LANGGANAN',
        }
      : rawBrief,
  }
}

const WEB_SHARED_FEATURES_IN = [
  'Desain Profesional & Responsive',
  'Domain .com / .id 1 Tahun',
  'Hosting 1 Tahun',
  'SSL HTTPS',
  'Basic SEO On Page',
  'Integrasi WhatsApp',
  'Formulir Kontak',
  'Setup Google Analytics',
  'Pelatihan Pengelolaan Website',
  'Garansi Support 30 Hari',
]

const WEB_PLANS_IN: Record<string, Partial<ServicePlanItem>> = {
  STELLAR: {
    cadence: '3 HALAMAN',
    summary: 'Cocok untuk bisnis pemula',
    techBadge: 'Berbasis WordPress',
    featuresHeading: 'SUDAH TERMASUK',
    features: ['3 Halaman: Home, About, Contact', ...WEB_SHARED_FEATURES_IN],
  },
  PLUS: {
    highlightBadge: 'PAKET 3',
    cadence: '5 HALAMAN',
    summary: 'Cocok untuk bisnis berkembang',
    techBadge: 'Berbasis WordPress',
    featuresHeading: 'SUDAH TERMASUK',
    features: ['5 Halaman: Home, About, Service, Blog, Contact', ...WEB_SHARED_FEATURES_IN],
  },
  BISNIS: {
    cadence: '7 HALAMAN',
    summary: 'Cocok untuk bisnis profesional',
    techBadge: 'Berbasis WordPress',
    featuresHeading: 'SUDAH TERMASUK',
    features: [
      '7 Halaman: Home, About, Service, Portfolio, Blog, Testimoni, Contact',
      ...WEB_SHARED_FEATURES_IN,
    ],
  },
}

const MARKETING_PLANS_IN: Record<string, Partial<ServicePlanItem>> = {
  Starter: {
    cadence: 'Untuk Brand Berkembang · Fleksibel',
    summary:
      'Dirancang untuk brand rintisan yang membangun fondasi kreatif terstruktur, tracking terverifikasi, dan akuisisi iklan awal sesuai budget.',
    features: [
      'Audit brand, pasar & tracking (Meta/GA4)',
      'Setup kampanye Meta Ads atau Google Search',
      'Angle kreatif & copywriting iklan inti',
      'Laporan bulanan Leads, CPL & CTR yang jelas',
    ],
  },
  Growth: {
    cadence: 'Paling Populer · Skala Leads & Penjualan',
    summary:
      'Dirancang untuk meningkatkan kualitas leads dan penjualan sekaligus menekan biaya iklan terbuang lewat pengujian kreatif berkala.',
    features: [
      'Optimasi funnel iklan & retargeting',
      'Produksi video singkat edukatif & A/B testing kreatif',
      'Penyelarasan landing page penawaran khusus',
      'Tracking KPI 30–180 hari & penurunan CPL',
    ],
  },
  Scale: {
    cadence: 'Sistem Pertumbuhan Digital Penuh',
    summary:
      'Kemitraan penuh menggabungkan iklan lintas kanal, produksi kreatif & copy spesialis, dan optimasi konversi web sesuai skala anggaran.',
    features: [
      'Sprint penuh kreatif, iklan berbayar & CRO website',
      'Tim spesialis Ads, Kreatif & Copywriting',
      'Pemantauan analitik real-time yang transparan',
      'Tinjauan pertumbuhan eksekutif & penskalaan KPI',
    ],
  },
}

const WEB_HIGHLIGHTS_IN: ServicePlanHighlight[] = [
  { title: 'Tampilan Modern', subtitle: 'Desain profesional & responsif', icon: 'design' },
  { title: 'Aman & Stabil', subtitle: 'Berbasis platform terpercaya', icon: 'shield' },
  { title: 'Performa Optimal', subtitle: 'Akses cepat & ramah SEO', icon: 'speed' },
  { title: 'Support', subtitle: 'Dukungan teknis berkelanjutan', icon: 'support' },
]

export function localizeServicesData(data: ServicesOverviewData, lang: SiteLang): ServicesOverviewData {
  if (lang === 'ENG') return data

  const heroEyebrowUpper = (data.hero?.eyebrow ?? '').trim().toUpperCase()
  const heroTitleLower = (data.hero?.title ?? '').toLowerCase()
  const isDefaultHero =
    !heroTitleLower ||
    heroEyebrowUpper === 'OUR SERVICES' ||
    heroTitleLower.includes('strategy, creative') ||
    heroTitleLower.includes('performance marketing')

  const rawProof = data.portfolioProof?.title ? data.portfolioProof : SERVICES_PORTFOLIO_PROOF_DEFAULT
  const isDefaultProof =
    !rawProof.eyebrow ||
    rawProof.eyebrow.trim().toUpperCase() === 'PORTFOLIO PROOF' ||
    rawProof.title.toLowerCase().includes('see these processes')

  return {
    ...data,
    hero: isDefaultHero
      ? {
          eyebrow: 'LAYANAN KAMI',
          title: 'Strategi, Kreatif & Pertumbuhan Terukur',
          text: 'Layanan dapat disesuaikan dengan kebutuhan bisnis dan anggaran Anda — dirancang untuk menghasilkan leads berkualitas, penjualan, dan pertumbuhan merek jangka panjang.',
        }
      : data.hero,
    offerings: data.offerings.map((off) => {
      if (off.eyebrow.toUpperCase().includes('WEB')) {
        return {
          ...off,
          title: 'Bangun fondasi digital yang layak bagi bisnis Anda.',
          description:
            'Kami merencanakan, merancang, dan mengembangkan website yang memperjelas proposisi nilai, memperkuat kredibilitas, dan mendorong leads berkualitas.',
          features: [
            'Strategi & perencanaan digital',
            'Desain UX dan UI profesional',
            'Pengembangan responsif multi-perangkat',
            'Integrasi Admin Dashboard',
            'Fondasi SEO & analitik',
            'Optimasi berkelanjutan',
          ],
        }
      }
      if (off.eyebrow.toUpperCase().includes('MARKETING')) {
        return {
          ...off,
          title: 'Ubah strategi dan materi kreatif menjadi leads berkualitas.',
          description:
            'Kami menggabungkan strategi, konten kreatif, dan iklan berbasis data untuk meningkatkan penjualan, menekan CPL, dan memperkuat nilai brand.',
          features: [
            'Audit brand & riset pasar',
            'Setup Meta Ads & Google Analytics',
            'Materi kreatif & video singkat relevan',
            'Optimasi funnel iklan & retargeting',
            'Optimasi CPL, CTR & tingkat konversi',
            'Laporan transparan secara real-time',
          ],
        }
      }
      return off
    }),
    connectedGrowthByCategory: {
      web: {
        eyebrow: 'ARSITEKTUR TERINTEGRASI',
        title: 'Strategi, desain, dan performa dalam satu kesatuan.',
        text: 'Setiap halaman dirancang untuk menyampaikan nilai dengan jelas, bekerja cepat di semua perangkat, dan langsung mengonversi trafik iklan menjadi leads.',
        nodes: [
          { title: 'STRATEGI', subtitle: 'Arsitektur konten & alur konversi' },
          { title: 'PENGEMBANGAN', subtitle: 'Desain kustom & optimasi kecepatan' },
          { title: 'SKALABILITAS', subtitle: 'Kemudahan kelola & siap iklan' },
        ],
      },
      marketing: {
        eyebrow: 'SISTEM TERINTEGRASI',
        title: 'Strategi, kreatif, dan performa saling menguatkan.',
        text: 'Kami menyatukan strategi, konten kreatif, dan iklan berbayar menjadi satu mesin terstruktur untuk menaikkan leads & penjualan serta menekan biaya iklan.',
        nodes: [
          { title: 'STRATEGI', subtitle: 'Audit pasar & rencana tekan CPL' },
          { title: 'KREATIF', subtitle: 'Copywriting & video singkat terarah' },
          { title: 'PERFORMA', subtitle: 'Leads & penjualan berkualitas' },
        ],
      },
    },
    processByCategory: {
      web: [
        {
          number: '01',
          title: 'Riset & Perencanaan',
          description: 'Memetakan tujuan bisnis, kebutuhan audiens, dan alur halaman terpenting.',
          tags: ['Riset Kebutuhan', 'Peta Alur'],
        },
        {
          number: '02',
          title: 'Desain UX / UI',
          description: 'Menyusun antarmuka tajam yang membangun kredibilitas serta memudahkan pengunjung mengambil tindakan.',
          tags: ['Desain Visual', 'Tata Letak'],
        },
        {
          number: '03',
          title: 'Pengembangan Web',
          description: 'Membangun website yang cepat, responsif, aman, serta siap dihubungkan dengan perangkat analitik.',
          tags: ['Build Cepat', 'Siap Mobile'],
        },
        {
          number: '04',
          title: 'Peluncuran & Handover',
          description: 'Pengujian lintas perangkat menyeluruh, aktivasi domain & SSL, pelatihan tim, dan garansi support.',
          tags: ['QA & Launch', 'Panduan Tim'],
        },
      ],
      marketing: [
        {
          number: '01',
          title: 'Audit & Pemetaan',
          description: 'Analisis positioning brand, target audiens, serta kesiapan tracking konversi.',
          tags: ['Audit Pasar', 'Setup Tracking'],
        },
        {
          number: '02',
          title: 'Strategi Funnel',
          description: 'Menyusun pesan penawaran, sudut kreatif, dan rencana pembagian anggaran lintas kanal.',
          tags: ['Arsitektur Funnel', 'Riset Audiens'],
        },
        {
          number: '03',
          title: 'Produksi Kreatif & Tayang',
          description: 'Menghasilkan video singkat, materi iklan yang membangun kepercayaan, dan peluncuran terstruktur.',
          tags: ['Produksi Kreatif', 'Tayang Iklan'],
        },
        {
          number: '04',
          title: 'Optimasi & Laporan',
          description: 'Retargeting audiens hangat, menurunkan CPL, dan laporan evaluasi berkala yang transparan.',
          tags: ['Optimasi & Skala', 'Laporan Live'],
        },
      ],
    },
    plansByCategory: {
      web: (data.plansByCategory?.web ?? []).map((plan) => {
        const patch = WEB_PLANS_IN[plan.name.trim().toUpperCase()]
        return patch ? { ...plan, ...patch } : plan
      }),
      marketing: (data.plansByCategory?.marketing ?? []).map((plan) => {
        const patch = MARKETING_PLANS_IN[plan.name.trim()]
        return patch ? { ...plan, ...patch } : plan
      }),
    },
    planHighlightsByCategory: {
      web: WEB_HIGHLIGHTS_IN,
      marketing: data.planHighlightsByCategory?.marketing ?? [],
    },
    planDisclaimerByCategory: {
      web: 'Harga sudah termasuk seluruh layanan di atas. Tidak ada biaya tambahan lainnya.',
      marketing: data.planDisclaimerByCategory?.marketing ?? '',
    },
    portfolioProof: isDefaultProof
      ? {
          eyebrow: 'BUKTI PORTOFOLIO',
          title: 'Ingin melihat penerapan proses ini pada proyek nyata?',
          ctaLabel: 'LIHAT PORTOFOLIO',
        }
      : rawProof,
    ctaTitle:
      data.ctaTitle === "Let's design a smarter path to growth."
        ? 'Mari rancang jalur pertumbuhan yang lebih cerdas.'
        : data.ctaTitle,
  }
}

export function localizeAboutData(data: AboutData, lang: SiteLang): AboutData {
  if (lang === 'ENG') return data

  const heroTitleLower = (data.hero?.title ?? '').toLowerCase()
  const heroEyebrowUpper = (data.hero?.eyebrow ?? '').trim().toUpperCase()
  const isDefaultHero =
    !heroTitleLower ||
    heroEyebrowUpper === 'ABOUT DEXS' ||
    heroEyebrowUpper === 'ABOUT DEXS DIGITAL' ||
    heroTitleLower.includes('built on strategy')

  const whoEyebrowUpper = (data.whoWeAre?.eyebrow ?? '').trim().toUpperCase()
  const isDefaultWho =
    !whoEyebrowUpper ||
    whoEyebrowUpper === 'WHO WE ARE' ||
    (data.whoWeAre?.title ?? '').toLowerCase().includes('one integrated system')

  const missionEyebrowUpper = (data.mission?.eyebrow ?? '').trim().toUpperCase()
  const isDefaultMission =
    !missionEyebrowUpper ||
    missionEyebrowUpper === 'OUR MISSION' ||
    (data.mission?.title ?? '').toLowerCase().includes('right strategy turns ad spend')

  return {
    ...data,
    hero: isDefaultHero
      ? {
          eyebrow: 'TENTANG DEXS',
          title: 'Dibangun di atas strategi. Digerakkan oleh hasil nyata.',
          text: 'Kami adalah agensi Digital Marketing, Web & Kreatif yang membantu brand bertumbuh melalui strategi tepat, konten kreatif, dan iklan berbasis data.',
        }
      : data.hero,
    whoWeAre: isDefaultWho
      ? {
          eyebrow: 'SIAPA KAMI',
          title: 'Satu sistem terintegrasi melampaui sekadar angka trafik.',
          text: 'Didukung tim spesialis di bidang performance ads, konten kreatif, copywriting, dan rekayasa web, fokus kami adalah leads berkualitas, penjualan, dan pertumbuhan merek jangka panjang.',
        }
      : data.whoWeAre,
    mission: isDefaultMission
      ? {
          eyebrow: 'MISI KAMI',
          title: 'Strategi yang tepat mengubah biaya iklan menjadi aset merek.',
          text: 'Tanpa strategi, periklanan mudah boros dan tidak efisien. Kami menyatukan strategi, materi kreatif terarah, dan pemasaran performa ke dalam satu sistem untuk meningkatkan leads & menurunkan biaya akuisisi.',
        }
      : data.mission,
    philosophy: {
      eyebrow: 'FILOSOFI KAMI',
      title: 'Profesional, Berintegritas, dan Layanan Terbaik.',
      items: [
        {
          number: '01',
          title: 'Eksekusi Profesional',
          description:
            'Tim spesialis yang mengeksekusi strategi, rekayasa web, konten kreatif, dan iklan performa dengan standar kualitas studio yang ketat.',
        },
        {
          number: '02',
          title: 'Integritas & Transparansi',
          description:
            'Metrik yang jujur, laporan terbuka secara real-time, serta pengelolaan anggaran yang akuntabel berlandaskan kepercayaan.',
        },
        {
          number: '03',
          title: 'Layanan Terbaik',
          description:
            'Komunikasi responsif, solusi digital yang disesuaikan kebutuhan bisnis, dan pendampingan jangka panjang bagi setiap klien.',
        },
      ],
    },
    capabilitiesHeading: {
      eyebrow: 'KAPABILITAS KAMI',
      title: 'Dari strategi hingga eksekusi.',
    },
  }
}

export function localizeContactData(data: ContactData, lang: SiteLang): ContactData {
  if (lang === 'ENG') return data
  return {
    ...data,
    hero: {
      eyebrow: 'KONTAK',
      title: 'Mari diskusikan langkah berikutnya.',
      text: 'Ceritakan kebutuhan bisnis, tujuan utama, serta tantangan yang ingin Anda selesaikan bersama tim kami.',
    },
    side: {
      ...data.side,
      heading: 'Mulai diskusi.',
      description: 'Bagikan sedikit konteks agar kami dapat menyiapkan saran dan langkah awal yang paling relevan.',
      inquiriesLabel: 'PERTANYAAN UMUM',
      responseLabel: 'WAKTU RESPON',
      responseTime: 'Dalam 1x24 jam.',
    },
  }
}

const PROJECT_TRANSLATIONS_IN: Record<
  string,
  Partial<Pick<Project, 'scopeLabel' | 'overviewTitle' | 'overview' | 'timeline' | 'services'>>
> = {
  'karyaflow-workspace': {
    scopeLabel: 'Aplikasi Web Full-Stack',
    overviewTitle: 'Dirancang agar tim dan klien berkolaborasi rapi tanpa spreadsheet terpisah.',
    timeline: '8 Minggu · Studi Kasus Konsep',
    overview:
      'KaryaFlow menggantikan berkas kerja yang tercecer di chat dan email sehingga tim dapat memantau progres proyek, persetujuan, dan penagihan dalam satu ruang kerja terpusat.',
  },
  'aurelia-botanicals-scale': {
    scopeLabel: 'Iklan Berbayar & Funnel',
    overviewTitle: 'Menyelaraskan materi kreatif iklan media sosial langsung dengan halaman konversi.',
    timeline: '12 Minggu · Studi Kasus Konsep',
    overview:
      'Menghubungkan setiap angle iklan Meta dan TikTok ke halaman penawaran produk khusus membantu calon pembeli bergerak mulus dari tahap penemuan hingga transaksi.',
  },
}

const SECTION_HEADING_IN: Record<string, { label: string; heading: string; summary: string; text: string }> = {
  'UI & UX Design': {
    label: '03 / DESAIN',
    heading: 'Desain UI & UX',
    summary: 'Alur pengguna bersih & tampilan visual tajam',
    text: 'Merancang antarmuka modern yang membuat pengunjung langsung memahami penawaran Anda dan nyaman menghubungi bisnis Anda dari perangkat apa pun.',
  },
  Development: {
    label: '04 / PENGEMBANGAN',
    heading: 'Pengembangan Web',
    summary: 'Build cepat & mudah diperbarui dari admin',
    text: 'Mengubah desain menjadi website responsif berkecepatan tinggi yang mudah diperbarui oleh tim internal Anda kapan saja tanpa menyentuh kode.',
  },
  'Testing & Deploy': {
    label: '05 / PELUNCURAN',
    heading: 'Pengujian & Peluncuran',
    summary: 'QA lintas perangkat & rilis live aman',
    text: 'Memeriksa setiap tombol, formulir, dan tampilan seluler secara menyeluruh sebelum peluncuran publik dengan keamanan HTTPS aktif.',
  },
  'Documentation & User Manual': {
    label: '06 / SERAH TERIMA',
    heading: 'Dokumentasi & Panduan Tim',
    summary: 'Buku panduan visual untuk tim Anda',
    text: 'Setiap proyek ditutup dengan dokumentasi jelas dan Panduan Pengguna visual agar tim Anda dapat mengelola konten secara mandiri.',
  },
}

export function localizeProject<T extends Project>(project: T, lang: SiteLang): T {
  if (lang === 'ENG') return project
  const mapped = PROJECT_TRANSLATIONS_IN[project.slug]
  if (!mapped) return project
  return {
    ...project,
    ...mapped,
  }
}

export function localizeProjectDetail(detail: ProjectDetail, lang: SiteLang): ProjectDetail {
  if (lang === 'ENG') return detail
  const base = localizeProject(detail, lang)
  const localizeSection = (sec: CaseStudySection): CaseStudySection => {
    const mapped = SECTION_HEADING_IN[sec.heading]
    if (!mapped) return sec
    return {
      ...sec,
      sectionLabel: mapped.label,
      heading: mapped.heading,
      shortSummary: mapped.summary,
      text: mapped.text,
    }
  }
  return {
    ...base,
    sections: detail.sections.map(localizeSection),
    related: detail.related.map((rel) => localizeProject(rel, lang)),
  }
}

const INSIGHT_TRANSLATIONS_IN: Record<string, { title: string; excerpt: string; category?: string }> = {
  'website-beyond-brochure': {
    title: 'Mengapa Website Anda Lebih dari Sekadar Brosur Digital.',
    excerpt: 'Peran strategis website dalam membangun kredibilitas, menjaring permintaan, dan menumbuhkan bisnis.',
  },
  'landing-pages-convert': {
    title: 'Apa yang Membuat Sebuah Landing Page Mampu Menghasilkan Konversi?',
    excerpt: 'Tinjauan praktis seputar kejelasan pesan, hierarki informasi, relevansi, dan momentum aksi.',
  },
  'paid-advertising-metrics': {
    title: 'Memahami Metrik Penting di Balik Iklan Berbayar.',
    excerpt: 'Cara menghubungkan angka performa kampanye dengan hasil bisnis komersial yang nyata.',
  },
  'design-and-performance': {
    title: 'Mengapa Desain dan Performa Harus Berjalan Beriringan.',
    excerpt: 'Antarmuka yang menarik baru bernilai bisnis ketika memudahkan audiens mengambil keputusan.',
  },
  'website-growth-mistakes': {
    title: 'Kesalahan Website yang Sering Menghambat Pertumbuhan Bisnis.',
    excerpt: 'Lima persoalan yang mudah dihindari namun kerap melemahkan kredibilitas dan konversi digital.',
  },
}

const PROTOTYPE_BLOCKS_IN: Record<string, string> = {
  lead: 'Website bisnis bukan sekadar media informasi statis. Di sanalah positioning menjadi nyata, kepercayaan dinilai oleh calon klien, dan minat berubah menjadi aksi.',
  'h-role': 'Mulai dari perannya bagi bisnis, bukan sekadar jumlah halaman.',
  'p-role':
    'Sebelum membahas tata letak atau teknologi, tentukan terlebih dahulu peran website bagi bisnis dan audiens Anda. Tujuan inilah yang semestinya menuntun setiap keputusan — dari arsitektur informasi hingga pengukuran hasil.',
  'h-clarity': 'Kejelasan pesan adalah keunggulan performa.',
  'p-clarity':
    'Pengunjung harus cepat memahami apa yang Anda tawarkan, mengapa hal itu relevan, dan apa langkah selanjutnya. Desain yang kuat tidak menambah kerumitan; ia menciptakan keteraturan dan mempermudah keputusan penting.',
  'q-intent': '“Pengalaman digital berkinerja tinggi menyelaraskan tujuan bisnis dengan kebutuhan audiens secara presisi.”',
  'h-evidence': 'Hubungkan pengalaman pengguna dengan bukti data.',
  'p-evidence':
    'Analitik, perilaku pengguna, konteks kampanye, serta data komersial harus menjadi dasar penyempurnaan berkelanjutan. Peluncuran bukanlah garis akhir pekerjaan — melainkan awal dari keputusan berbasis data yang lebih tajam.',
}

export function localizeReadTimeLabel(readTime: string, lang: SiteLang): string {
  if (lang === 'ENG') return readTime
  return readTime.replace(/min\s*read/i, 'menit baca')
}

export function localizeInsightArticle<T extends InsightArticle>(article: T, lang: SiteLang): T {
  if (lang === 'ENG') return article
  const mapped = INSIGHT_TRANSLATIONS_IN[article.slug]
  return {
    ...article,
    ...(mapped ?? {}),
    readTime: article.readTime ? localizeReadTimeLabel(article.readTime, lang) : article.readTime,
  }
}

export function localizeInsightDetail(detail: InsightDetail, lang: SiteLang): InsightDetail {
  if (lang === 'ENG') return detail
  const base = localizeInsightArticle(detail, lang)
  const blocks: ContentBlock[] = detail.bodyBlocks.map((b) =>
    PROTOTYPE_BLOCKS_IN[b.id] ? { ...b, text: PROTOTYPE_BLOCKS_IN[b.id] } : b,
  )
  return {
    ...base,
    bodyBlocks: blocks,
    related: detail.related.map((r) => localizeInsightArticle(r, lang)),
  }
}
