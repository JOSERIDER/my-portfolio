import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import portrait from '@/assets/about-me/sobre-mi.webp'
import { contactSocials, experience, jobs, profile, socials } from '@/data/portfolio'
import PlainPage from './PlainPage.vue'

/** The content as plain HTML, for crawlers and visitors without JavaScript. */
export const renderPage = () => renderToString(createSSRApp(PlainPage))

/** Who the page is about, in the vocabulary of schema.org. */
export function describePage(site: string) {
  const home = new URL('/', site).href
  const [city, country] = profile.location.split(', ')
  const current = jobs().find(({ period }) => /present/i.test(period))
  const school = experience.find(({ education }) => education)
  const links = [...contactSocials, ...socials].map(({ url }) => url)
  const person = {
    '@type': 'Person',
    '@id': home + '#person',
    name: 'José Alvarez',
    url: home,
    image: new URL(portrait, site).href,
    jobTitle: profile.role,
    address: { '@type': 'PostalAddress', addressLocality: city, addressCountry: country },
    knowsAbout: profile.technologies,
    worksFor: current && { '@type': 'Organization', name: current.company },
    alumniOf: school && { '@type': 'EducationalOrganization', name: school.company },
    sameAs: links.length ? links : undefined,
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': home + '#website', url: home, name: person.name },
      {
        '@type': 'ProfilePage',
        '@id': home + '#page',
        url: home,
        inLanguage: 'en',
        isPartOf: { '@id': home + '#website' },
        mainEntity: person,
      },
    ],
  }
}
