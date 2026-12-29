import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  CanvasTexture,
  Color,
  CurvePath,
  DoubleSide,
  LineCurve3,
  QuadraticBezierCurve3,
  SRGBColorSpace,
  Vector3,
} from 'three'
import { alloy, surface } from './finishes'
import { Ring, Rod, Turned } from './Studio'

const tau = Math.PI * 2
export function useHardware() {
  const set = useMemo(() => {
    const copper = alloy('#de844e', 0.42)
    const steel = alloy('#a9b6bc', 0.32)
    const gunmetal = alloy('#43505a', 0.53)
    const brass = alloy('#ffc06c', 0.21)
    const enamel = alloy('#823322', 0.24)
    const interior = alloy('#613925', 0.53)
    interior.side = DoubleSide
    const glass = surface(
      'process-window',
      { transparent: true, depthWrite: false, opacity: 0.62, roughness: 0.08 },
      {},
      `vec3 reflected=galleryLight(normal,vModel,.14);
   float grazing=pow(1.-dz,2.);
   rgb=vec3(.36,.42,.47)+reflected*.48+grazing*.18;
   diffuseColor.a=(.034+.40*pow(max(.01,reflected.r),5.)+.52*grazing)*.76;`
    )
    return { copper, steel, brass, gunmetal, enamel, interior, glass }
  }, [])
  useEffect(() => () => Object.values(set).forEach((mat) => mat.dispose()), [set])
  return set
}

export function Pipe({ points, material, r = 0.053, bend = 0.13, ...props }) {
  const curve = useMemo(() => {
    const v = points.map((p) => new Vector3(...p))
    const path = new CurvePath()
    let start = v[0]
    for (let i = 1; i < v.length - 1; i++) {
      const b = v[i],
        a = v[i - 1],
        c = v[i + 1]
      const len = Math.min(bend, a.distanceTo(b) * 0.45, c.distanceTo(b) * 0.45)
      const a1 = b.clone().lerp(a, len / a.distanceTo(b))
      const c1 = b.clone().lerp(c, len / c.distanceTo(b))
      path.add(new LineCurve3(start, a1))
      path.add(new QuadraticBezierCurve3(a1, b, c1))
      start = c1
    }
    path.add(new LineCurve3(start, v.at(-1)))
    return path
  }, [points, bend])
  return (
    <mesh material={material} {...props}>
      <tubeGeometry args={[curve, Math.max(8, points.length * 16), r, 16, false]} />
    </mesh>
  )
}
export function Block({ size, material, ...props }) {
  return (
    <mesh material={material} {...props}>
      <boxGeometry args={size} />
    </mesh>
  )
}
export function Joint({ m, size = 0.08, ...props }) {
  return (
    <group {...props}>
      <Rod radius={size * 1.37} length={size * 1.66} sides={8} material={m.brass} />
      <Ring radius={size * 1.36} tube={size * 0.15} material={m.gunmetal} />
      {[-1, 1].map((s) => (
        <Ring key={s} position-y={size * s * 0.76} radius={size * 1.24} tube={size * 0.16} material={m.steel} />
      ))}
    </group>
  )
}
export function Valve({ m, ...props }) {
  return (
    <group {...props}>
      <Rod radius={0.035} length={0.21} rotation-x={Math.PI / 2} position-z={0.085} material={m.steel} />
      <group position-z={0.19}>
        <Ring radius={0.18} tube={0.023} material={m.enamel} rotation-x={0} />
        {[0, 1, 2].map((i) => (
          <Rod key={i} radius={0.011} length={0.36} material={m.enamel} rotation-z={(Math.PI * i) / 3} />
        ))}
        <Rod radius={0.047} length={0.077} rotation-x={Math.PI / 2} material={m.brass} sides={6} />
      </group>
    </group>
  )
}

function dialFace(unit, maximum) {
  const c = document.createElement('canvas')
  c.height = c.width = 256
  const q = c.getContext('2d')
  q.fillStyle = '#f3e4c1'
  q.fillRect(0, 0, 256, 256)
  q.translate(128, 128)
  for (let i = 0; i <= 30; i++) {
    q.save()
    q.rotate(Math.PI * (i / 30 - 0.5) * 1.46)
    q.strokeStyle = i >= 25 ? '#893520' : '#38291c'
    q.lineWidth = i % 5 ? 2 : 5
    q.beginPath()
    q.moveTo(0, -111)
    q.lineTo(0, i % 5 ? -99 : -89)
    q.stroke()
    if (i % 5 === 0) {
      q.translate(0, -70)
      q.rotate(-Math.PI * (i / 30 - 0.5) * 1.46)
      q.fillStyle = '#38291c'
      q.font = 'bold 21px Georgia'
      q.textAlign = 'center'
      q.fillText(String((i * maximum) / 30), 0, 7)
    }
    q.restore()
  }
  q.fillStyle = '#38291c'
  q.textAlign = 'center'
  q.font = 'bold 26px Georgia'
  q.fillText(unit, 0, 65)
  const texture = new CanvasTexture(c)
  texture.colorSpace = SRGBColorSpace
  return texture
}
export function Gauge({ m, value = 100, unit = '°C', maximum = 240, ...props }) {
  const face = useMemo(() => dialFace(unit, maximum), [unit, maximum])
  useEffect(() => () => face.dispose(), [face])
  const f = value / maximum
  return (
    <group {...props}>
      <Rod radius={0.25} length={0.155} material={m.gunmetal} rotation-x={Math.PI / 2} />
      <Ring position-z={0.082} radius={0.221} tube={0.032} material={m.brass} rotation-x={0} />
      <mesh position-z={0.092}>
        <circleGeometry args={[0.218, 64]} />
        <meshBasicMaterial map={face} toneMapped={false} />
      </mesh>
      <group rotation-z={Math.PI * (0.5 - f) * 1.46} position-z={0.098}>
        <mesh position-y={0.061}>
          <boxGeometry args={[0.012, 0.205, 0.005]} />
          <meshBasicMaterial color="#a02b16" />
        </mesh>
        <Rod radius={0.023} length={0.02} rotation-x={Math.PI / 2} material={m.gunmetal} />
      </group>
    </group>
  )
}

export function Rivets({ m, r, n = 32, size = 0.022, axis = 'y', ...props }) {
  const matrices = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => {
        const a = (tau * i) / n,
          x = r * Math.sin(a),
          z = r * Math.cos(a)
        return {
          position: axis === 'y' ? [x, 0, z] : [x, z, 0],
          rotation: axis === 'y' ? [Math.PI / 2, a, 0, 'YXZ'] : [Math.PI / 2, 0, 0],
        }
      }),
    [r, n, axis]
  )
  return (
    <group {...props}>
      {matrices.map((p, i) => (
        <Rod key={i} radius={size} length={size * 0.96} material={m.brass} sides={6} {...p} />
      ))}
    </group>
  )
}
export function Window({ m, r, h, ...props }) {
  return (
    <group {...props}>
      <Turned
        points={[
          [r, 0],
          [r, h],
        ]}
        material={m.glass}
        renderOrder={7}
      />
      {[0, h].map((y) => (
        <Ring key={y} radius={r + 0.008} tube={0.014} position-y={y} material={m.steel} />
      ))}
    </group>
  )
}
export function Wort({ color, haze = 0.3, flow = 1, opacity = 0.66, r, h, still, ...props }) {
  const uniforms = useMemo(
    () => ({
      uTint: { value: new Color() },
      uTime: { value: 0 },
      uCloud: { value: 0 },
      uAlpha: { value: 0.66 },
    }),
    []
  )
  const liquid = useMemo(
    () =>
      surface(
        'process-wort',
        { transparent: true, depthWrite: false, opacity: 1, roughness: 0.16 },
        uniforms,
        `
  float stream=sin(19.*vModel.y+3.*sin(vModel.x*5.+uTime)+uTime*.32);
  float wash=sin(7.*vModel.y+1.8*sin(vModel.x*2.-uTime*.7));
  float noise=grain(floor(vec2(vModel.x+vModel.z,vModel.y)*130.)+floor(uTime*6.));
  float fres=pow(1.-dz,2.);
  rgb=uTint*(.85+.15*dz+.036*stream+.043*wash+.16*normal.y+.048*noise);
  rgb=mix(rgb,rgb*.51,fres);
  rgb+=vec3(.15,.082,.038)*uCloud+.052*galleryLight(normal,vModel,.36);
  diffuseColor.a=min(.98,uAlpha+fres*.37+normal.y*.24);
 `,
        'uniform float uCloud; uniform float uAlpha;'
      ),
    [uniforms]
  )
  useEffect(() => () => liquid.dispose(), [liquid])
  useFrame((_, dt) => {
    if (!still) uniforms.uTime.value += Math.min(0.06, dt) * flow
    uniforms.uTint.value.set(color).convertLinearToSRGB()
    uniforms.uCloud.value = haze
    uniforms.uAlpha.value = opacity
  })
  return (
    <group {...props}>
      <mesh material={liquid} position-y={h / 2} renderOrder={3}>
        <cylinderGeometry args={[r, r, h, 112]} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position-y={h} renderOrder={4}>
        <torusGeometry args={[r - 0.013, 0.014, 9, 96]} />
        <meshBasicMaterial transparent opacity={0.64} depthWrite={false} color={color} />
      </mesh>
    </group>
  )
}
export function Foot({ m, x, z, h }) {
  return (
    <group position={[x, 0, z]}>
      <Rod radius={0.091} length={h} position-y={h / 2} material={m.gunmetal} />
      <Rod radius={0.135} length={0.085} position-y={0.055} material={m.steel} />
      <Rod radius={0.102} length={h * 0.52} position-y={h * 0.74} material={m.steel} />
      <Ring radius={0.1} tube={0.016} position-y={h * 0.48} material={m.brass} />
    </group>
  )
}
export function RapidHeat({ level = 0.7, ...props }) {
  return (
    <group {...props}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position-y={i * 0.045} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.78 - 0.08 * (i % 2), 0.03, 8, 75]} />
          <meshBasicMaterial
            color={new Color('#b54218').lerp(new Color('#ffd36d'), level)}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  )
}
