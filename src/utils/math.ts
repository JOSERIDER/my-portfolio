export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))

export const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount

/** Rise from 0 to 1 while the value goes from `start` to `end`, slowly at both ends. */
export function smoothstep(value: number, start = 0, end = 1) {
  const t = clamp((value - start) / (end - start))
  return t * t * (3 - 2 * t)
}
