export interface Project {
  /** Folder of its images in `src/assets/projects/`. */
  slug: string
  name: string
  summary: string
  /** The card shows the first three. */
  technologies: string[]
  highlights: { title: string; text: string }[]
  site?: string
  source?: string
}

/** Anchor of the card. Its address also opens the detail. */
export const projectId = ({ slug }: Project) => 'proyecto-' + slug

export const projects: Project[] = [
  {
    slug: 'voz-alta',
    name: 'Voz Alta',
    summary: 'A teleprompter that listens and moves at the pace of your voice.',
    technologies: ['Vue 3', 'JavaScript', 'Vosk', 'Web Audio', 'Vite'],
    highlights: [
      {
        title: 'It follows you',
        text: 'Speech recognition matches each word you say with the script and scrolls to it. If you pause, the text waits.',
      },
      {
        title: 'Your voice stays with you',
        text: 'The Vosk model runs in the browser, in Spanish or English. No audio leaves the device.',
      },
      {
        title: 'Pick up anywhere',
        text: 'Select any word or scroll to a line and the reading continues from there. Full screen keeps the display awake.',
      },
    ],
    site: 'https://voz-alta.vercel.app',
  },
  {
    slug: 'casa-pepe',
    name: 'Casa Pepe',
    summary: 'An interactive menu for a bar in Algeciras. Pick your dishes and show the waiter.',
    technologies: ['Vue 3', 'JavaScript', 'Vite', 'CSS'],
    highlights: [
      {
        title: 'Find a dish quickly',
        text: 'Search ignores accents and looks through names and descriptions. The category bar follows the scroll.',
      },
      {
        title: 'Build your order',
        text: 'Add tapas or full plates, adjust the quantities and see the estimated total before you call the waiter.',
      },
      {
        title: 'Made for the table',
        text: 'The selection is saved on the phone, and every dish shows the allergens listed on the printed menu.',
      },
    ],
  },
  {
    slug: 'this-portfolio',
    name: 'This portfolio',
    summary: 'A day between the mountains and the sea, told through scroll.',
    technologies: ['Vue 3', 'TypeScript', 'Tailwind CSS', 'Vite', 'Playwright'],
    highlights: [
      {
        title: 'Scroll moves the day',
        text: 'Stars, ridges and swells share one set of contours, from last light to the open sea and back to night.',
      },
      {
        title: 'Built on the platform',
        text: 'CSS scroll timelines drive the scenes, so the movement follows your hand in both directions.',
      },
      {
        title: 'Calm when you need it',
        text: 'With reduced motion, every scene becomes a still page with the same content and keyboard access.',
      },
    ],
    source: 'https://github.com/JOSERIDER/my-portfolio',
  },
]
