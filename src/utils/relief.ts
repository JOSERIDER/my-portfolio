// A sea of lines in WebGL. Words rise from its surface, and each wave that crosses the
// screen carries one group of words away and leaves the next one behind.

const vertexSource = `#version 300 es
precision highp float;
in vec2 place;
uniform vec4 camera; // height, distance, pitch and focal length
uniform vec2 lens; // aspect ratio and vertical shift
uniform vec3 field; // width and depth of the words, and half the width of the sea
uniform sampler2D before, after;
uniform vec2 letters; // height of the words and how much of them has risen
uniform vec4 water; // time, height of the swell, position and height of the great wave
uniform float mountains;
uniform vec4 touch; // position, strength and age of the pointer
out vec3 ground;
out float ink;
out float foam;

float relief(sampler2D words, vec2 at) {
  vec2 uv = at / field.xy + .5;
  if (any(lessThan(uv, vec2(0))) || any(greaterThan(uv, vec2(1)))) return 0.;
  return textureLod(words, uv, 1.8).r * .6 + textureLod(words, uv, 3.2).r * .4;
}
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
    mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float ridge(vec2 p) {
  float sum = 0., size = .55;
  for (int i = 0; i < 4; i++) {
    float crest = 1. - abs(noise(p) * 2. - 1.);
    sum += crest * crest * size;
    p = p * 2.07 + 11.3;
    size *= .48;
  }
  return sum;
}

void main() {
  float s = place.x, t = place.y;
  float inner = field.x * .62;
  float x = inner * s + (field.z - inner) * s * s * s * s * s;
  float z = field.y * .72 * t + (t < 0. ? 12. : 1.6) * t * t * t * t * t;
  float time = water.x;

  float swell = sin(x * 1.1 + z * .7 - time) * .5
    + sin(x * 2.2 - z * 1.6 - time * 1.4) * .3
    + sin(z * 3.7 + x * .8 - time * 2.) * .2;
  // The front bends like a real wave: a long back on its left and a steep face on its right.
  float d = x - water.z + sin(z * 1.2 + time * .25) * .22 + z * .16;
  float wave = exp(-d * d / (d < 0. ? .95 : .1)) * water.w;
  float side = smoothstep(-.12, .12, d);
  ink = mix(relief(after, vec2(x, z)), relief(before, vec2(x, z)), side) * letters.y;
  foam = exp(-d * d / (d < 0. ? .14 : .03)) * step(.01, water.w);

  // Calm water around the words keeps them readable.
  float calm = 1. - .72 * letters.y * exp(-pow(abs(z) / (field.y * .62), 4.));
  float y = swell * water.y * calm + ink * letters.x + wave;
  float away = smoothstep(-.4, -5.5, z);
  y += mountains * ridge(vec2(x * .42 + 3.1, z * .42)) * (.25 + 2.3 * away) * 1.15;
  vec2 reach = vec2(x, z) - touch.xy;
  float near = dot(reach, reach);
  y += touch.z * exp(-near * 5.) * sin(sqrt(near) * 13. - touch.w * 7.) * .16;

  ground = vec3(x, y, z);
  vec3 view = ground - vec3(0, camera.x, camera.y);
  float up = view.y * cos(camera.z) - view.z * sin(camera.z);
  float depth = -view.y * sin(camera.z) - view.z * cos(camera.z);
  gl_Position = vec4(view.x * camera.w / lens.x, up * camera.w - lens.y * depth,
    (depth * 40.1 - 8.) / 39.9, depth);
}`

const fragmentSource = `#version 300 es
precision highp float;
in vec3 ground;
in float ink;
in float foam;
uniform vec4 camera;
uniform vec3 field;
uniform vec3 deep; // color of the stage
uniform vec2 pen; // distance between lines and their width in pixels
uniform vec2 letters;
uniform float mountains, light;
out vec4 color;

vec3 dawn(float x) {
  vec3 a = vec3(.953, .596, .404), b = vec3(.973, .702, .404), c = vec3(.969, .914, .820),
    d = vec3(.722, .949, .902), e = vec3(.576, .800, .745);
  x = clamp(x, 0., 1.) * 4.;
  return x < 1. ? mix(a, b, x) : x < 2. ? mix(b, c, x - 1.) : x < 3. ? mix(c, d, x - 2.) : mix(d, e, x - 3.);
}

void main() {
  float row = ground.z / pen.x;
  float grain = fwidth(row);
  float line = 1. - smoothstep(pen.y * .5 - .5, pen.y * .5 + .5, abs(fract(row) - .5) / grain);
  // Far away the lines are thinner than a pixel, so they become an even haze.
  line = mix(line, .3, smoothstep(.3, .75, grain));
  float word = smoothstep(.12, .8, ink);
  float peak = clamp(ground.y * .45, 0., 1.) * mountains;
  vec3 warm = dawn(ground.x / field.x + .5);
  // Light from the upper left shapes the slopes of the letters.
  vec3 normal = normalize(cross(dFdx(ground), dFdy(ground)));
  float sun = clamp(dot(normal * sign(normal.y), normalize(vec3(-.55, .75, .35))), 0., 1.);
  vec3 body = mix(deep, warm * (.52 + .5 * sun), word * .86 + peak * .1);
  body += vec3(.03, .12, .13) * smoothstep(.0, .3, ground.y) * (1. - word) * (1. - mountains);
  vec3 stroke = mix(vec3(.17, .47, .52), vec3(.576, .8, .745), clamp(ground.y * 1.2 + .15, 0., 1.));
  stroke = mix(stroke, mix(warm, vec3(1), .55), max(word, peak));
  stroke = mix(stroke, vec3(.95, .99, .97), foam * .9);
  float strength = mix(.5, 1., max(max(word, foam), peak));
  float haze = 1. - smoothstep(4.5, 12.5, length(ground - vec3(0, camera.x, camera.y)));
  color = vec4(mix(deep, mix(body, stroke, line * strength), haze * light), 1);
}`

export interface ReliefFrame {
  camera: [height: number, distance: number, pitch: number, focal: number]
  lens: [aspect: number, shift: number]
  /** Group of words to the right and to the left of the great wave. */
  groups: [before: number, after: number]
  letters: [height: number, risen: number]
  water: [time: number, swell: number, front: number, height: number]
  touch: [x: number, z: number, strength: number, age: number]
  mountains: number
  light: number
  deep: [number, number, number]
  /** Distance between lines in the scene and their width in pixels. */
  pen: [number, number]
}

interface Row {
  text: string
  size: number
  rise: number
  height: number
}

// Set a group like a poster, where every row fills the width. Of all the ways to break the
// words into rows, keep the one that covers the most of the sheet.
function arrange(
  context: CanvasRenderingContext2D,
  words: string[],
  font: string,
  width: number,
  height: number,
) {
  let best: Row[] = []
  let cover = 0
  context.font = `800 100px ${font}`
  for (let cuts = 0; cuts < 2 ** (words.length - 1); cuts++) {
    const lines = [words[0]!]
    words.slice(1).forEach((word, i) => {
      if (cuts & (1 << i)) lines.push(word)
      else lines[lines.length - 1] += ' ' + word
    })
    const rows = lines.map((text) => {
      const box = context.measureText(text)
      const scale = width / (box.actualBoundingBoxLeft + box.actualBoundingBoxRight)
      const rise = box.actualBoundingBoxAscent * scale
      return { text, size: scale * 100, rise, height: rise + box.actualBoundingBoxDescent * scale }
    })
    const gaps = (rows.length - 1) * height * 0.07
    const total = rows.reduce((sum, row) => sum + row.height, 0)
    const fit = Math.min(1, (height - gaps) / total)
    // No technology should look much more important than the others.
    const sizes = rows.map((row) => row.size)
    const balance = Math.min(1, (1.7 * Math.min(...sizes)) / Math.max(...sizes))
    const score = total * fit * fit * balance * balance
    if (score <= cover) continue
    cover = score
    best = rows.map((row) => ({
      ...row,
      size: row.size * fit,
      rise: row.rise * fit,
      height: row.height * fit,
    }))
  }
  return best
}

export function createRelief(canvas: HTMLCanvasElement, groups: string[][], font: string) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false })
  if (!gl) return
  const program = gl.createProgram()!
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)

  // The vertices concentrate around the words, where the surface has the finest detail.
  const [columns, rows] = window.innerWidth < 900 ? [300, 380] : [620, 340]
  const places = new Float32Array((columns + 1) * (rows + 1) * 2)
  const triangles = new Uint32Array(columns * rows * 6)
  for (let row = 0, i = 0, k = 0; row <= rows; row++)
    for (let column = 0; column <= columns; column++, i++) {
      places[i * 2] = (column / columns) * 2 - 1
      places[i * 2 + 1] = (row / rows) * 2 - 1
      if (row === rows || column === columns) continue
      const below = i + columns + 1
      triangles.set([i, below, i + 1, i + 1, below, below + 1], k)
      k += 6
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, places, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, triangles, gl.STATIC_DRAW)
  const place = gl.getAttribLocation(program, 'place')
  gl.enableVertexAttribArray(place)
  gl.vertexAttribPointer(place, 2, gl.FLOAT, false, 0, 0)

  const uniforms = new Map<string, WebGLUniformLocation | null>()
  const at = (name: string) => {
    if (!uniforms.has(name)) uniforms.set(name, gl.getUniformLocation(program, name))
    return uniforms.get(name)!
  }
  // The last texture stays empty, for a sea without words.
  const textures = [...groups, []].map(() => gl.createTexture())
  const field = [1, 1]

  /** Draw every group again for a field of another shape. */
  function resize(width: number, depth: number) {
    if (Math.abs(field[0]! - width) < 0.01 && Math.abs(field[1]! - depth) < 0.01) return
    field[0] = width
    field[1] = depth
    const sheet = document.createElement('canvas')
    const ratio = width / depth
    sheet.width = Math.round(Math.min(2048, 1024 * Math.sqrt(ratio)))
    sheet.height = Math.round(sheet.width / ratio)
    const context = sheet.getContext('2d')!
    textures.forEach((texture, i) => {
      context.fillStyle = 'black'
      context.fillRect(0, 0, sheet.width, sheet.height)
      const words = groups[i]
      if (words) {
        const gap = sheet.height * 0.07
        const rows = arrange(context, words, font, sheet.width * 0.97, sheet.height * 0.97)
        let y =
          (sheet.height - rows.reduce((sum, row) => sum + row.height, gap * (rows.length - 1))) / 2
        context.fillStyle = 'white'
        context.textAlign = 'center'
        for (const { text, size, rise, height } of rows) {
          context.font = `800 ${size}px ${font}`
          context.fillText(text, sheet.width / 2, y + rise)
          y += height + gap
        }
      }
      gl!.bindTexture(gl!.TEXTURE_2D, texture)
      gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.R8, gl!.RED, gl!.UNSIGNED_BYTE, sheet)
      gl!.generateMipmap(gl!.TEXTURE_2D)
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR_MIPMAP_LINEAR)
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE)
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE)
    })
  }

  function draw(frame: ReliefFrame) {
    gl!.viewport(0, 0, canvas.width, canvas.height)
    gl!.clearColor(...frame.deep, 1)
    gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT)
    if (frame.light <= 0) return
    frame.groups.forEach((group, unit) => {
      gl!.activeTexture(gl!.TEXTURE0 + unit)
      gl!.bindTexture(gl!.TEXTURE_2D, textures[Math.min(group, textures.length - 1)]!)
      gl!.uniform1i(at(unit ? 'after' : 'before'), unit)
    })
    gl!.uniform4f(at('camera'), ...frame.camera)
    gl!.uniform2f(at('lens'), ...frame.lens)
    gl!.uniform3f(at('field'), field[0]!, field[1]!, 9)
    gl!.uniform2f(at('letters'), ...frame.letters)
    gl!.uniform4f(at('water'), ...frame.water)
    gl!.uniform4f(at('touch'), ...frame.touch)
    gl!.uniform1f(at('mountains'), frame.mountains)
    gl!.uniform1f(at('light'), frame.light)
    gl!.uniform3f(at('deep'), ...frame.deep)
    gl!.uniform2f(at('pen'), ...frame.pen)
    gl!.drawElements(gl!.TRIANGLES, triangles.length, gl!.UNSIGNED_INT, 0)
  }

  return { resize, draw }
}
