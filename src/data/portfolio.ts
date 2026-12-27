import { plural } from '@/utils/plural'

const email = import.meta.env.VITE_CONTACT_EMAIL
export const emailUrl = email ? 'mailto:' + email : undefined
export const contactFormEndpoint = import.meta.env.VITE_CONTACT_FORM_ENDPOINT || ''

export const linkedInUrl = import.meta.env.VITE_LINKEDIN_URL
export const cvUrl = import.meta.env.VITE_CV_URL

export const profile = {
  role: 'Frontend Engineer',
  years: '5+',
  location: 'Algeciras, Spain',
  technologies: ['Angular', 'Vue', 'TypeScript', 'Nuxt'],
}

/** Paragraphs of About. See more opens `work` and `personal`. */
export const about = {
  summary: [
    'I’m José, a Frontend Engineer in Algeciras, in the south of Spain. I’ve been doing this for over five years.',
    'I led frontend development at Wegow, built Divilo’s web dashboard from scratch and worked with the designers at FROGED on a shared UI library.',
    'Off the clock, I run mountain trails and surf.',
  ],
  work: [
    'I started as an intern at Kaikoo, working with Vue.js and Nuxt, and kept using both at Wegow. I moved to Angular at FROGED, where I also turned the app into a PWA. I still work with Angular at NextPort.AI.',
    'I want the things I build to feel as good on a phone as they do on a big screen, and to work if all you have is a keyboard.',
  ],
  personal: [
    'I also build projects of my own, like a teleprompter that follows your voice and an interactive menu for a bar in Algeciras.',
  ],
}

export const profiles = [
  { name: 'LinkedIn', url: linkedInUrl },
  { name: 'GitHub', url: import.meta.env.VITE_GITHUB_URL },
]
export const contactSocials = profiles.filter((link) => link.url)

export const socials = [
  { name: 'Instagram', url: import.meta.env.VITE_INSTAGRAM_URL },
  { name: 'TikTok', url: import.meta.env.VITE_TIKTOK_URL },
].filter((link) => link.url)

export const legalLinks = [
  { label: 'Legal notice', url: import.meta.env.VITE_LEGAL_URL },
  { label: 'Privacy', url: import.meta.env.VITE_PRIVACY_URL },
  { label: 'Cookies', url: import.meta.env.VITE_COOKIES_URL },
].filter((link) => link.url)

export const sections = [
  { id: 'inicio', label: 'Home' },
  { id: 'enfoque', label: 'Approach' },
  { id: 'sobre-mi', label: 'About' },
  { id: 'proceso', label: 'Experience' },
  { id: 'proyectos', label: 'Projects' },
  { id: 'contacto', label: 'Contact' },
] as const

export const experience: {
  education?: boolean
  commitLabel: string
  company: string
  role: string
  period: string
  description: string
}[] = [
  {
    company: 'NextPort.AI',
    commitLabel: 'HEAD → main',
    role: 'Angular Frontend Engineer',
    period: 'Sep 2025 – Present',
    description: 'I build web interfaces in Angular, from Algeciras.',
  },
  {
    company: 'FROGED',
    commitLabel: 'branch / froged',
    role: 'Frontend Engineer',
    period: 'Mar 2024 – Sep 2025',
    description:
      'I worked with designers to build a reusable UI library and turned the Angular app into a PWA.',
  },
  {
    company: 'Divilo',
    commitLabel: 'branch / divilo',
    role: 'Frontend Engineer',
    period: 'Sep 2023 – Jan 2024',
    description:
      'I built the web dashboard from scratch with Vue.js and TypeScript and deployed it on AWS.',
  },
  {
    company: 'Kairós Digital Solutions',
    commitLabel: 'branch / kairós',
    role: 'Frontend Web Developer',
    period: 'Jul 2021 – Sep 2023',
    description: 'I led frontend development at Wegow and built web apps with Vue.js and Nuxt.',
  },
  {
    company: 'Kaikoo',
    commitLabel: 'initial commit',
    role: 'Frontend Developer',
    period: 'Dec 2020 – Jun 2021',
    description:
      'I joined as an intern, worked on the Vue.js and Nuxt frontend and added Cypress tests.',
  },
  {
    education: true,
    company: 'IES Saladillo',
    commitLabel: 'git init',
    role: 'Multiplatform Application Development (DAM)',
    period: '2018 – 2021',
    description: 'This is where I learned to code and to build apps for different platforms.',
  },
]

/** "5+ years", or nothing before the first one. */
export const experienceYears = () =>
  Number(profile.years) === 0 ? '' : `${profile.years} ${plural(profile.years, 'year')}`

/** The experience without the studies. */
export const jobs = () => experience.filter(({ education }) => !education)

/** Sections from About to Contact. Experience leaves the menus while it has no entries. */
export const menuSections = () =>
  sections.slice(2).filter(({ id }) => id !== 'proceso' || experience.length > 0)
