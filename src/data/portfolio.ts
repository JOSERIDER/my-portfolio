export const email = import.meta.env.VITE_CONTACT_EMAIL || ''

export const socials = [
  { name: 'Instagram', icon: '◎', url: import.meta.env.VITE_INSTAGRAM_URL },
  { name: 'TikTok', icon: '♪', url: import.meta.env.VITE_TIKTOK_URL },
].filter((link) => link.url)

export const legalLinks = [
  { label: 'Legal notice', url: import.meta.env.VITE_LEGAL_URL },
  { label: 'Privacy', url: import.meta.env.VITE_PRIVACY_URL },
  { label: 'Cookies', url: import.meta.env.VITE_COOKIES_URL },
].filter((link) => link.url)

export const sections = [
  { id: 'inicio', label: 'Home' },
  { id: 'enfoque', label: 'Approach' },
  { id: 'sobre-mi', label: 'About me' },
  { id: 'proceso', label: 'Experience' },
  { id: 'contacto', label: 'Contact' },
] as const

export const experience: {
  image: string
  company: string
  role: string
  period: string
  description: string
}[] = [
  {
    image: 'nextport',
    company: 'NextPort.AI',
    role: 'Angular Frontend Engineer',
    period: 'Sep 2025 – Present',
    description: 'I build web interfaces with Angular while working from Algeciras.',
  },
  {
    image: 'froged',
    company: 'FROGED',
    role: 'Frontend Engineer',
    period: 'Mar 2024 – Sep 2025',
    description:
      'I worked with designers to build a reusable UI library and turned the Angular app into a PWA.',
  },
  {
    image: 'divilo',
    company: 'Divilo',
    role: 'Frontend Engineer',
    period: 'Sep 2023 – Jan 2024',
    description:
      'I built the web dashboard from scratch with Vue.js and TypeScript and deployed it on AWS.',
  },
  {
    image: 'kairos',
    company: 'Kairós Digital Solutions',
    role: 'Frontend Web Developer',
    period: 'Jul 2021 – Sep 2023',
    description: 'I led frontend development at Wegow, building web apps with Vue.js and Nuxt.',
  },
  {
    image: 'kaikoo',
    company: 'Kaikoo',
    role: 'Frontend Developer',
    period: 'Dec 2020 – Jun 2021',
    description:
      'I contributed to the Vue.js and Nuxt frontend, then added Cypress tests during my internship.',
  },
]
