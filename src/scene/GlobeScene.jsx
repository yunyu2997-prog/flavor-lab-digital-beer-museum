import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Line } from '@react-three/drei/core/Line.js'
import { CanvasTexture, LinearFilter, MathUtils, Vector3 } from 'three'
import { beers } from '../data/beerMuseumData'
import { pointAt, passages, makePassage } from './geography'
import { atlasSheet } from './mapTexture'

const vertexShader = `
 varying vec3 vNormal, vEye;
 varying vec2 vUv;
 void main(){
   vUv = uv;
   vec4 view = modelViewMatrix * vec4(position,1.);
   vNormal = normalize(normalMatrix*normal);
   vEye = -view.xyz;
   gl_Position=projectionMatrix*view;
 }
`
// 画布以显示色值保存。球面光照、黄铜边光、背光压暗都在同一颜色空间内运算。
const fragmentShader = `
 uniform sampler2D uMap;
 varying vec3 vNormal, vEye;
 varying vec2 vUv;
 void main(){
  vec3 n=normalize(vNormal);
  float facing=max(.0,dot(n,normalize(vEye)));
  vec3 led=normalize(vec3(-.64,.66,.65));
  float key=max(.0,dot(n,led));
  vec3 base=texture2D(uMap,vUv).rgb;
  vec3 color=base*(.61+.55*key+.16*facing);
  color+=vec3(.027,.045,.053)*pow(key,6.);
  color*=mix(.66,1.,smoothstep(.0,.55,facing));
  float rim=pow(1.-facing,3.8);
  color+=mix(vec3(.14,.24,.29),vec3(.49,.33,.14),.55+dot(n,led)*.42)*rim;
  color+=vec3(.76,.59,.30)*pow(1.-facing,21.);
  gl_FragColor=vec4(color,1.);
 }
`
function Earth() {
  const uniforms = useMemo(() => {
    const map = new CanvasTexture(atlasSheet())
    map.magFilter = LinearFilter
    map.anisotropy = 4
    return { uMap: { value: map } }
  }, [])
  useEffect(() => () => uniforms.uMap.value.dispose(), [uniforms])
  return (
    <mesh rotation-y={-Math.PI / 2}>
      <sphereGeometry args={[1, 160, 96]} />
      <shaderMaterial {...{ vertexShader, fragmentShader, uniforms }} toneMapped={false} />
    </mesh>
  )
}

function Lane({ route, still }) {
  const points = useMemo(() => makePassage(route.stops).map((p) => new Vector3(...p)), [route])
  const cargo = useRef()
  useFrame(({ clock, camera }) => {
    if (!cargo.current) return
    const u = ((clock.elapsedTime * 0.113 + (route.id === 'ipa' ? 0.53 : 0.08)) % 1) * (points.length - 1)
    const i = Math.floor(u)
    cargo.current.position.lerpVectors(points[i], points[i + 1], u - i)
    cargo.current.scale.setScalar(camera.position.length() / 4.25)
  })
  return (
    <>
      <Line
        points={points}
        color={route.color}
        lineWidth={1.65}
        transparent
        opacity={0.84}
        depthWrite={false}
        toneMapped={false}
      />
      {!still && (
        <mesh ref={cargo}>
          <sphereGeometry args={[0.011, 10, 8]} />
          <meshBasicMaterial color="#fff3cf" toneMapped={false} />
        </mesh>
      )}
      {route.id === 'ipa' &&
        [route.stops[0], route.stops[5], route.stops.at(-1)].map(([lat, lon]) => (
          <mesh key={lat} position={pointAt([lat, lon], 1.004)}>
            <sphereGeometry args={[0.012, 10, 8]} />
            <meshBasicMaterial color={route.color} toneMapped={false} />
          </mesh>
        ))}
    </>
  )
}
function Lens({ control, still, active }) {
  const { size, camera, invalidate } = useThree()
  const points = useMemo(() => beers.map((b) => ({ b, p: new Vector3(...pointAt(b.coordinates)) })), [])
  const p = useMemo(() => new Vector3(), [])
  const last = useRef(null)
  useLayoutEffect(() => {
    control.wake = invalidate
    last.current = null
    camera.fov = MathUtils.radToDeg(
      2 * Math.atan(Math.max(1, size.height / size.width) / (0.854 * Math.sqrt(4.25 ** 2 - 1)))
    )
    camera.updateProjectionMatrix()
    invalidate()
    return () => {
      control.wake = null
    }
  }, [camera, control, size, active, invalidate])
  // 静置时只需让沿航路移动的小标记保持 30 fps。相机飞行或拖动时按显示器刷新率重绘。
  useEffect(() => {
    if (still) return
    const tick = setInterval(() => {
      if (!document.hidden && control.visible) invalidate()
    }, 1000 / 30)
    return () => clearInterval(tick)
  }, [control, invalidate, still])
  useFrame((_, dt) => {
    const changed = control.step(Math.min(dt, 0.05))
    if (!changed && last.current) return
    last.current = true
    const { lat, lon, zoom } = control
    const distance = Math.sqrt(1 + (4.25 ** 2 - 1) / (zoom * zoom))
    camera.position.set(...pointAt([lat, lon], distance))
    camera.lookAt(0, 0, 0)
    camera.updateMatrixWorld()
    control.draw(
      points.map(({ b, p: point }) => {
        const depth = point.dot(camera.position)
        p.copy(point).project(camera)
        return {
          id: b.id,
          city: b.city,
          x: (p.x + 1) * 0.5 * size.width,
          y: (1 - p.y) * 0.5 * size.height,
          depth,
          visible: depth > 1.012,
        }
      }),
      size.width,
      size.height
    )
    if (changed) invalidate()
  })
  return null
}

export default function GlobeScene({ control, still, active, filter, onReady }) {
  return (
    <Canvas
      onCreated={onReady}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      dpr={[1, 1.8]}
      camera={{ position: [0, 0, 4.25], near: 0.05, far: 12, fov: 32 }}
      frameloop="demand"
    >
      <Lens {...{ control, still, active }} />
      <Earth />
      {passages.map(
        (p) => (!filter || filter === (p.id === 'lager' ? 1 : 2)) && <Lane key={p.id} route={p} still={still} />
      )}
    </Canvas>
  )
}
