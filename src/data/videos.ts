const catalog = [
  {
    category: 'Technology',
    format: 'Filmmaking',
    id: 'dji-una-tendencia-cinematografica',
    vertical: false,
    brand: 'DJI',
    duration: '0:35',
    title: 'Short films',
  },
  {
    category: 'Travel',
    format: 'Filmmaking',
    id: 'kampaoh-asi-se-siente-kampaoh',
    vertical: false,
    brand: 'Kampaoh',
    duration: '0:26',
    title: 'An outdoor escape',
  },
  {
    category: 'Automotive',
    format: 'Filmmaking',
    id: 'volkswagen-t-roc-diseno-en-movimiento',
    vertical: true,
    brand: 'Volkswagen T-Roc',
    duration: '0:34',
    title: 'The T-Roc silhouette',
  },
  {
    category: 'Finance',
    format: 'UGC',
    id: 'revolut-un-vlog-con-ritmo-de-campana',
    vertical: true,
    brand: 'Revolut',
    duration: '1:00',
    title: 'A day with Revolut',
  },
  {
    category: 'Technology',
    format: 'UGC',
    id: 'proton-tecnologia',
    vertical: true,
    brand: 'Proton',
    duration: '0:31',
    title: 'Digital privacy',
  },
  {
    category: 'Automotive',
    format: 'UGC',
    id: 'cupra-1',
    vertical: true,
    brand: 'Cupra',
    duration: '0:38',
    title: 'Behind the wheel',
  },
  {
    category: 'Automotive',
    format: 'Filmmaking',
    id: 'cupra-2',
    vertical: false,
    brand: 'Cupra',
    duration: '0:17',
    title: 'CUPRA details',
  },
  {
    category: 'Automotive',
    format: 'Filmmaking',
    id: 'cupra-3',
    vertical: false,
    brand: 'Cupra',
    duration: '0:39',
    title: 'Mountain road',
  },
  {
    category: 'Technology',
    format: 'Filmmaking',
    id: 'dji-vacaciones-de-pelicula',
    vertical: false,
    brand: 'DJI',
    duration: '0:18',
    title: 'Travel diary',
  },
  {
    category: 'Travel',
    format: 'Filmmaking',
    id: 'kampaoh-una-reflexion-que-lleva-a-una-experiencia',
    vertical: false,
    brand: 'Kampaoh',
    duration: '1:41',
    title: 'A night by the sea',
  },
  {
    category: 'Automotive',
    format: 'Filmmaking',
    id: 'formula-1-la-experiencia-en-primera-persona',
    vertical: false,
    brand: 'Formula 1',
    duration: '0:28',
    title: 'At the track',
  },
  {
    category: 'Automotive',
    format: 'Filmmaking',
    id: 'volkswagen-t-roc-cuando-cae-la-noche',
    vertical: false,
    brand: 'Volkswagen T-Roc',
    duration: '0:27',
    title: 'Night shoot',
  },
  {
    category: 'Automotive',
    format: 'Filmmaking',
    id: 'volkswagen-t-roc-el-coche-cuenta-su-historia',
    vertical: true,
    brand: 'Volkswagen T-Roc',
    duration: '0:41',
    title: 'A trip in the T-Roc',
  },
  {
    category: 'Technology',
    format: 'UGC',
    id: 'ottocast-tecnologia',
    vertical: true,
    brand: 'Ottocast',
    duration: '0:56',
    title: 'In-car connectivity',
  },
  {
    category: 'Automotive',
    format: 'UGC',
    id: 'repsol-automocion',
    vertical: true,
    brand: 'Repsol',
    duration: '0:20',
    title: 'A roadside stop',
  },
  {
    category: 'Finance',
    format: 'UGC',
    id: 'etoro-inversion',
    vertical: true,
    brand: 'eToro',
    duration: '0:31',
    title: 'Mobile investing',
  },
] as const

export const videos = catalog.map((video) => ({
  ...video,
  url: `https://angelluiscreator.com/assets/video/${video.id}.mp4`,
  poster: `/assets/img/portadas/${video.id}.webp`,
}))

export type Video = (typeof videos)[number]

function getVideo(id: Video['id']) {
  const video = videos.find((video) => video.id === id)
  if (!video) throw new Error(`Missing video: ${id}`)
  return video
}

export const featuredVideos = [
  getVideo('cupra-3'),
  getVideo('dji-una-tendencia-cinematografica'),
  getVideo('kampaoh-asi-se-siente-kampaoh'),
  getVideo('volkswagen-t-roc-diseno-en-movimiento'),
  getVideo('revolut-un-vlog-con-ritmo-de-campana'),
  getVideo('cupra-1'),
] as const

export const pricingVideos = [
  getVideo('dji-vacaciones-de-pelicula'),
  getVideo('volkswagen-t-roc-diseno-en-movimiento'),
  getVideo('kampaoh-asi-se-siente-kampaoh'),
  getVideo('kampaoh-una-reflexion-que-lleva-a-una-experiencia'),
]
