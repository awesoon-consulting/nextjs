type Tone = readonly [top: string, left: string, right: string]
type Prism = { x: number; y: number; z?: number; w: number; d: number; h: number; tone: Tone }

export const TONES = {
  lit: ['#C9D8EE', '#7D9CCB', '#4A6A9A'],
  dim: ['#22304A', '#18233A', '#121B2E'],
  warm: ['#F3CE93', '#E3A84A', '#A87527'],
  white: ['#FFFFFF', '#D4D4D4', '#A3A3A3'],
  deep: ['#6F8FC0', '#4F6F9F', '#2D4A73'],
  good: ['#A7F0C0', '#4ADE80', '#2B9A56'],
} as const satisfies Record<string, Tone>
export type ToneName = keyof typeof TONES

const UNIT = 30
type Point = [number, number]
const project = (x: number, y: number, z: number): Point => [(x - y) * UNIT * 0.866, (x + y) * UNIT * 0.5 - z * UNIT]

export function drawPrisms(prisms: Prism[]) {
  const sorted = [...prisms].sort((a, b) => (a.z ?? 0) - (b.z ?? 0) || a.x + a.y - (b.x + b.y) || a.x - b.x)
  const points: Point[] = []
  const faces = sorted.flatMap(({ x, y, z = 0, w, d, h, tone }) => {
    const top = z + h
    const shapes: [number, number, number][][] = [
      [[x, y, top], [x + w, y, top], [x + w, y + d, top], [x, y + d, top]],
      [[x, y + d, top], [x + w, y + d, top], [x + w, y + d, z], [x, y + d, z]],
      [[x + w, y, top], [x + w, y + d, top], [x + w, y + d, z], [x + w, y, z]],
    ]
    return shapes.map((shape, i) => {
      const flat = shape.map((p) => project(...p))
      points.push(...flat)
      return { fill: tone[i], d: `M${flat.map(([a, b]) => `${a.toFixed(0)} ${b.toFixed(0)}`).join('L')}z` }
    })
  })
  const xs = points.map((p) => p[0])
  const ys = points.map((p) => p[1])
  const [left, top] = [Math.min(...xs) - 3, Math.min(...ys) - 3]
  return { faces, viewBox: [left, top, Math.max(...xs) + 3 - left, Math.max(...ys) + 3 - top].map((n) => n.toFixed(0)).join(' ') }
}

function Art({ prisms, height = 220, label }: { prisms: Prism[]; height?: number; label?: string }) {
  const { faces, viewBox } = drawPrisms(prisms)
  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
      className="block w-full"
      style={{ height }}
      stroke="#111827"
      strokeWidth={1.5}
      strokeLinejoin="round"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {faces.map((face, i) => (
        <path key={i} fill={face.fill} d={face.d} />
      ))}
    </svg>
  )
}

type ArtProps = { height?: number; label?: string }

/** One block is one task. Big projects are scaled down so the picture stays readable; the words carry the exact count. */
export function Blocks({ done, total, ...rest }: ArtProps & { done: number; total: number }) {
  const shown = Math.min(Math.max(total, 1), 27)
  const lit = total > 27 ? Math.floor((done / total) * 27) : done
  const side = shown <= 12 ? 2 : 3
  const prisms = Array.from({ length: shown }, (_, i): Prism => {
    const inLayer = i % (side * side)
    return { x: (inLayer % side) * 1.12, y: Math.floor(inLayer / side) * 1.12, z: Math.floor(i / (side * side)), w: 1, d: 1, h: 0.92, tone: i < lit ? TONES.lit : TONES.dim }
  })
  return <Art prisms={prisms} {...rest} />
}

export function Bars({ values, tone = 'lit', ...rest }: ArtProps & { values: number[]; tone?: ToneName }) {
  return <Art prisms={values.map((v, i) => ({ x: i * 1.5, y: 0, w: 1.1, d: 1.1, h: Math.max(0.12, Math.min(v, 12) * 0.5), tone: v ? TONES[tone] : TONES.dim }))} {...rest} />
}

const SPOTS = [[1, 1], [2, 0], [0, 2]] as const

export function Pillars({ count, tone = 'lit', ...rest }: ArtProps & { count: number; tone?: ToneName }) {
  const up = SPOTS.slice(0, Math.max(0, Math.min(count, 3)))
  const prisms: Prism[] = []
  for (let x = 0; x < 3; x++)
    for (let y = 0; y < 3; y++) {
      const i = up.findIndex(([a, b]) => a === x && b === y)
      prisms.push({ x: x * 1.4, y: y * 1.4, w: 1.1, d: 1.1, h: i < 0 ? 0.2 : 2.6 - i * 0.5, tone: i < 0 ? TONES.dim : TONES[tone] })
    }
  return <Art prisms={prisms} {...rest} />
}

export function Single({ tone = 'warm', ...rest }: ArtProps & { tone?: ToneName }) {
  const prisms = Array.from({ length: 16 }, (_, i): Prism => {
    const [x, y] = [i % 4, Math.floor(i / 4)]
    const up = x === 1 && y === 1
    return { x: x * 1.2, y: y * 1.2, w: 1.05, d: 1.05, h: up ? 2.4 : 0.2, tone: up ? TONES[tone] : TONES.dim }
  })
  return <Art prisms={prisms} {...rest} />
}

export function Slabs({ count, lit = 1, ...rest }: ArtProps & { count: number; lit?: number }) {
  const n = Math.max(1, Math.min(count, 8))
  return <Art prisms={Array.from({ length: n }, (_, i) => ({ x: 0, y: 0, z: i * 0.62, w: 4, d: 3, h: 0.38, tone: i >= n - lit ? TONES.lit : TONES.dim }))} {...rest} />
}

export function Meter({ part, tone = 'lit', ...rest }: ArtProps & { part: number; tone?: ToneName }) {
  const lit = part <= 0 ? 0 : Math.max(1, Math.round(Math.min(part, 1) * 7))
  return <Art prisms={Array.from({ length: 7 }, (_, i) => ({ x: i * 1.2, y: 0, w: 1, d: 1.6, h: 1.4, tone: i < lit ? TONES[tone] : TONES.dim }))} {...rest} />
}

export function Steps(props: ArtProps) {
  const heights = [[3, 2.4, 1.6], [2, 1, 0.6], [0.6, 0.4, 0.2]]
  return <Art prisms={heights.flatMap((col, x) => col.map((h, y) => ({ x: x * 1.2, y: y * 1.2, w: 1.05, d: 1.05, h, tone: h > 1.5 ? TONES.lit : TONES.dim })))} {...props} />
}
