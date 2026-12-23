// Export coordinates from the 1440 × 1010 Figma variants. Layer tops are
// percentages, while each waypoint is measured in pixels from the top.
type Wave = { tops: number[]; markers: Record<string, number> }
export const waves: Record<string, Wave> = {
  2025: {
    tops: [53.34, 53.87, 58.36, 65.77, 63.67, 76.28],
    markers: { 2025: 541.52, 2024: 584.09, 2023: 618.21, 2021: 672.52, 2020: 731.81, 2018: 736.67 },
  },
  2024: {
    tops: [47.99, 50.45, 55.19, 62.56, 63.97, 78.57],
    markers: { 2025: 660.62, 2024: 493.04, 2023: 544.69, 2021: 643.69, 2020: 720.41, 2018: 735.28 },
  },
  2023: {
    tops: [44.88, 47.99, 52.34, 59.78, 67.37, 82.1],
    markers: { 2025: 740.61, 2024: 612.14, 2023: 453.64, 2021: 570.17, 2020: 691.58, 2018: 723.88 },
  },
  2021: {
    tops: [47.25, 48.99, 52.85, 60.28, 72.27, 82.56],
    markers: { 2025: 747.64, 2024: 692.13, 2023: 572.73, 2021: 479.12, 2020: 618.06, 2018: 695.06 },
  },
  2020: {
    tops: [52.12, 52.52, 56.21, 63.61, 74.37, 82.09],
    markers: { 2025: 747.75, 2024: 699.16, 2023: 652.72, 2021: 598.21, 2020: 527.01, 2018: 621.53 },
  },
  2018: {
    tops: [52.29, 54.4, 58.6, 66.04, 70.91, 78.57],
    markers: { 2025: 747.75, 2024: 699.27, 2023: 659.76, 2021: 678.2, 2020: 646.1, 2018: 530.48 },
  },
}

export function getWave(period: string) {
  const year = period.match(/\d{4}/)?.[0] ?? ''
  const artwork = waves[year] ? year : '2025'
  return { year, artwork, wave: waves[artwork]! }
}
