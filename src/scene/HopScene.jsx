import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Matrix4 } from 'three'
import { Studio } from './Studio'
import { createBotany } from './botany'
import { aromaField } from './aromaField'
import { progress } from './touch'
import { colorSample } from './materials'

function Specimen({ touch, hop, still, opened }) {
  const cone = useRef(),
    glands = useRef()
  const botany = useMemo(createBotany, [])
  const field = useMemo(() => aromaField(hop), [])
  const model = useMemo(() => ({ matrix: new Matrix4(), spread: -1, first: true }), [])
  const invalidate = useThree((state) => state.invalidate)
  const { grains, geometry, uniforms, spine, stem, mat } = botany
  useLayoutEffect(() => {
    touch.wake = invalidate
    grains.forEach(({ color }, i) => glands.current.setColorAt(i, color))
    glands.current.instanceColor.needsUpdate = true
    return () => {
      touch.wake = null
    }
  }, [touch, grains, invalidate])
  useLayoutEffect(() => {
    const u = field.uniforms
    u.uMain.value.copy(colorSample(hop.tint))
    u.uPale.value.copy(colorSample(hop.light))
    u.uMode.value = hop.mode
    touch.times.fill(10)
    if (!model.first && !still) touch.activate(0.84)
    touch.last = -5
    model.first = false
    invalidate()
  }, [hop, field, touch, model, invalidate, still])
  useEffect(
    () => () => {
      botany.dispose()
      field.dispose()
    },
    [botany, field]
  )

  useFrame(({ camera, gl }, dt) => {
    progress(touch, Math.min(0.1, dt), opened, still)
    const t = touch.seconds
    const strength = still ? 0 : touch.energy
    const sway = still ? 0 : Math.sin(0.59 * t) * 0.036
    cone.current.rotation.set(
      touch.pitch + sway,
      touch.yaw + 0.047 * Math.sin(0.33 * t),
      -0.216 + 0.153 * touch.spread + sway + strength * 0.09 * Math.sin(18 * t),
      'ZXY'
    )
    cone.current.scale.setScalar(1.04 - 0.236 * touch.spread)
    cone.current.position.y = -0.087 + sway * 0.64
    uniforms.uTime.value = t
    uniforms.uRub.value = strength
    uniforms.uOpen.value = touch.spread
    if (model.spread !== touch.spread) {
      for (let i = 0; i < grains.length; i++) {
        const g = grains[i],
          s = touch.spread
        const size = g.r * (0.97 + 0.33 * s)
        model.matrix.makeScale(size, size * 1.12, size)
        model.matrix.setPosition(
          g.position.x + s * g.open.x,
          g.position.y + s * g.open.y,
          g.position.z + s * g.open.z
        )
        glands.current.setMatrixAt(i, model.matrix)
      }
      glands.current.instanceMatrix.needsUpdate = true
      model.spread = touch.spread
    }
    const u = field.uniforms
    u.uOpen.value = touch.spread
    u.uTime.value = t
    u.uAge.value.set(...touch.times, 0)
    u.uScale.value = camera.zoom * gl.getPixelRatio()
    u.uStill.value = +still
    if (still && touch.times.some((age) => age < 1.68)) invalidate()
  })
  return (
    <>
      <group ref={cone}>
        {/* 本地 .glb 替换插槽。保留中轴、蛇麻腺与独立世界坐标中的香气场。 */}
        <mesh geometry={geometry} material={mat} frustumCulled={false} />
        <mesh geometry={spine} material={botany.stalk} />
        <mesh geometry={stem} material={botany.stalk} />
        <mesh position={[-0.416, 2.137, 0.169]} scale={[0.029, 0.056, 0.056]} rotation={[0, 0.34, -0.235]}>
          <sphereGeometry args={[1, 12, 9]} />
          <meshStandardMaterial color="#af9347" />
        </mesh>
        <instancedMesh ref={glands} args={[undefined, undefined, grains.length]} frustumCulled={false}>
          <icosahedronGeometry args={[1, 0]} />
          <meshPhysicalMaterial roughness={0.65} clearcoat={0.125} emissive="#603d05" emissiveIntensity={0.57} />
        </instancedMesh>
      </group>
      <lineSegments frustumCulled={false} geometry={field.curves} material={field.trails} renderOrder={1} />
      <points frustumCulled={false} geometry={field.points} material={field.dust} renderOrder={2} />
    </>
  )
}

export default function HopScene({ onReady, ...props }) {
  return (
    <Studio width={5.66} height={5.28} incline={0.39} onReady={onReady} idle={props.still}>
      <Specimen {...props} />
    </Studio>
  )
}
