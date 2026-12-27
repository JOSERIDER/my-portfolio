<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { useCanvasScene, type CanvasScene } from '@/composables/useCanvasScene'
import { clamp, smoothstep } from '@/utils/math'
import { createGlow, createRays, fade } from '@/utils/scenery'

type Band = (typeof bands)[number]

const canvas = useTemplateRef('canvas')
// Each band of water sweeps up the screen between its rise and its exit. The first ones
// carry the light of the shore. They also leave last, so the deep water never meets Experience.
const bands = [
  { rise: 0.1, exit: 0.62, colors: ['#d5ece2', '#a9d8cd'], length: 1.1, offset: 0 },
  { rise: 0.15, exit: 0.57, colors: ['#93ccbe', '#58a8ad'], length: 0.8, offset: 1.9 },
  { rise: 0.21, exit: 0.52, colors: ['#3f97a3', '#0b6076'], length: 1.35, offset: 3.4 },
  { rise: 0.28, exit: 0.46, colors: ['#0f7085', '#073d4b'], length: 0.95, offset: 5 },
] as const
// Share of the scroll that an edge takes to cross the screen.
const reach = 0.24
// Places across the screen, from 0 to 1, where the edges of a band are drawn.
const steps = Array.from({ length: 49 }, (_, i) => i / 48)
const foamColor = '#f3fbf6'
const glow = createGlow(foamColor)
const rays = createRays('#b8f2e6')
// Unrelated to the even spacing of x, so the drops never line up.
const scatter = (i: number) => Math.abs(Math.sin((i + 1) * 12.9898) * 43758.5453) % 1
const drops = Array.from({ length: 54 }, (_, i) => ({
  x: (i * 0.618034) % 1,
  seed: scatter(i),
  size: 0.3 + ((i * 0.732051) % 1) * 0.7,
}))

/** Height of an edge, from below the screen to above it, with room for the tallest crest. */
const levelOf = (start: number, { height, pin }: CanvasScene) =>
  height * (1.22 - smoothstep((pin - start) / reach) * 1.44)

/** Shape of the water at x, from 0 to 1. The face of the wave leans over while it crosses. */
function bendAt(x: number, { length, offset }: Band, scene: CanvasScene) {
  const { height, pin, phase, strength } = scene
  const turn = x * Math.PI * 2
  const swell = height * 0.045 * strength
  return (
    Math.sin(turn * length + phase + offset) * swell +
    Math.sin(turn * length * 2.3 - phase * 1.4 + offset) * swell * 0.35 +
    Math.cos(turn * 0.5 + offset + pin * 5) * height * 0.07
  )
}

/** Fill the area between two edges, given as the height of each step. */
function fillBetween(
  context: CanvasRenderingContext2D,
  width: number,
  upper: number[],
  lower: number[],
) {
  context.beginPath()
  steps.forEach((x, i) => context.lineTo(x * width, upper[i]!))
  for (let i = steps.length - 1; i >= 0; i--) context.lineTo(steps[i]! * width, lower[i]!)
  context.closePath()
  context.fill()
}

function paintBand(context: CanvasRenderingContext2D, scene: CanvasScene, band: Band) {
  const { width, height, phase, strength } = scene
  const crest = levelOf(band.rise, scene)
  const wake = levelOf(band.exit, scene)
  if (crest > height * 1.21 || wake < -height * 0.21) return
  const bends = steps.map((x) => bendAt(x, band, scene))
  const top = bends.map((bend) => crest + bend)
  const bottom = bends.map((bend) => wake + bend * 0.8)
  const water = context.createLinearGradient(0, crest, 0, Math.min(wake, crest + height * 0.9))
  water.addColorStop(0, band.colors[0])
  water.addColorStop(1, band.colors[1])
  context.fillStyle = water
  fillBetween(context, width, top, bottom)

  // Foam runs along the crest and trails behind the wake.
  const foam = steps.map((x) => {
    const patch =
      0.35 + 0.5 * Math.sin(x * 17 + phase + band.offset) + 0.3 * Math.sin(x * 41 - phase * 1.6)
    return Math.max(0, patch) * height * 0.014 * strength
  })
  const belowTop = top.map((y, i) => y + foam[i]!)
  const aboveBottom = bottom.map((y, i) => y - foam[i]!)
  context.fillStyle = fade(foamColor, 0.85)
  fillBetween(context, width, top, belowTop)
  fillBetween(context, width, bottom, aboveBottom)
}

function paintDrop(context: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  context.drawImage(glow, x - radius, y - radius, radius * 2, radius * 2)
}

/** Inside the wave, shafts of light sweep past and bubbles race to the surface. */
function paintDepths(context: CanvasRenderingContext2D, scene: CanvasScene) {
  const { width, height, pin, phase } = scene
  const inside = Math.sin(Math.PI * clamp((pin - 0.3) / 0.38))
  if (inside <= 0.02) return
  context.save()
  context.globalAlpha = inside * 0.9
  context.transform(1, 0, -0.35, 1, 0, 0)
  context.drawImage(rays, (0.3 - pin) * width, 0, width * 1.6, height)
  context.restore()
  for (const { x, seed, size } of drops) {
    const sway = Math.sin(phase + seed * 9) * 0.008
    const y = 1.1 - ((seed + pin * (2 + size * 3) + phase * 0.03) % 1) * 1.2
    context.globalAlpha = inside * 0.6 * size
    paintDrop(context, (x + sway) * width, y * height, size * height * 0.02)
  }
}

/** Spray leaves the first crest and falls back into the water. */
function paintSpray(context: CanvasRenderingContext2D, scene: CanvasScene) {
  const { width, height, pin, phase, strength } = scene
  const band = bands[0]
  const amount = Math.sin(Math.PI * clamp((pin - band.rise) / reach))
  if (amount <= 0.02) return
  const crest = levelOf(band.rise, scene)
  for (const { x, seed, size } of drops) {
    const life = (seed + pin * 9 + phase * 0.12) % 1
    const jump = 4 * life * (1 - life) * height * 0.14 * size * strength
    const across = x + (life - 0.5) * 0.05
    const y = crest + bendAt(across, band, scene) - jump
    context.globalAlpha = amount * (1 - life)
    paintDrop(context, across * width, y, size * height * 0.016)
  }
}

useCanvasScene(canvas, (context, scene) => {
  if (!scene.strength || scene.pin <= 0 || scene.pin >= 1) return
  for (const band of bands) paintBand(context, scene, band)
  paintDepths(context, scene)
  paintSpray(context, scene)
})
</script>
<template>
  <div class="pinned crossing-wave" aria-hidden="true">
    <div class="lens"><canvas ref="canvas"></canvas></div>
  </div>
</template>
<style scoped>
.crossing-wave {
  display: none;
}
/* The wave overlaps the end of About and the arrival of Experience, and hides the cut between them. */
@media (prefers-reduced-motion: no-preference) {
  .crossing-wave {
    --gap: 50svh;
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
