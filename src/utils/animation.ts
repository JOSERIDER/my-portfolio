export const ramp = (value: number, start: number, end: number) =>
  Math.min(1, Math.max(0, (value - start) / (end - start)))
