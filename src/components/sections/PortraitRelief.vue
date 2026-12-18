<script setup lang="ts">
import { onMounted, onUnmounted, useTemplateRef, watch } from 'vue'
import { contours, terrainColor } from '@/utils/terrain'
import { samplePortrait } from '@/utils/portrait'
import { ramp } from '@/utils/animation'

const props = defineProps<{ progress: number; remaining: number; prepare: boolean }>()
const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const mix = (a: number, b: number, t: number) => a + (b - a) * t
function ease(p: number, start: number, end: number) {
  const t = ramp(p, start, end)
  return t * t * (3 - 2 * t)
}

let observer: ResizeObserver | undefined
let paint: (() => void) | undefined
let portrait: ReturnType<typeof samplePortrait>
onMounted(() => {
  const layer = canvas.value
  const ctx = layer?.getContext('2d')
  const photo = layer?.parentElement?.querySelector<HTMLImageElement>('.portrait')
  const scene = document.getElementById('proceso')
  const stage = scene?.querySelector<HTMLElement>('.expedition')
  const map = stage?.querySelector<HTMLElement>('.terrain')
  if (!layer || !ctx || !photo || !scene || !stage || !map) return

  const resize = () => {
    const w = layer.clientWidth,
      h = layer.clientHeight
    const ratio = Math.min(devicePixelRatio, 2)
    layer.width = w * ratio
    layer.height = h * ratio
    ctx.scale(ratio, ratio)
    const box = map.getBoundingClientRect()
    const base = stage.getBoundingClientRect()
    const targetX = box.left,
      targetY = box.top - base.top
    const photoWidth = photo.clientWidth,
      photoHeight = photo.clientHeight
    const fit = getComputedStyle(photo).objectFit === 'contain' ? Math.min : Math.max
    const scale = fit(photoWidth / 362, photoHeight / 543)
    const left = (photoWidth - 362 * scale) / 2
    const top = (photoHeight - 543 * scale) * 0.3
    const centered = Math.min(w / 395, h / 515)

    paint = () => {
      const p = props.progress
      // The expedition is already approaching from below. Hold it in the
      // viewport until its own sticky stage takes over.
      const offset = props.remaining
      stage.style.translate = offset ? `0 ${-offset}px` : ''
      const style = stage.style
      const sun = ease(p, 0.62, 0.79)
      style.setProperty('--sun', String(sun))
      style.setProperty('--rise', `${(1 - sun) * 130}px`)
      style.setProperty('--rock', String(ease(p, 0.74, 0.85)))
      style.setProperty('--route', String(ease(p, 0.83, 0.94)))
      style.setProperty('--trace', String(1 - ease(p, 0.82, 0.955)))
      style.setProperty('--thread', String(1 - ease(p, 0.95, 1)))
      style.setProperty('--copy', String(ease(p, 0.81, 0.97)))
      style.setProperty('--drift', `${(1 - ease(p, 0.81, 0.97)) * 26}px`)
      style.setProperty('--markers', String(ease(p, 0.88, 0.99)))
      stage.inert = p < 0.98
      ctx.clearRect(0, 0, w, h)
      if ((!p && !props.prepare) || p >= 0.86) return
      if (!portrait && photo.complete && photo.naturalWidth) portrait = samplePortrait(photo)
      if (!portrait || !p) return

      const lift = ease(p, 0.285, 0.48)
      const size = mix(scale, centered, lift)
      const x = mix(left, w / 2 - 181 * centered, lift)
      const y = mix(top, h / 2 - 255 * centered, lift)
      const tilt = ease(p, 0.46, 0.81)
      const pitch = Math.sin(tilt * Math.PI)
      ctx.save()
      if (p < 0.55) {
        ctx.beginPath()
        ctx.rect(0, 0, mix(photoWidth, w, lift), mix(photoHeight, h, lift))
        ctx.clip()
        ctx.globalAlpha = ease(p, 0, 0.2) * (1 - ease(p, 0.455, 0.55))
        ctx.drawImage(portrait.texture, x, y, 362 * size, 543 * size)
      }
      ctx.restore()
      ctx.save()
      ctx.lineJoin = 'round'
      const visibility = ease(p, 0.39, 0.55) * (1 - ease(p, 0.76, 0.86))
      if (!visibility) {
        ctx.restore()
        return
      }
      // A warm band travels from the base to the summit as the sun rises.
      const crest = 74 * ease(p, 0.47, 0.77) - 7
      for (const [i, ring] of portrait.rings.entries()) {
        const target = contours[i]!
        const t = ease(p, 0.48 + 0.055 * (1 - i / 60), 0.81)
        ctx.beginPath()
        for (let j = 0; j < ring.length; j++) {
          const point = ring[j]!,
            end = target[j]!
          const px = mix(x + size * point.x, targetX + (end.x * box.width) / 800, t)
          const py = mix(y + size * point.y, targetY + (end.y * box.width) / 800, t)
          ctx.lineTo(px + pitch * size * point.z * 0.34, py + pitch * size * (point.z * 0.42 - 16))
        }
        ctx.closePath()
        ctx.globalAlpha = ease(p, 0.61, 0.8) * (1 - ease(p, 0.79, 0.86))
        ctx.fillStyle = terrainColor(i)
        ctx.fill()
        ctx.globalAlpha = visibility * (i % 5 ? 0.6 : 1)
        ctx.strokeStyle = i % 5 ? '#b8f2e6' : '#faf3dd'
        ctx.lineWidth = i % 5 ? 0.85 : 1.55
        ctx.stroke()
        const glow = 1 - ramp(Math.abs(crest - i), 0, 4)
        if (glow > 0) {
          ctx.globalAlpha = visibility * glow
          ctx.lineWidth = 1.9
          ctx.strokeStyle = '#ffa69e'
          ctx.stroke()
        }
      }
      ctx.restore()
    }
    paint()
  }
  observer = new ResizeObserver(resize)
  for (const el of [layer, photo, map]) observer.observe(el)
  photo.addEventListener('load', resize, { once: true })
  resize()
})
watch(
  () => [props.progress, props.remaining, props.prepare],
  () => paint?.(),
)
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <canvas ref="canvas" class="absolute inset-0 size-full pointer-events-none" aria-hidden="true" />
</template>
