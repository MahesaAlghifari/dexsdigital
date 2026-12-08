import type { AboutData, AboutTeamMember } from '@/types'

export const ABOUT_TEAM_DEFAULT: AboutTeamMember[] = [
  { name: 'AFRIZAR KUMAR', role: 'CEO Founder Dexs Digital', imageUrl: '/media/team/afrizar-kumar.webp' },
  { name: 'MAHESA ALGHIFARI', role: 'Web Developer & Designer', imageUrl: '/media/team/mahesa-alghifari.webp' },
  { name: 'FALVA PUTRA', role: 'Digital Marketing Strategist', imageUrl: '/media/team/falva-putra.webp' },
  { name: 'ADITYA PUTRA', role: 'Content Writer', imageUrl: '/media/team/aditya-putra.webp' },
  { name: 'ABDUL LATIEF', role: 'Customer Service', imageUrl: '/media/team/abdul-latief.webp' },
]

export const ABOUT_DATA: AboutData = {
  hero: {
    eyebrow: 'ABOUT DEXS',
    title: 'Built on strategy. Driven by purpose.',
    text: 'Dexs Digital brings together digital strategy, creative thinking, and performance-focused execution to help businesses move forward.',
  },
  whoWeAre: {
    eyebrow: 'WHO WE ARE',
    title: 'A focused digital partner for businesses with ambition.',
    text: 'We work at the intersection of website development and performance marketing—two disciplines that are more powerful when considered together.',
  },
  mission: {
    eyebrow: 'OUR MISSION',
    title: 'Make digital growth more intentional.',
    text: 'Our mission is to help businesses replace fragmented activity with clear thinking, purposeful experiences, and measurable progress.',
  },
  philosophy: {
    eyebrow: 'OUR PHILOSOPHY',
    title: 'Simple principles. Serious standards.',
    items: [
      { number: '01', title: 'Clarity over complexity.' },
      { number: '02', title: 'Purpose over decoration.' },
      { number: '03', title: 'Results over assumptions.' },
    ],
  },
  capabilities: [
    'Digital Strategy',
    'Experience Design',
    'Web Development',
    'Performance Marketing',
    'Conversion Optimization',
    'Analytics & Insight',
  ],
  teamMembers: ABOUT_TEAM_DEFAULT,
}
