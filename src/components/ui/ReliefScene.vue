<script setup lang="ts">
import { onMounted, onUnmounted, useTemplateRef } from 'vue'
import { usePinnedCanvas } from '@/composables/useCanvasScene'
import { createRelief } from '@/utils/relief'
import { clamp, smooth } from '@/utils/scenery'

const props = defineProps<{
  groups: string[][]
  /** Scroll for each group and for the whole pinned stage, in svh. */
  pace: number
  run: number
}>()
const emit = defineEmits<{
  /** Position between groups, where the wave crosses during the second half of each unit. */
  move: [position: number]
  /** The browser cannot draw the scene. */
  fail: []
}>()

const canvas = useTemplateRef('canvas')
let relief: ReturnType<typeof createRelief>
let idle = 0
let preparing = false
const pointer = { x: 0, y: 0, strength: 0, inside: false }
const touch = { x: 0, z: 0 }
const focal = 2.4
const away = 4.3
// Height of the scene that fits in the viewport at the distance of the words.
const span = (2 * away) / focal
// Portrait screens stack the words. Short screens leave less room under the title.
function frame(width: number, height: number) {
  const aspect = width / height
  const portrait = aspect < 1
  const short = !portrait && height < 560
  return {
    aspect,
    portrait,
    shift: portrait ? 0.16 : short ? 0.28 : 0.25,
    field: [
      Math.min(span * aspect * (portrait ? 0.88 : 0.8), 6.4),
      portrait ? 2.7 : short ? 1.85 : 2.3,
    ] as const,
  }
}
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount

const { refresh } = usePinnedCanvas(canvas, (scene, density) => {
  const { width, height, viewport, pin, top, phase, strength, elapsed } = scene
  const last = props.groups.length
  const position = Math.min(last, (pin * props.run) / props.pace)
  emit('move', strength ? position : -1)
  if (!strength) return
  // Visitors who land here, or who turn motion back on, need the scene at once.
  if (!relief) return void prepare()

  const { aspect, portrait, field, shift: rest } = frame(width, height)
  relief.resize(...field)

  const group = Math.min(last - 1, Math.floor(position))
  const crossing = clamp((position - group - 0.5) / 0.5)
  // The camera skims the sea on arrival, rises above the words and lands among the mountains.
  const arrival = smooth(((viewport - top) / viewport - 0.35) / 0.65)
  const landing = smooth((position - last + 0.5) / 0.5)
  const above = arrival * (1 - landing)
  const pitch = mix(0.2, 1.1, above)
  const eye = mix(1.05, Math.sin(pitch) * away, above)
  const distance = mix(3.4, Math.cos(pitch) * away, above)
  const shift = mix(0.12, rest, above)

  // Meet the pointer on the surface of the water.
  const ease = 1 - Math.exp(-Math.min(100, elapsed) / 160)
  pointer.strength += ((pointer.inside ? above : 0) - pointer.strength) * ease
  const up = (pointer.y + shift) / focal
  const fall = Math.sin(pitch) - up * Math.cos(pitch)
  if (fall > 0.05) {
    const reach = eye / fall
    touch.x += ((pointer.x * aspect * reach) / focal - touch.x) * ease
    touch.z += (distance - reach * (Math.cos(pitch) + up * Math.sin(pitch)) - touch.z) * ease
  }

  const edge = (span * aspect) / 2 + 1.5
  const night = smooth(position / (last - 0.2))
  const leaving = clamp((pin * props.run - (props.run - 100)) / 100)
  relief.draw({
    camera: [eye, distance, pitch, focal],
    lens: [aspect, shift],
    groups: [group, group + 1],
    letters: [portrait ? 0.15 : 0.24, arrival],
    water: [
      phase,
      mix(0.16, 0.12, above) * strength,
      mix(-edge, edge, smooth(crossing) * 0.6 + crossing * 0.4),
      crossing > 0 && crossing < 1 ? 0.85 * Math.sin(Math.PI * clamp(crossing)) ** 0.5 : 0,
    ],
    touch: [touch.x, touch.z, pointer.strength, phase],
    mountains: landing,
    light: 1 - smooth((leaving - 0.45) / 0.4),
    deep: [mix(7, 32, night) / 255, mix(61, 33, night) / 255, mix(75, 31, night) / 255],
    pen: [portrait ? 0.021 : 0.036, (portrait ? 0.9 : 1.15) * density],
  })
})

function follow(event: PointerEvent) {
  pointer.inside = event.pointerType === 'mouse'
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1
  pointer.y = 1 - (event.clientY / window.innerHeight) * 2
}
const leave = () => (pointer.inside = false)

async function prepare() {
  const element = canvas.value
  // With reduced motion the canvas has no size and nothing to draw.
  if (!element?.clientWidth || preparing || relief) return
  preparing = true
  const font = getComputedStyle(element).fontFamily
  await document.fonts.load(`800 100px ${font}`)
  relief = createRelief(element, props.groups, font)
  preparing = false
  if (!relief) return emit('fail')
  // Draw once out of sight, so the first visible frame has nothing left to compile or upload.
  relief.resize(...frame(element.clientWidth, element.clientHeight).field)
  relief.draw({
    camera: [1, 3, 0.2, focal],
    lens: [1, 0],
    groups: [0, 1],
    letters: [0, 0],
    water: [0, 0, 0, 0],
    touch: [0, 0, 0, 0],
    mountains: 0,
    light: 1,
    deep: [7 / 255, 61 / 255, 75 / 255],
    pen: [0.04, 1],
  })
  refresh()
}
function restore(event: Event) {
  event.preventDefault()
  if (event.type === 'webglcontextrestored') prepare()
  else relief = undefined
}
onMounted(() => {
  // Compile the shaders while the visitor is still at the start of the page.
  idle = window.setTimeout(prepare, 600)
  const panel = canvas.value?.closest<HTMLElement>('.panel')
  panel?.addEventListener('pointermove', follow, { passive: true })
  panel?.addEventListener('pointerleave', leave)
  canvas.value?.addEventListener('webglcontextlost', restore)
  canvas.value?.addEventListener('webglcontextrestored', restore)
})
onUnmounted(() => window.clearTimeout(idle))
</script>
<template>
  <canvas ref="canvas" aria-hidden="true"></canvas>
</template>
