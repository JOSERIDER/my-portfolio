import { contours } from './terrain'

// Cross sections of the portrait in half-resolution image coordinates.
// Each row gives the height and the left and right edges of the silhouette.
const profile = [
  [43, 159, 186],
  [54, 136, 216],
  [75, 109, 245],
  [106, 96, 267],
  [142, 98, 278],
  [178, 106, 288],
  [207, 101, 290],
  [236, 109, 282],
  [241, 112, 264],
  [265, 128, 265],
  [275, 136, 278],
  [297, 148, 300],
  [310, 134, 313],
  [330, 85, 362],
  [367, 20, 362],
  [405, 6, 362],
  [478, 0, 362],
] as const

function section(y: number) {
  const index = profile.findIndex(([height]) => height >= y)
  const [bottom, l, r] = profile[index] ?? profile[profile.length - 1]!
  const [top, left, right] = profile[index - 1] ?? profile[0]
  const f = (y - top) / Math.max(1, bottom - top)
  return [left + (l - left) * f, right + (r - right) * f] as const
}

export function samplePortrait(photo: HTMLImageElement) {
  const texture = document.createElement('canvas')
  texture.width = 724
  texture.height = 1086
  const ctx = texture.getContext('2d')
  if (!ctx) return
  ctx.drawImage(photo, 0, 0, texture.width, texture.height)
  const pixels = ctx.getImageData(0, 0, 724, 1086)
  const data = pixels.data
  for (let i = 0; i < data.length; i += 4) {
    const light = (data[i]! * 0.3 + data[i + 1]! * 0.5 + data[i + 2]! * 0.2) / 255
    data[i] = 128 + light * 115
    data[i + 1] = 220 + light * 35
    data[i + 2] = 218 + light * 30
    data[i + 3] = Math.min(255, light * 330 + 30)
  }
  ctx.putImageData(pixels, 0, 0)

  // Sample a cylindrical surface. The nose, eye sockets and chin give the
  // front of each ring depth even on the shaded side of the photograph.
  function slice(y: number) {
    const [left, right] = section(y)
    return contours[0]!.map((_, i) => {
      const angle = (i * Math.PI) / 90
      const x = (left + right + (right - left) * Math.cos(angle)) / 2
      const light =
        data[(Math.round(y * 2) * 724 + Math.min(723, Math.round(x * 2))) * 4 + 3]! / 255
      const bump = (cx: number, cy: number, w: number, h: number) =>
        Math.exp(-(((x - cx) / w) ** 2 + ((y - cy) / h) ** 2))
      const face =
        34 * bump(176, 220, 15, 37) +
        13 * bump(183, 283, 38, 26) -
        14 * (bump(148, 193, 23, 11) + bump(216, 184, 23, 11))
      const z = Math.sin(angle) * ((right - left) * 0.39 + (i <= 90 ? face + light * 9 : 0))
      return { x, y: y - z * 0.105 - light * 2.5, z }
    })
  }
  const lines = contours.flatMap((_, i) =>
    [0, 1, 2].map((j) => slice(478 - ((i * 3 + j) * 435) / (contours.length * 3 - 1))),
  )
  const rings = contours.map((_, i) => lines[i * 3]!)
  ctx.globalCompositeOperation = 'destination-in'
  ctx.beginPath()
  for (const line of lines) {
    ctx.moveTo(line[0]!.x * 2, line[0]!.y * 2)
    for (const point of line.slice(1, 91)) ctx.lineTo(point.x * 2, point.y * 2)
  }
  ctx.lineWidth = 2.2
  ctx.stroke()
  return { texture, rings }
}
