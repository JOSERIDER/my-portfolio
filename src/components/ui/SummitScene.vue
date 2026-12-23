<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { useCanvasScene } from '@/composables/useCanvasScene'
import { clamp, createMist, lightShape, readShapes, shadeShape } from '@/utils/scenery'
import returnToTheRidge from '@/assets/contours/returnToTheRidge.svg?raw'

const canvas = useTemplateRef('canvas')
const ridges = readShapes(returnToTheRidge).map((shape, i, { length }) => ({
  shape,
  near: i / (length - 1),
}))
function prepare(context: CanvasRenderingContext2D) {
  return {
    lights: ridges.map(({ shape }) => lightShape(context, shape, '#f39867')),
    night: createMist('#54727e'),
    dawn: createMist('#f2cba6'),
  }
}
let art: ReturnType<typeof prepare> | undefined

useCanvasScene(canvas, (context, { width, height, viewport, pin, top, phase, strength }) => {
  art ??= prepare(context)
  const small = width < 900
  const moving = strength > 0
  // Without motion, the scene rests at a fixed moment of the dawn.
  const day = moving ? pin : 0.6
  const entered = moving ? clamp((viewport * 0.85 - top) / (viewport * 0.85)) : 1
  const landing = (1 - entered) ** 4
  const box = {
    x: small ? -0.24 * width : 0,
    y: (small ? 0.6 : 0.45) * height,
    width: (small ? 1.45 : 1) * width,
    height: (small ? 0.56 : 0.7814) * height,
  }
  const stretch = 1.06 * (1.22 - 0.22 * entered)

  ridges.forEach(({ shape, near }, i) => {
    // The far peaks surface first and the nearest ridge closes the scene.
    const y = box.y + landing * (near * 0.46 - 0.13) * viewport
    const x =
      box.x + box.width * 0.4 * (1 - stretch) + (near - 0.5) * (moving ? pin : 0) * -0.05 * width
    context.save()
    context.transform((box.width * stretch) / shape.width, 0, 0, box.height / shape.height, x, y)
    context.globalAlpha = 1
    context.fillStyle = shadeShape(context, shape, '#0f3444', 0.72 - 0.5 * day)
    context.fill(shape.outline)
    context.globalAlpha = (0.06 + 0.9 * day) * (1 - near * 0.45)
    context.fillStyle = art!.lights[i]!
    context.fill(shape.outline)
    context.restore()
    if (i % 2) return
    // Fog settles in the valleys and warms up with the day.
    const mist = (0.12 + 0.5 * day) * (1 - near * 0.4)
    for (const [bank, amount] of [
      [art!.night, 1 - day],
      [art!.dawn, day],
    ] as const) {
      if (amount <= 0) continue
      context.globalAlpha = mist * amount
      context.drawImage(
        bank,
        x - (0.22 - Math.sin(phase * 0.35 + i) * 0.08) * box.width,
        y + (0.2 + near * 0.26) * box.height,
        box.width * 1.44,
        box.height * 0.44,
      )
    }
  })
})
</script>
<template>
  <canvas ref="canvas" class="scene" aria-hidden="true"></canvas>
</template>
<style scoped>
/* The sky above the ridges belongs to the stars and the daybreak. */
canvas {
  position: absolute;
  top: 38%;
  left: 0;
  width: 100%;
  height: 62%;
}
</style>
