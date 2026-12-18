// Each contour expands from the summit. The same folds carry down the slope.
function contour(t: number) {
  const points = []
  for (let i = 0; i < 180; i++) {
    const a = (i * Math.PI) / 90
    const fold = a + 0.19 * Math.sin(4 * t + a)
    const radius =
      1 +
      0.1 * Math.sin(5 * fold) +
      0.06 * Math.sin(9 * fold + 2 * t) +
      0.045 * Math.cos(14 * fold) +
      0.018 * Math.sin(27 * fold + 5 * t)
    const x = 484 - 94 * t + 344 * t * radius * Math.cos(a)
    const y = 56 + 364 * t + 124 * t * radius * Math.sin(a)
    points.push({ x: Math.round(x), y: Math.round(y) })
  }
  return points
}
export const contours = Array.from({ length: 61 }, (_, i) => contour(1 - i / 61))

export const terrainColor = (index: number) =>
  `hsl(${187 - index * 0.31} 34% ${22 + index * 1.17}%)`
