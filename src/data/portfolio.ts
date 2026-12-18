import educationImage from '@/assets/experience/education.svg'
import nextportImage from '@/assets/experience/nextport.png'
import frogedImage from '@/assets/experience/froged.png'
import diviloImage from '@/assets/experience/divilo.png'
import kairosImage from '@/assets/experience/kairos.png'
import kaikooImage from '@/assets/experience/kaikoo.png'

export const email = import.meta.env.VITE_CONTACT_EMAIL || ''
export const contactFormEndpoint = import.meta.env.VITE_CONTACT_FORM_ENDPOINT || ''

export const linkedInUrl = import.meta.env.VITE_LINKEDIN_URL
export const cvUrl = import.meta.env.VITE_CV_URL

export const profile = {
  role: 'Frontend Engineer',
  years: '5+',
  location: 'Algeciras, Spain',
  technologies: ['Angular', 'Vue', 'TypeScript', 'Nuxt'],
}

export const profiles = [
  { name: 'LinkedIn', url: linkedInUrl },
  { name: 'GitHub', url: import.meta.env.VITE_GITHUB_URL },
]
export const contactSocials = profiles.filter((link) => link.url)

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
  { id: 'habilidades', label: 'Technical Skills' },
  { id: 'contacto', label: 'Contact' },
] as const

export const skills = [
  { category: 'Tools & Cloud', technologies: ['Git', 'Vite', 'AWS'] },
  { category: 'Testing', technologies: ['Cypress'] },
  { category: 'Frameworks', technologies: ['Angular', 'Vue.js', 'Nuxt'] },
  { category: 'Languages', technologies: ['TypeScript', 'JavaScript', 'HTML', 'CSS'] },
]

export const experience: {
  education?: boolean
  commitLabel: string
  image: string
  company: string
  role: string
  period: string
  description: string
}[] = [
  {
    image: nextportImage,
    company: 'NextPort.AI',
    commitLabel: 'HEAD → main',
    role: 'Angular Frontend Engineer',
    period: 'Sep 2025 – Present',
    description: 'I build web interfaces with Angular while working from Algeciras.',
  },
  {
    image: frogedImage,
    company: 'FROGED',
    commitLabel: 'branch / froged',
    role: 'Frontend Engineer',
    period: 'Mar 2024 – Sep 2025',
    description:
      'I worked with designers to build a reusable UI library and turned the Angular app into a PWA.',
  },
  {
    image: diviloImage,
    company: 'Divilo',
    commitLabel: 'branch / divilo',
    role: 'Frontend Engineer',
    period: 'Sep 2023 – Jan 2024',
    description:
      'I built the web dashboard from scratch with Vue.js and TypeScript and deployed it on AWS.',
  },
  {
    image: kairosImage,
    company: 'Kairós Digital Solutions',
    commitLabel: 'branch / kairós',
    role: 'Frontend Web Developer',
    period: 'Jul 2021 – Sep 2023',
    description: 'I led frontend development at Wegow, building web apps with Vue.js and Nuxt.',
  },
  {
    image: kaikooImage,
    company: 'Kaikoo',
    commitLabel: 'initial commit',
    role: 'Frontend Developer',
    period: 'Dec 2020 – Jun 2021',
    description:
      'I contributed to the Vue.js and Nuxt frontend, then added Cypress tests during my internship.',
  },
  {
    education: true,
    image: educationImage,
    company: 'IES Saladillo',
    commitLabel: 'git init',
    role: 'Multiplatform Application Development (DAM)',
    period: '2018 – 2021',
    description:
      'My trail started here. I learned to write code and build apps for different platforms.',
  },
]
