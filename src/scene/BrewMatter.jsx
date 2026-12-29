import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, DynamicDrawUsage, SphereGeometry, MathUtils, Object3D } from 'three'
import { randomSequence } from './glassware'
const tau = Math.PI * 2
const frac = (n) => n - Math.floor(n)
const clamp = (n) => Math.min(1, Math.max(0, n))

// 在实例缓冲区中更新，粒子不创建独立的 React 组件。每个家族一次绘制。
export function Matter({
  kind,
  demo,
  count = 200,
  still = false,
  r = 0.93,
  h = 1.25,
  base = 0,
  seed = 573,
  ...props
}) {
  const mesh = useRef()
  const elapsed = useRef(1.5)
  const dummy = useMemo(() => new Object3D(), [])
  const seeds = useMemo(() => {
    const random = randomSequence(seed)
    return Array.from({ length: count }, () => Array.from({ length: 6 }, random))
  }, [count, seed])
  const palette = useMemo(
    () => ({
      grain: new Color(),
      substrate: new Color('#97d8fe'),
      husks: new Color('#946033'),
      lees: new Color('#e7bf81'),
      sugar: new Color('#ffdf94'),
      alcohol: new Color('#ffbb42'),
      ester: new Color('#ffa49b'),
      gas: new Color('#fffae7'),
      hop: new Color('#99c450'),
      oil: new Color('#8cdec2'),
      acid: new Color('#ffd448'),
    }),
    []
  )
  const tone = useMemo(() => new Color(), [])
  useLayoutEffect(() => {
    mesh.current.instanceMatrix.setUsage(DynamicDrawUsage)
  }, [])
  useFrame((_, dt) => {
    const field = mesh.current
    if (!still) elapsed.current += Math.min(0.045, dt) * (demo.speed || 1)
    const time = elapsed.current
    let n = count
    if (kind === 'gas') n = Math.floor(count * demo.gas * 0.01)
    if (kind === 'alcohol') n = Math.floor(count * demo.ethanol * 0.01)
    if (kind === 'ester') n = Math.floor(count * demo.ester * 0.01)
    if (kind === 'acid') n = Math.floor(count * demo.bitter * 0.01)
    if (kind === 'oil') n = Math.floor(count * demo.aroma * 0.01)
    if (kind === 'grain') palette.grain.set(demo.color)
    field.count = n
    for (let i = 0; i < n; i++) {
      const [a, b, c, d, e, f] = seeds[i]
      const phase = frac(a + time * (0.26 + d * 0.19))
      let x = 0,
        y = 0,
        z = 0,
        size = 1,
        aspect = 1,
        spin = 0,
        ax = 0
      let color = palette[kind] || palette.gas
      if (kind === 'grain') {
        // 粒子从滚筒底部随筒壁升高。达到休止角后沿抛物线下落，回到谷堆。
        const t = frac(a + time * (0.102 + 0.038 * c))
        const angle = Math.PI * (0.47 + 1.25 * b),
          rho = Math.sqrt(d) * 0.916
        const px = Math.sin(angle) * rho,
          py = -0.76 + 0.56 * e + 0.28 * px
        if (i < count * 0.72) {
          x = (b - 0.5) * 1.83
          y =
            -Math.sqrt(Math.max(0.01, 1 - x * x)) * 0.936 +
            e * (Math.sqrt(Math.max(0.01, 1 - x * x)) * 0.86 - 0.12 + 0.24 * x)
          x += 0.024 * Math.sin(5 * time + a * 19)
          y += 0.021 * Math.sin(3 * time + a * 6)
        } else if (t < 0.61) {
          const theta = (t / 0.61) * 1.66
          x = (0.92 - 0.14 * d) * Math.sin(theta)
          y = -(0.92 - 0.14 * d) * Math.cos(theta)
        } else {
          const q = (t - 0.61) / 0.39
          x = (0.92 - 0.14 * d) * (1 - q) + px * q * 0.72
          y = (1 - q) * 0.081 + q * py + 4 * q * (1 - q) * (0.35 + c * 0.13)
        }
        if (i > count * 0.968) {
          x = 0.13 * (b - 0.5)
          y = 1.67 - 2.18 * t * t
          z = 0.2 + e * 0.16
        } else z = (c - 0.5) * 1.18 + 0.12
        size = 0.026 + 0.016 * f
        aspect = 2.23
        spin = 5 * a + time * (i < count * 0.72 ? 0.55 : 3)
        ax = 1.2 * c
      } else if (kind === 'husks' || kind === 'lees') {
        const theta = b * tau + time * 0.05
        x = Math.cos(theta) * r * Math.sqrt(c)
        z = Math.sin(theta) * r * Math.sqrt(c)
        y = e * h
        size = kind === 'lees' ? 0.009 + d * 0.014 : 0.019 + d * 0.014
        aspect = kind === 'lees' ? 0.82 : 2.15
        spin = 10 * a
        ax = c * 4
      } else if (kind === 'sugar') {
        // 用相接的小球表示链长。淀粉水解产生不同长度的糖链，可溶成分继续向下流动。
        const j = Math.floor(i / 6)
        const [p, u, v, w, g] = seeds[j]
        const k = i % 6
        const short = w < demo.sugar / 100
        const q = frac(p + time * (short ? 0.15 : 0.08))
        const split = clamp((q - 0.19) / 0.42) * (short ? 0.26 : 0.065)
        const angle = u * tau + time * (short ? 0.78 : 0.6) + Math.floor(k / 2) * split
        const rho = (0.29 + 0.43 * Math.sqrt(v)) * r
        const dx = (k - 2.5) * 0.054
        x = Math.sin(angle) * rho + Math.cos(angle) * dx
        z = Math.cos(angle) * rho - Math.sin(angle) * dx
        y = h * (1 - q) + 0.022 * Math.sin(k * 1.32 + u * 19) + split * (k / 6 - 0.5) * 0.45
        // 可溶的糊精也随麦汁穿过麦壳滤床。
        size = (0.029 + 0.004 * g) * Math.min(1, q * 25, (1 - q) * 25)
        color = short ? palette.sugar : palette.husks
      } else if (kind === 'conversion') {
        // 每组六个实例。蓝色双珠表示进入代谢的糖，反应后金色分子留在液相，白色气泡上升。
        const j = Math.floor(i / 6),
          slot = i % 6
        const [u, v, w, g, s] = seeds[j]
        const t = frac(u + time * (0.18 + s * 0.09))
        const theta = v * tau + 0.3 * time
        const rho = r * (0.24 + 0.6 * w)
        const sign = slot % 2 ? 1 : -1
        const blend = clamp((t - 0.41) * 12)
        x = rho * Math.sin(theta)
        z = rho * Math.cos(theta)
        y = h * (0.24 + g * 0.37) + 0.11 * Math.sin(theta * 2)
        if (slot < 2) {
          x += sign * 0.032
          y += h * 0.3 * (1 - t * 2)
          size = 0.038 * (1 - blend) * clamp(t * 12)
          color = palette.substrate
        } else {
          const travel = clamp((t - 0.41) / 0.59)
          x += sign * travel * (slot < 4 ? 0.13 : 0.061)
          z -= 0.09 * travel
          y += travel * (slot < 4 ? sign * 0.053 : h * 0.58)
          size = blend * clamp((1 - t) * 10) * (slot < 4 ? 0.03 : 0.026)
          color = slot < 4 ? palette.alcohol : palette.gas
        }
      } else if (kind === 'hop') {
        const t = frac(a + time * (0.22 + c * 0.13))
        const angle = b * tau + time * (0.4 + e)
        const rho = (0.04 + 0.86 * clamp((t - 0.42) * 2.75)) * (0.36 + 0.57 * c)
        x = rho * Math.sin(angle) - 0.54 * (1 - t)
        z = rho * Math.cos(angle) + 0.16 * (1 - t)
        y = h * (1 - t * t * 0.36 - t * 0.64)
        size = (0.037 + d * 0.026) * clamp(3.4 * (1 - t))
        aspect = 1.55
        spin = time * 2 + e * 8
        ax = 3 * c
      } else {
        const gas = kind === 'gas' || kind === 'bubbles'
        const rising = gas || kind === 'ester'
        const angle = b * tau + time * (rising ? 0.22 : 0.71) + 0.24 * Math.sin(time * c + 0.4 * a)
        const rho = r * (gas ? 0.52 + 0.46 * c : 0.2 + 0.77 * Math.sqrt(c))
        x = rho * Math.sin(angle) + 0.015 * Math.sin(time * 5 + c * 7)
        z = rho * Math.cos(angle)
        y = rising
          ? (gas ? phase : 0.25 + phase * 0.75) * h
          : h * (0.49 + 0.39 * Math.cos(phase * tau) + 0.09 * Math.sin(b * tau))
        size = (gas ? 0.009 + e * 0.017 : 0.013 + e * 0.018) * clamp(Math.min(phase, 1 - phase) * 13)
        if (kind === 'ester' || kind === 'oil') {
          size *= 1.14
          aspect = 1.45
          spin = angle * 2
        }
      }
      dummy.position.set(x, y + base, z)
      dummy.rotation.set(ax, c * tau, spin)
      dummy.scale.set(size, size * aspect, size)
      dummy.updateMatrix()
      field.setMatrixAt(i, dummy.matrix)
      tone.copy(color).multiplyScalar((0.72 + f * 0.65) * (kind === 'grain' ? 1 : 1.4))
      field.setColorAt(i, tone)
    }
    field.instanceMatrix.needsUpdate = true
    if (field.instanceColor) field.instanceColor.needsUpdate = true
  })
  const kernel = useMemo(() => {
    if (kind !== 'grain' && kind !== 'husks') return null
    const body = new SphereGeometry(1, 10, 6)
    const p = body.attributes.position
    // 收尖的麦粒和沿长轴的腹沟。
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const waist = 1 - 0.46 * y * y
      p.setXYZ(i, x * waist, y, 0.82 * waist * z * (z > 0 && Math.abs(x) < 0.22 ? 0.64 : 1))
    }
    body.computeVertexNormals()
    return body
  }, [kind])
  useEffect(() => () => kernel?.dispose(), [kernel])
  const matte = ['grain', 'husks', 'hop', 'lees'].includes(kind)
  return (
    <instancedMesh {...props} ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      {kernel ? (
        <primitive object={kernel} attach="geometry" />
      ) : (
        <icosahedronGeometry args={[1, matte ? 1 : 0]} />
      )}
      {matte ? (
        <meshStandardMaterial roughness={0.67} metalness={0.035} toneMapped={false} />
      ) : (
        <meshBasicMaterial toneMapped={false} />
      )}
    </instancedMesh>
  )
}

export function Vapor({ still = false, density = 0.15, tint = '#faf0db', ...props }) {
  const uniforms = useMemo(() => ({ t: { value: 2 }, alpha: { value: 0.1 }, ink: { value: new Color() } }), [])
  useFrame((_, dt) => {
    if (!still) uniforms.t.value += Math.min(dt, 0.04)
    uniforms.alpha.value = MathUtils.clamp(density, 0, 1)
    uniforms.ink.value.set(tint).convertLinearToSRGB()
  })
  return (
    <mesh {...props}>
      <planeGeometry args={[1.1, 1.28]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`
 varying vec2 vUv;
 void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `}
        fragmentShader={`
 varying vec2 vUv;
 uniform float t,alpha;
 uniform vec3 ink;
 float hash(vec2 p){return fract(1e4*sin(dot(p,vec2(113.52,12.68))));}
 float noise(vec2 p){
  vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);
  return mix(mix(hash(i),hash(i+vec2(1,0)),a.x),mix(hash(i+vec2(0,1)),hash(i+1.),a.x),a.y);
 }
 void main(){
  float h=vUv.y;
  vec2 v=vUv*4.-vec2(.2*t,1.64*t);
  float n=noise(v)*.62+noise(v*2.7)*.26+noise(v*6.8)*.12;
  float dx=(vUv.x-.5)+(n-.5)*h*.54+h*.09*sin(8.*h-2.*t);
  float a=(1.-smoothstep(.015,.08+.59*h,abs(dx)))*smoothstep(.0,.044,h)*(1.-smoothstep(.16,.94,h))*(n*.9+.12);
  gl_FragColor=vec4(ink,a*alpha);
 }`}
      />
    </mesh>
  )
}
