<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { useCanvasScene } from '@/composables/useCanvasScene'
import { clamp, createGlow, createRays, smooth, tint } from '@/utils/scenery'

const canvas = useTemplateRef('canvas')
// Each band of water sweeps up the screen between its rise and its exit. The first ones
// carry the light of the shore. They also leave last, so the deep water never meets Experience.
const bands = [
  { rise: 0.1, exit: 0.62, colors: ['#d5ece2', '#a9d8cd'], length: 1.1, offset: 0 },
  { rise: 0.15, exit: 0.57, colors: ['#93ccbe', '#58a8ad'], length: 0.8, offset: 1.9 },
  { rise: 0.21, exit: 0.52, colors: ['#3f97a3', '#0b6076'], length: 1.35, offset: 3.4 },
  { rise: 0.28, exit: 0.46, colors: ['#0f7085', '#073d4b'], length: 0.95, offset: 5 },
] as const
const reach = 0.24
// Unrelated to the even spacing of x, so the drops never line up.
const scatter = (i: number) => Math.abs(Math.sin((i + 1) * 12.9898) * 43758.5453) % 1
const drops = Array.from({ length: 54 }, (_, i) => ({
  x: (i * 0.618034) % 1,
  seed: scatter(i),
  size: 0.3 + ((i * 0.732051) % 1) * 0.7,
}))
const steps = 48
let glow: HTMLCanvasElement | undefined
let rays: HTMLCanvasElement | undefined

useCanvasScene(canvas, (context, { width, height, pin, phase, strength }) => {
  if (!strength || pin <= 0 || pin >= 1) return
  glow ??= createGlow('#f3fbf6')
  const swell = height * 0.045 * strength
  // The face of the wave leans over while it crosses the screen.
  const surface = (x: number, { length, offset }: (typeof bands)[number]) => {
    const turn = (x / width) * Math.PI * 2
    return (
      Math.sin(turn * length + phase + offset) * swell +
      Math.sin(turn * length * 2.3 - phase * 1.4 + offset) * swell * 0.35 +
      Math.cos(turn * 0.5 + offset + pin * 5) * height * 0.07
    )
  }
  // From below the screen to above it, with room for the tallest crest.
  const level = (start: number) => height * (1.22 - smooth((pin - start) / reach) * 1.44)

  for (const band of bands) {
    const crest = level(band.rise)
    const wake = level(band.exit)
    if (crest > height * 1.21 || wake < -height * 0.21) continue
    const tops: number[] = []
    const ends: number[] = []
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * width
      const bend = surface(x, band)
      tops.push(crest + bend)
      ends.push(wake + bend * 0.8)
    }
    const fill = context.createLinearGradient(0, crest, 0, Math.min(wake, crest + height * 0.9))
    fill.addColorStop(0, band.colors[0])
    fill.addColorStop(1, band.colors[1])
    context.beginPath()
    tops.forEach((y, i) => context.lineTo((i / steps) * width, y))
    for (let i = steps; i >= 0; i--) context.lineTo((i / steps) * width, ends[i]!)
    context.closePath()
    context.fillStyle = fill
    context.fill()

    // Foam runs along the crest and trails behind the wake.
    context.fillStyle = tint('#f3fbf6', '#f3fbf6', 0, 0.85)
    for (const [edge, side] of [
      [tops, 1],
      [ends, -1],
    ] as const) {
      context.beginPath()
      edge.forEach((y, i) => context.lineTo((i / steps) * width, y))
      for (let i = steps; i >= 0; i--) {
        const x = i / steps
        const patch =
          0.35 + 0.5 * Math.sin(x * 17 + phase + band.offset) + 0.3 * Math.sin(x * 41 - phase * 1.6)
        const depth = Math.max(0, patch) * height * 0.014 * strength
        context.lineTo(x * width, edge[i]! + depth * side)
      }
      context.closePath()
      context.fill()
    }
  }

  // Inside the wave, shafts of light sweep past and bubbles race to the surface.
  const inside = Math.sin(Math.PI * clamp((pin - 0.3) / 0.38))
  if (inside > 0.02) {
    rays ??= createRays('#b8f2e6')
    context.save()
    context.globalAlpha = inside * 0.9
    context.transform(1, 0, -0.35, 1, 0, 0)
    context.drawImage(rays, (0.3 - pin) * width, 0, width * 1.6, height)
    context.restore()
    for (const { x, seed, size } of drops) {
      const y = 1.1 - ((seed + pin * (2 + size * 3) + phase * 0.03) % 1) * 1.2
      const radius = size * height * 0.02
      context.globalAlpha = inside * 0.6 * size
      context.drawImage(
        glow,
        (x + Math.sin(phase + seed * 9) * 0.008) * width - radius,
        y * height - radius,
        radius * 2,
        radius * 2,
      )
    }
    context.globalAlpha = 1
  }

  // Spray leaves the first crest and falls back into the water.
  const first = bands[0]
  const crest = level(first.rise)
  const spray = Math.sin(Math.PI * clamp((pin - first.rise) / reach))
  if (spray > 0.02)
    for (const { x, seed, size } of drops) {
      const life = (seed + pin * 9 + phase * 0.12) % 1
      const jump = 4 * life * (1 - life) * height * 0.2 * size * strength * 0.7
      const across = (x + (life - 0.5) * 0.05) * width
      const radius = size * height * 0.016
      context.globalAlpha = spray * (1 - life)
      context.drawImage(
        glow,
        across - radius,
        crest + surface(across, first) - jump - radius,
        radius * 2,
        radius * 2,
      )
    }
})
</script>
<template>
  <div class="pinned crossing-wave" aria-hidden="true">
    <div class="lens"><canvas ref="canvas" class="scene"></canvas></div>
  </div>
</template>
<style scoped>
.crossing-wave {
  display: none;
}
/* The wave overlaps the end of About and the arrival of Experience, and hides the cut between them. */
@media (prefers-reduced-motion: no-preference) {
  .crossing-wave {
    --gap: 100svh;
    display: block;
    position: relative;
    height: calc(200svh + var(--gap));
    margin-block: -100svh;
    pointer-events: none;
    overflow-anchor: none;
  }
  .crossing-wave::before {
    content: '';
    position: absolute;
    inset: 100svh 0;
    z-index: -1;
    background: var(--foam);
  }
  .lens {
    position: sticky;
    top: 0;
    z-index: 2;
    height: 100svh;
  }
  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
}
</style>
