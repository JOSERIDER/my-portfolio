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
        title: 'The audio stays on your device',
        text: 'The Vosk speech model runs in the browser, in Spanish or English, so nothing you say gets uploaded.',
      },
      {
        title: 'Start from any line',
        text: 'Select a word or scroll to a line and it carries on from there. In full screen, the display stays awake.',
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
        text: 'Search looks through names and descriptions, and you can skip the accents. The category bar keeps up as you scroll.',
      },
      {
        title: 'Build your order',
        text: 'Add tapas or full plates, adjust the quantities and see the estimated total before you call the waiter.',
      },
      {
        title: 'Saved picks and allergens',
        text: 'Your order is saved on your phone, and every dish shows the allergens from the printed menu.',
      },
    ],
  },
  {
    slug: 'this-portfolio',
    name: 'This portfolio',
    summary: 'The site you’re on. Scroll and a day goes by, from the mountains to the sea.',
    technologies: ['Vue 3', 'TypeScript', 'Tailwind CSS', 'Vite', 'Playwright'],
    highlights: [
      {
        title: 'Scroll moves the day',
        text: 'You start at last light, cross the sea by day and reach the footer at sunrise. The mountains and waves share one set of contours.',
      },
      {
        title: 'CSS scroll timelines',
        text: 'The scenes are tied to your scroll position, so they play backwards when you scroll up.',
      },
      {
        title: 'Reduced motion',
        text: 'If your system asks for less motion, the scenes stay still. You get the same content and keyboard access.',
      },
    ],
    source: 'https://github.com/JOSERIDER/my-portfolio',
  },
]
