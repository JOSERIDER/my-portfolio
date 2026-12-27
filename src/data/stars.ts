type Tile = readonly [x: number, y: number, artwork: number]

// Origins of the tiles in the 1440 × 900 Figma frame, followed by the exported star pattern.
const home: Tile[] = [
  [1215, 304, 14],
  [950, 295, 13],
  [1230, 219, 12],
  [790, 191, 14],
  [600, 210, 13],
  [1220, 90, 13],
  [1010, 76, 14],
  [801, 79, 12],
  [585, 120, 14],
  [342, 90, 13],
  [40, 78, 12],
  [717, 9, 13],
  [490, 25, 12],
  [270, 16, 14],
]
const dusk: Tile[] = [
  [1230, 890, 18],
  [1110, 870, 19],
  [898, 872, 20],
  [685, 864, 18],
  [455, 860, 20],
  [245, 870, 19],
  [24, 863, 18],
  [558, 836, 20],
  [570, 806, 19],
  [1212, 780, 20],
  [981, 780, 18],
  [775, 779, 19],
  [542, 783, 18],
  [298, 779, 20],
]
const contact: Tile[] = [
  [1230, 546, 18],
  [1110, 459, 19],
  [898, 467, 20],
  [685, 433, 18],
  [455, 413, 20],
  [245, 457, 19],
  [24, 428, 18],
  [558, 310, 20],
  [570, 180, 19],
  [1212, 68, 20],
  [981, 65, 18],
  [775, 64, 19],
  [542, 81, 18],
  [298, 62, 20],
  [56, 68, 19],
]

// The sky above the first ridge stays the same from dusk to dawn.
const scenes = { home, dawn: home, dusk, contact }
export type StarScene = keyof typeof scenes

const patterns = import.meta.glob<string>('@/assets/contours/starlight*.svg', {
  eager: true,
  import: 'default',
})

/** Stars of a scene, placed as percentages of its sky. */
export const starsOf = (scene: StarScene) =>
  scenes[scene].map(([x, y, artwork]) => ({
    left: (x / 1440) * 100 + '%',
    top: (y / 900) * 100 + '%',
    src: patterns[`/src/assets/contours/starlight${artwork}.svg`],
  }))
