import {
  BufferGeometry,
  Matrix4,
  InstancedMesh,
  ConeGeometry,
  IcosahedronGeometry,
  MeshBasicMaterial,
  PlaneGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  OrthographicCamera,
  Points,
  PointsMaterial,
  Raycaster,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from 'three'
import { contours } from './terrain'
import { ramp } from './animation'
import vertexShader from './strata.vert?raw'
import fragmentShader from './strata.frag?raw'

// Ring numbers from summit to foothills. Both sides of a cut share the same ring.
const cuts = [0, 26, 38, 49, contours.length]
const elevation = 0.36
const columns = contours[0]!.length

function stratum(start: number, end: number) {
  const vertices: number[] = []
  const levels: number[] = []
  const indices: number[] = []
  // Undo the SVG's orthographic projection. At the initial camera pitch every
  // vertex lands on its original path in the 800 by 600 map.
  for (let row = start; row <= end; row++) {
    const t = row / contours.length
    const center = 56 + 364 * t
    const ring = contours[contours.length - row]
    for (let i = 0; i < columns; i++) {
      const point = ring?.[i] ?? { x: 484, y: 56 }
      vertices.push(
        point.x - 400,
        (300 - center) / Math.sqrt(1 - elevation ** 2),
        (point.y - center) / elevation,
      )
      levels.push(row, 0)
      if (row === start) continue
      const a = (row - start) * columns + i
      const b = (row - start) * columns + ((i + 1) % columns)
      indices.push(a - columns, b - columns, a, b - columns, b, a)
    }
  }
  // Separate cap vertices preserve a sharp edge and expose the interior.
  for (const row of [start, end]) {
    if (!row) continue
    const hub = vertices.length / 3
    vertices.push(84 - (94 * row) / contours.length, vertices[(row - start) * columns * 3 + 1]!, 0)
    levels.push(row, 1)
    for (let i = 0; i < columns; i++) {
      const source = ((row - start) * columns + i) * 3
      vertices.push(vertices[source]!, vertices[source + 1]!, vertices[source + 2]!)
      levels.push(row, 1)
      indices.push(hub, hub + 1 + i, hub + 1 + ((i + 1) % columns))
    }
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geo.setAttribute('level', new Float32BufferAttribute(levels, 2))
  geo.setIndex(indices)
  return geo
}

// Anchor the forest and loose stones to the same displaced vertices as the slope.
function hillside(terrain: BufferGeometry, trees: boolean) {
  const position = terrain.getAttribute('position')
  const count = trees ? 210 : 160
  const mesh = new InstancedMesh(
    trees ? new ConeGeometry(1, 5, 6).translate(0, 2, 0) : new IcosahedronGeometry(1),
    new MeshBasicMaterial({ color: trees ? 0x123934 : 0x697772, transparent: true }),
    count,
  )
  const matrix = new Matrix4()
  for (let i = 0; i < count; i++) {
    const source = (i * 137 + (trees ? 29 : 0)) % (columns * 11)
    const x = position.getX(source),
      z = position.getZ(source)
    const y =
      position.getY(source) +
      Math.sin(x * 0.034 + z * 0.018) * 7 +
      Math.sin(z * 0.053 - x * 0.025) * 5 +
      Math.sin(x * 0.15 + z * 0.09) * 2.5 +
      Math.cos(z * 0.32) * 1.3
    const scale = 0.62 + Math.sin(i * 12.01) ** 2 * 1.35
    matrix.makeScale(scale, scale, scale).setPosition(x, y, z)
    mesh.setMatrixAt(i, matrix)
  }
  return mesh
}

export function createStrata(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true })
  const scene = new Scene()
  const camera = new OrthographicCamera(-400, 400, 300, -300, 1, 4000)
  const raycaster = new Raycaster()
  const approach = { value: 0 },
    pulse = { value: 0 },
    scan = { value: 0 },
    fold = { value: 0 },
    split = { value: 0 }
  const blocks = cuts.slice(1).map((end, i) => {
    const start = cuts[i]!
    const material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      side: DoubleSide,
      uniforms: {
        approach,
        pulse,
        scan,
        fold,
        split,
        band: { value: i },
        edges: { value: new Vector2(start, end) },
        focus: { value: 0 },
      },
    })
    const mesh = new Mesh(stratum(start, end), material)
    scene.add(mesh)
    return mesh
  })

  const details = blocks.slice(1).flatMap((block) => {
    const objects = [hillside(block.geometry, true), hillside(block.geometry, false)]
    block.add(...objects)
    return objects
  })

  const beam = new Mesh(
    new PlaneGeometry(785, 785),
    new ShaderMaterial({
      uniforms: { scan },
      transparent: true,
      side: DoubleSide,
      depthWrite: false,
      vertexShader: `
      varying vec2 plane;
      void main(){
        plane=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
      fragmentShader: `
      uniform float scan;
      varying vec2 plane;
      void main(){
        float r=length(plane);
        float edge=exp(-abs(r-.95)*170.);
        float grid=1.-smoothstep(.0,.04,min(abs(fract(plane.x*9.)-.5),abs(fract(plane.y*9.)-.5)));
        float strength=smoothstep(.04,.18,scan)*(1.-smoothstep(.84,1.,scan));
        float a=(1.-smoothstep(.88,.96,r))*(.084+grid*.12)+edge*.9;
        gl_FragColor=vec4(.45,1.,.92,strength*a);
      }
    `,
    }),
  )
  beam.rotation.x = -Math.PI / 2
  scene.add(beam)
  // Deterministic suspended flecks retrace their flight on reverse scroll.
  const dustGeometry = new BufferGeometry()
  const particles = new Float32Array(360 * 3)
  for (let i = 0; i < particles.length; i += 3) {
    const a = i * 2.39996
    const r = 160 + 190 * Math.sin(a * 7) ** 2
    particles[i] = r * Math.cos(a)
    particles[i + 1] = 160 * Math.sin(a * 1.72) - 28
    particles[i + 2] = r * Math.sin(a)
  }
  dustGeometry.setAttribute('position', new Float32BufferAttribute(particles, 3))
  const dust = new Points(
    dustGeometry,
    new PointsMaterial({ transparent: true, depthWrite: false, color: 0xffcfac, size: 2 }),
  )
  scene.add(dust)
  let yaw = 0
  return {
    resize(width: number) {
      const size = Math.min(1680, Math.round(width * Math.min(devicePixelRatio, 2)))
      renderer.setSize(size, size * 0.75, false)
    },
    pick(x: number, y: number) {
      raycaster.setFromCamera(new Vector2(x * 2 - 1, 1 - y * 2), camera)
      const hit = raycaster.intersectObjects(blocks, false)[0]
      if (hit) return blocks.findIndex((block) => block === hit.object)
    },
    draw(p: number, active: number | undefined, tilt: number, arrival = 0) {
      const flight = ramp(arrival, 0.21, 0.6)
      approach.value = arrival
      camera.zoom = 1 + flight ** 2 * 4.5
      camera.updateProjectionMatrix()
      pulse.value = ramp(p, 0.12, 0.32)
      fold.value = ramp(p, 0.2, 0.48)
      scan.value = ramp(p, 0.35, 0.64)
      split.value = ramp(p, 0.54, 0.79)
      const sweep = scan.value * 1.4 - 0.2
      beam.visible = scan.value > 0 && scan.value < 1
      beam.position.y = (244 - 364 * sweep) / Math.sqrt(1 - elevation ** 2) - 9
      const orbit = Math.sin(fold.value * Math.PI * 0.65) * 0.63 - 0.39 * ramp(p, 0.62, 0.97)
      yaw += (tilt - yaw) * 0.16
      const angle = orbit + yaw - 0.38 * flight
      const pitch = Math.asin(elevation) - fold.value * 0.235 + split.value * 0.064 + flight * 0.32
      camera.position.set(
        Math.sin(angle) * Math.cos(pitch) * 1500,
        Math.sin(pitch) * 1500,
        Math.cos(angle) * Math.cos(pitch) * 1500,
      )
      camera.lookAt(0, 0, 0)
      let moving = Math.abs(yaw - tilt) > 0.001
      blocks.forEach((block, i) => {
        const focus = block.material.uniforms.focus!
        const target = active === undefined ? 0 : active === i ? 1 : -0.42
        focus.value += (target - focus.value) * 0.16
        moving ||= Math.abs(focus.value - target) > 0.005
        const open = ramp(p, 0.54 + i * 0.014, 0.74 + i * 0.014)
        const settle = ramp(arrival, 0.035 * (3 - i), 0.18 + 0.035 * (3 - i))
        const gap =
          (1 - settle * settle * (3 - 2 * settle)) *
          open *
          open *
          (3 - 2 * open) *
          (58 - 9 * ramp(p, 0.76, 0.98))
        block.position.y = (1.5 - i) * gap - 9 * fold.value - 10 * split.value
        block.position.z = focus.value * 18
        const radius = 1 - 0.145 * fold.value + 0.055 * focus.value
        block.scale.set(radius, 1 - 0.21 * split.value, radius)
      })
      for (const object of details) {
        object.visible = arrival > 0.21 && arrival < 0.56
        object.material.opacity = ramp(arrival, 0.21, 0.33) * (1 - ramp(arrival, 0.34, 0.56))
      }
      dust.rotation.y = p * 1.6
      dust.position.y = 80 * (p - 0.7)
      dust.material.opacity = 0.8 * Math.sin(Math.PI * ramp(p, 0.5, 0.96))
      renderer.render(scene, camera)
      return moving
    },
    dispose() {
      for (const mesh of details) mesh.dispose()
      for (const object of [...blocks, dust, beam, ...details]) {
        object.geometry.dispose()
        object.material.dispose()
      }
      renderer.dispose()
    },
  }
}
