import { useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei/core/OrbitControls.js'
import { MathUtils, Object3D, Vector2, Vector3 } from 'three'
import { blendShape, createVessel, fill, getShape, height, radiusAt } from './glassware.js'
import { colorSample, createMaterials, plinthMaterial } from './materials.js'
import { createGas, seedDrops, MAX_GAS, MAX_WALL } from './particles.js'
import { advance } from './dynamics.js'
import { createOverflow, createRunoff, MAX_DROPS, stepRunoff } from './overflow.js'
import { createDraught, fillFromTap, pourAt, POUR_DURATION, SPLASH_COUNT } from './draught.js'

function Glass({ beer, still, rig, audio }) {
  const vessel = useRef(),
    gas = useRef(),
    wall = useRef(),
    condensation = useRef()
  const film = useRef(),
    beads = useRef(),
    splashes = useRef()
  const jet = useRef(),
    flecks = useRef()
  const model = useMemo(() => {
    const shape = getShape(beer.id)
    fill(shape, beer.foamProfile.baseHeight, +(beer.foamProfile.type === 'belgian-dome'), 0)
    return {
      shape,
      geo: createVessel(shape),
      materials: createMaterials(beer, shape),
      bubbles: createGas(),
      dew: seedDrops(1090, 859),
      dummy: new Object3D(),
      slope: new Vector2(),
      axis: new Vector3(),
      blend: 1,
      t: 0,
      lastHeight: -1,
      spill: createOverflow(),
      pour: createDraught(),
      pourId: -1,
    }
  }, [])
  const { shape, geo, materials, bubbles, dew, dummy, slope, axis, spill, pour } = model
  const profile = beer.foamProfile
  const target = useMemo(
    () => ({
      tint: colorSample(beer.srmColor),
      cream: colorSample(profile.color),
      dark: Math.min(1, beer.srm / 38),
      nitro: +(profile.type === 'nitro-cascade'),
      dome: +(profile.type === 'belgian-dome'),
    }),
    [beer, profile]
  )
  const invalidate = useThree((state) => state.invalidate)
  const renderer = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)
  const view = useThree((state) => state.camera)
  useEffect(() => {
    // 让暂时不可见的外壁泡膜和酒柱也先链接着色器，避免第一次溢杯时卡顿。
    const warm = () => renderer.compile(scene, view)
    if (window.requestIdleCallback) {
      const id = window.requestIdleCallback(warm, { timeout: 480 })
      return () => window.cancelIdleCallback(id)
    }
    const timer = setTimeout(warm, 185)
    return () => clearTimeout(timer)
  }, [renderer, scene, view])
  useLayoutEffect(() => {
    model.blend = 1
    rig.wake = invalidate
    invalidate()
    return () => {
      rig.wake = null
    }
  }, [beer, model, rig, invalidate])
  useEffect(
    () => () => {
      geo.dispose()
      materials.dispose()
      spill.dispose()
      pour.dispose()
    },
    [geo, materials, spill, pour]
  )

  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.15)
    if (model.pourId !== rig.pourId || model.beer !== beer.id) {
      model.beer = beer.id
      model.pourId = rig.pourId
      model.runoff = createRunoff(221 + 71 * rig.pourId)
      model.lastHeight = -1
      spill.clear()
    }
    const runoff = model.runoff
    let fraction = advance(rig, profile, dt)
    const serving = rig.refilling
    const moving = serving || rig.held || rig.burst > 0 || Math.abs(rig.surface) + Math.abs(rig.tilt) > 0.0001
    const runtime = !still || moving ? dt : 0
    model.t += runtime
    const u = materials.uniforms
    u.uTime.value = model.t
    u.uFall.value += runtime * (0.245 + 0.61 * rig.burst)
    u.uBurst.value = rig.burst
    u.uLace.value = rig.peak
    const reshape = model.blend > 0
    const k = still || model.blend < 0.002 ? 1 : 1 - Math.exp(-dt * 8.2)
    if (reshape) {
      model.blend *= 1 - k
      blendShape(shape, beer.id, k)
      u.uBeer.value.lerp(target.tint, k)
      u.uCream.value.lerp(target.cream, k)
      u.uBase.value = shape.base
      u.uHaze.value = MathUtils.lerp(u.uHaze.value, beer.turbidity, k)
      u.uDark.value = MathUtils.lerp(u.uDark.value, target.dark, k)
      u.uNitro.value = MathUtils.lerp(u.uNitro.value, target.nitro, k)
      u.uDome.value = MathUtils.lerp(u.uDome.value, target.dome, k)
      dew.forEach((drop, i) => {
        const progress = 0.018 + 0.955 * drop.phase
        const r = radiusAt(shape, progress)
        const size = drop.size * 0.011 * (0.5 + 0.73 * drop.depth)
        dummy.position.set(
          r * Math.sin(drop.theta),
          shape.base + progress * (height - shape.base),
          r * Math.cos(drop.theta)
        )
        dummy.rotation.y = drop.theta
        dummy.scale.set(size, size * drop.aspect, size * 0.67)
        dummy.updateMatrix()
        condensation.current.setMatrixAt(i, dummy.matrix)
      })
      condensation.current.instanceMatrix.needsUpdate = true
    }

    // 将屏幕横向激励变换到杯体坐标，旋转视角后摇晃方向仍与手势一致。
    axis.set(camera.position.x, 0, camera.position.z).normalize()
    rig.rightX = axis.z
    rig.rightZ = -axis.x
    const angle = rig.tilt * (still ? 0.22 : 1)
    const gradient = rig.surface * (still ? 0.26 : 1)
    vessel.current.quaternion.setFromAxisAngle(axis, angle)
    // 宽口圣杯与小麦杯预留泡冠的空间。只在切换杯型时改变比例。
    vessel.current.scale.y = 1 - 0.073 * u.uDome.value
    vessel.current.position.set(
      -axis.z * angle * 0.5,
      Math.abs(Math.sin(angle)) * shape.foot,
      axis.x * angle * 0.5
    )
    if (
      reshape ||
      moving ||
      runoff.active ||
      Math.abs(model.lastHeight - fraction) > 0.0001 ||
      slope.lengthSq() > 0
    ) {
      slope.set(axis.z, -axis.x).multiplyScalar(moving ? gradient : 0)
      if (serving) {
        const { progress, rise, tail, surge } = pourAt(rig.clock)
        fraction = fillFromTap(shape, profile, target.dome, progress, surge)
        const span = 7 - (height - shape.gap + shape.dome) + 0.036
        pour.update(jet.current, flecks.current, span, 0.089, rise, tail, rig.clock)
        u.uBurst.value = rig.burst = surge
        if (rig.clock >= POUR_DURATION || still) {
          rig.foam = surge
          rig.refilling = false
        }
      } else {
        fill(shape, fraction, target.dome, rig.foam, reshape ? k : 1, runoff.loss)
        stepRunoff(runoff, shape, slope, rig, profile, dt)
      }
      geo.update(shape, slope, reshape, runoff)
      model.lastHeight = fraction
      u.uHead.value = shape.head
      u.uGap.value = shape.gap
      u.uCrown.value = shape.dome
    }
    if (!serving) {
      jet.current.visible = false
      flecks.current.count = 0
    }
    spill.update(
      runoff,
      shape,
      rig,
      profile,
      vessel.current,
      film.current,
      beads.current,
      splashes.current,
      dt,
      still
    )
    const count = bubbles(gas.current, wall.current, shape, profile, runtime, rig, slope, model.t)
    audio?.fizz(rig.energy)
    rig.sample?.(fraction, count, rig.energy, runoff.loss)
    if (still && (moving || rig.foam > 0 || rig.peak > 0 || runoff.active)) invalidate()
  })

  // .glb 替换插槽：将 glass 网格换成与 radiusAt 内壁轮廓一致的本地杯体，
  // 保留父组的动力学、液体、泡沫、气泡及凝露。展台、相机不随杯身摇晃。
  return (
    <>
      <group ref={vessel}>
        <mesh geometry={geo.liquid} material={materials.back} />
        <mesh geometry={geo.foam} material={materials.foam} />
        <instancedMesh ref={gas} args={[undefined, materials.gas, MAX_GAS]} frustumCulled={false} renderOrder={1}>
          <sphereGeometry args={[1, 6, 4]} />
        </instancedMesh>
        <mesh geometry={geo.liquid} material={materials.liquid} renderOrder={2} />
        <instancedMesh
          ref={wall}
          args={[undefined, materials.wall, MAX_WALL]}
          frustumCulled={false}
          renderOrder={3}
        >
          <sphereGeometry args={[1, 5, 4]} />
        </instancedMesh>
        <mesh geometry={geo.glass} material={materials.glass} renderOrder={4} />
        <instancedMesh
          ref={condensation}
          args={[undefined, materials.dew, dew.length]}
          frustumCulled={false}
          renderOrder={5}
        >
          <sphereGeometry args={[1, 6, 4]} />
        </instancedMesh>
        <mesh geometry={spill.geo} ref={film} material={materials.spill} frustumCulled={false} renderOrder={6} />
        <group position-y={7}>
          <mesh ref={jet} material={materials.stream} geometry={pour.geometry} frustumCulled={false} />
          <instancedMesh
            ref={flecks}
            args={[undefined, materials.creamDrop, SPLASH_COUNT]}
            renderOrder={3}
            frustumCulled={false}
          >
            <sphereGeometry args={[1, 7, 5]} />
          </instancedMesh>
        </group>
      </group>
      <instancedMesh
        ref={beads}
        args={[undefined, materials.creamDrop, MAX_DROPS]}
        frustumCulled={false}
        renderOrder={7}
      >
        <sphereGeometry args={[1, 8, 6]} />
      </instancedMesh>
      <instancedMesh
        ref={splashes}
        args={[undefined, materials.beerDrop, MAX_DROPS]}
        frustumCulled={false}
        renderOrder={7}
      >
        <sphereGeometry args={[1, 8, 6]} />
      </instancedMesh>
    </>
  )
}

function Plinth() {
  const { stone, brass, profile } = useMemo(
    () => ({
      stone: plinthMaterial(false),
      brass: plinthMaterial(true),
      profile: [
        [0, -0.256],
        [1.72, -0.256],
        [1.79, -0.23],
        [1.8, -0.21],
        [1.8, -0.199],
        [1.78, -0.18],
        [1.78, -0.162],
        [1.81, -0.15],
        [1.81, -0.05],
        [1.803, -0.034],
        [1.773, -0.006],
        [1.757, 0],
        [1.69, 0],
        [0, 0],
      ].map((p) => new Vector2(...p)),
    }),
    []
  )
  useEffect(
    () => () => {
      stone.dispose()
      brass.dispose()
    },
    [stone, brass]
  )
  return (
    <group>
      <mesh material={stone}>
        <latheGeometry args={[profile, 180]} />
      </mesh>
      {[
        [1.802, -0.035, 0.009],
        [1.786, -0.175, 0.011],
        [1.65, 0, 0.004],
      ].map(([r, y, thickness]) => (
        <mesh key={r} material={brass} rotation-x={-Math.PI / 2} position-y={y}>
          <torusGeometry args={[r, thickness, 8, 180]} />
        </mesh>
      ))}
    </group>
  )
}

function Viewer({ controls, still, isolated }) {
  const orbit = useRef()
  const { camera, size, invalidate } = useThree()
  useLayoutEffect(() => {
    camera.fov = MathUtils.radToDeg(2 * Math.atan(Math.max(isolated ? 5.39 : 5.68, 4.08 / camera.aspect) / 28))
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, size, invalidate, isolated])
  useImperativeHandle(
    controls,
    () => ({
      reset() {
        orbit.current.reset()
        invalidate()
      },
      lockDrag(lock) {
        orbit.current.enableRotate = !lock
      },
      rotate(direction) {
        orbit.current.setAzimuthalAngle(orbit.current.getAzimuthalAngle() + direction * 0.29)
      },
      zoom(factor) {
        camera.position.setLength(MathUtils.clamp(camera.position.length() * factor, 10, 19))
        orbit.current.update()
        invalidate()
      },
    }),
    [camera, invalidate]
  )
  return (
    <OrbitControls
      ref={orbit}
      enablePan={false}
      enableDamping={!still}
      dampingFactor={0.095}
      rotateSpeed={0.6}
      zoomSpeed={0.62}
      minDistance={10}
      maxDistance={19}
      minPolarAngle={Math.PI * 0.29}
      maxPolarAngle={Math.PI * 0.484}
    />
  )
}

export default function BeerScene({ beer, rig, audio, controls, still, onReady, isolated = false }) {
  return (
    <Canvas
      dpr={[1, 1.65]}
      frameloop={still ? 'demand' : 'always'}
      camera={{ position: [0, 2.54, 13.77], near: 0.1, far: 50, fov: 22 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      onCreated={onReady}
    >
      <ambientLight intensity={0.44} />
      <directionalLight position={[-4, 7, 4]} intensity={1.7} color="#fff0d8" />
      <directionalLight position={[4, 1, -3]} intensity={1.2} color="#ffd19a" />
      <group position-y={isolated ? -1.93 : -1.735}>
        {!isolated && <Plinth />}
        <Glass beer={beer} rig={rig} audio={audio} still={still} />
      </group>
      <Viewer controls={controls} still={still} isolated={isolated} />
    </Canvas>
  )
}
