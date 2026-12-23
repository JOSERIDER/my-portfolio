<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { useCanvasScene } from '@/composables/useCanvasScene'
import {
  clamp,
  createGlow,
  createMist,
  createRays,
  lightShape,
  readShapes,
  shadeShape,
  smooth,
  tint,
  traceSwell,
} from '@/utils/scenery'
import frameworks from '@/assets/contours/depth01Frameworks.svg?raw'
import languages from '@/assets/contours/depth02Languages.svg?raw'
import testing from '@/assets/contours/depth03Testing.svg?raw'
import tools from '@/assets/contours/depth04ToolsCloud.svg?raw'
import submergedRidge from '@/assets/contours/submergedRidge.svg?raw'

const props = defineProps<{
  /** Progress at which the headland hides the whole scene. */
  end: number
}>()
const covered = defineModel<boolean>('covered', { required: true })
const canvas = useTemplateRef('canvas')

// `lift` raises a current into the water of Experience while the panel enters.
const currents = [
  { source: frameworks, top: 0.0445, lift: 0.5 },
  { source: languages, top: 0.2055, lift: 0.27 },
  { source: testing, top: 0.3688, lift: 0.12 },
  { source: tools, top: 0.534, lift: 0 },
].map(({ source, ...place }) => ({ ...place, shape: readShapes(source)[0]! }))
const ridges = readShapes(submergedRidge).map((shape, i, { length }) => ({
  shape,
  near: i / (length - 1),
}))
// Depth from 0.2 to 1 sets the size, speed and brightness of each speck.
const plankton = Array.from({ length: 48 }, () => ({
  x: Math.random(),
  y: Math.random(),
  depth: 0.2 + Math.random() ** 2 * 0.8,
  phase: Math.random() * Math.PI * 2,
}))
const wrap = (value: number) => ((value % 1) + 1) % 1

// Gradients and textures never change, so they are created with the first frame.
function prepare(context: CanvasRenderingContext2D) {
  return {
    waters: currents.map(({ shape }) => shadeShape(context, shape)),
    glints: currents.map(({ shape }) => {
      const gradient = context.createLinearGradient(0, 0, 0, shape.height * 0.13)
      gradient.addColorStop(0, tint('#93ccbe', '#93ccbe', 0, 0.14))
      gradient.addColorStop(1, tint('#93ccbe', '#93ccbe', 0, 0))
      return gradient
    }),
    // The exported ridges share one color. Darken the nearest ones to tell them apart.
    slopes: ridges.map(({ shape, near }) =>
      shadeShape(context, shape, '#03141d', 0.1 + near * 0.75),
    ),
    lights: ridges.map(({ shape }) => lightShape(context, shape, '#58c8bd')),
    mist: createMist('#0d5a6b'),
    speck: createGlow('#b8f2e6', '#e6fff8'),
    rays: createRays('#92dfd3'),
  }
}
let art: ReturnType<typeof prepare> | undefined

useCanvasScene(canvas, (context, scene) => {
  const { width, height, viewport, pin, top, phase, strength, drift, elapsed } = scene
  const moving = strength > 0
  covered.value = moving && pin >= props.end
  // Nothing behind the headland is visible, so it costs nothing.
  if (covered.value) return
  art ??= prepare(context)
  const small = width < 900
  const ride = clamp((pin - 0.03) / 0.61)
  const entered = (viewport - top) / viewport

  // Skip the part of the surface that is still outside the viewport.
  context.save()
  context.beginPath()
  context.rect(0, -Math.max(0, top), width, viewport)
  context.clip()

  currents.forEach(({ shape, top: place, lift }, i) => {
    const y = place * height
    const begin = place * 1.05 - lift
    const settled = moving ? smooth((entered - begin) / (1.02 - begin)) : 1
    const spread = moving ? 2.6 : 1
    const stretch = 1 + (small ? 0.225 : 0.45) * (1 - settled)
    const shift = moving ? -pin * (0.14 + i * 0.34) * width : 0
    const rise = (1 - settled) * ((i + 1) * (small ? 0.0075 : 0.015) - lift) * viewport
    const scaleY = (height * 1.179 - y) / shape.height
    context.save()
    context.transform(
      ((width * spread) / shape.width) * stretch,
      0,
      0,
      scaleY,
      width / 2 + (shift - width / 2) * stretch,
      y + rise,
    )
    // The artwork is transparent below half its height.
    traceSwell(context, shape, phase + i * 1.4, (16 - i * 3) * strength, shape.height / 2)
    context.fillStyle = art!.waters[i]!
    context.fill()
    // The first glint waits until the light under the last wave has faded.
    context.globalAlpha = i || !moving ? 1 : clamp((entered - 0.11) / 0.15)
    context.fillStyle = art!.glints[i]!
    context.fill()
    context.restore()
  })

  if (moving) {
    const daylight = 0.75 * (1 - Math.min(1, pin * 2))
    if (daylight > 0) {
      context.save()
      context.globalAlpha = daylight
      context.transform(1, 0, -0.25, 1, 0, 0)
      const x = (-0.1 - pin * 0.24 + Math.sin(phase * 0.3) * 0.02) * width
      context.drawImage(art.rays, x, -height * 0.1, width * 1.5, height * 0.9)
      context.restore()
    }
    context.globalAlpha = 0.72 * ride
    context.fillStyle = '#041b26'
    context.fillRect(0, 0, width, height)
  }

  const bed = moving
    ? { top: 0.5, height: 0.84 }
    : { top: small ? 0.72 : 0.6021, height: small ? 0.55 : 0.74 }
  const spread = moving ? 2.1 : 1
  ridges.forEach(({ shape, near }, i) => {
    const x = moving ? -pin * (0.22 + near * 0.82) * width : 0
    const y = bed.top * height + (moving ? (1 - ride) * (0.04 + near * 0.16) * height : 0)
    context.save()
    context.transform(
      (width * spread) / shape.width,
      0,
      0,
      (height * bed.height) / shape.height,
      x,
      y,
    )
    context.globalAlpha = 1
    context.fillStyle = art!.slopes[i]!
    context.fill(shape.outline)
    // Only the far ridges show enough of their slope to catch the light.
    if (moving && i < 4) {
      context.globalAlpha = (0.15 + 0.6 * ride) * (1 - near * 0.45)
      context.fillStyle = art!.lights[i]!
      context.fill(shape.outline)
    }
    context.restore()
    if (moving && i % 2 === 0) {
      context.globalAlpha = 0.5 * ride * (1 - near * 0.4)
      context.drawImage(
        art!.mist,
        x - (0.2 - Math.sin(phase * 0.35 + i) * 0.08) * width,
        y + (0.2 + near * 0.26) * height * bed.height,
        width * spread * 1.2,
        height * bed.height * 0.44,
      )
    }
  })

  if (moving) {
    const seconds = Math.min(100, elapsed) / 1000
    for (const speck of plankton) {
      // The scroll pushes the specks against the direction of travel.
      speck.x = wrap(speck.x - drift * speck.depth * seconds * 0.9)
      speck.y = wrap(speck.y - speck.depth * seconds * 0.018)
      const size = speck.depth * height * 0.022
      context.globalAlpha =
        (0.25 + 0.75 * ride) * speck.depth * (0.45 + 0.35 * Math.sin(phase * 2.2 + speck.phase))
      context.drawImage(
        art.speck,
        speck.x * (width + size * 4) - size * 2 + Math.sin(phase * 1.4 + speck.phase) * size,
        speck.y * (height + size * 2) - size,
        size,
        size,
      )
    }
  }
  context.restore()
})
</script>
<template>
  <canvas ref="canvas" class="scene" aria-hidden="true"></canvas>
</template>
<style scoped>
canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
@media (prefers-reduced-motion: no-preference) {
  /* The first currents rise into the water of Experience above the stage. */
  canvas {
    top: -50svh;
    height: calc(100% + 50svh);
  }
}
</style>
