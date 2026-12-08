import type { AboutData, AboutTeamMember } from '@/types'

export const ABOUT_TEAM_DEFAULT: AboutTeamMember[] = [
  { name: 'AFRIZAR KUMAR', role: 'Founder & CEO Dexs Digital', imageUrl: '/media/team/afrizar-kumar.webp' },
  { name: 'MAHESA ALGHIFARI', role: 'Web Developer & Designer', imageUrl: '/media/team/mahesa-alghifari.webp' },
  { name: 'FALVA FIDELLILAH', role: 'Digital Marketing Strategist', imageUrl: '/media/team/falva-fidellilah.webp' },
  { name: 'ADITYA MAULANA', role: 'Content Writer', imageUrl: '/media/team/aditya-maulana.webp' },
  { name: 'ABDUL LATIEF', role: 'Customer Service', imageUrl: '/media/team/abdul-latief.webp' },
]

export const ABOUT_DATA: AboutData = {
  hero: {
    eyebrow: 'ABOUT DEXS',
    title: 'Built on strategy. Driven by measurable growth.',
    text: 'We are a Digital Marketing, Web & Creative Agency helping brands grow through strategy, creative content, and data-driven advertising.',
  },
  whoWeAre: {
    eyebrow: 'WHO WE ARE',
    title: 'One integrated system built beyond vanity traffic.',
    text: 'Backed by specialist teams across performance ads, creative content, copywriting, and web engineering, our focus goes beyond traffic alone—prioritizing high-quality leads, sales, and long-term brand growth.',
  },
  mission: {
    eyebrow: 'OUR MISSION',
    title: 'The right strategy turns ad spend into lasting brand equity.',
    text: 'Without strategy, advertising grows expensive and inefficient. We unite strategy, tailored creative, and performance marketing into one integrated system to increase leads & sales, reduce ad costs, and strengthen positioning.',
  },
  philosophy: {
    eyebrow: 'WHY CHOOSE DEXS',
    title: 'Transparent, measurable, and result-oriented.',
    items: [
      {
        number: '01',
        title: 'Results-oriented focus beyond vanity traffic.',
        description: 'Prioritizing qualified leads, stronger closing rates, lower CPL, and real revenue.',
      },
      {
        number: '02',
        title: 'Data-driven strategy & tailored creative.',
        description: 'Market insights paired with audience-specific ads, short-form video, and conversion copy.',
      },
      {
        number: '03',
        title: 'Specialist execution & transparent reporting.',
        description: 'Real-time visibility across Meta Business Suite, Google Analytics, and clear KPI reviews.',
      },
    ],
  },
  capabilities: [
    'Meta Ads',
    'Google Ads',
    'Commercial Paid',
    'Web Development',
    'SEO/GEO',
    'Ads Creative',
  ],
  teamMembers: ABOUT_TEAM_DEFAULT,
}
