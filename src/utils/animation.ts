export const ramp = (value: number, start: number, end: number) =>
  Math.min(1, Math.max(0, (value - start) / (end - start)))

export const smooth = (t: number) => t * t * (3 - 2 * t)
