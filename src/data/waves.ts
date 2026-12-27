/** Top of each layer in the 1440 × 1010 Figma variants, as percentages, by start year. */
const layerTops: Record<string, number[]> = {
  2025: [53.34, 53.87, 58.36, 65.77, 63.67, 76.28],
  2024: [47.99, 50.45, 55.19, 62.56, 63.97, 78.57],
  2023: [44.88, 47.99, 52.34, 59.78, 67.37, 82.1],
  2021: [47.25, 48.99, 52.85, 60.28, 72.27, 82.56],
  2020: [52.12, 52.52, 56.21, 63.61, 74.37, 82.09],
  2018: [52.29, 54.4, 58.6, 66.04, 70.91, 78.57],
}

/** Wave of the year in which a period starts. Years without their own artwork borrow the latest. */
export function getWave(period: string) {
  const year = period.match(/\d{4}/)?.[0] ?? ''
  const artwork = year in layerTops ? year : '2025'
  return { year, artwork, tops: layerTops[artwork]! }
}
