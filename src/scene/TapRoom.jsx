import { memo, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  CanvasTexture,
  CatmullRomCurve3,
  MathUtils,
  MeshBasicMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
} from 'three'
import { Bench, Contact, Ring, Rod, Studio, Turned } from './Studio.jsx'
import { alloy, surface } from './finishes'
import { colorSample, createMaterials, makeFoam } from './materials'
import { blendShape, createVessel, getShape, height, fill } from './glassware'
import { createGas, MAX_GAS, MAX_WALL } from './particles'
import { createDraught, fillFromTap, pourAt, SPLASH_COUNT } from './draught'

const clamp = MathUtils.clamp
const scale = 0.692
const boardY = 0.064
const ranks = [-2.024, 0, 2.024]
const handle = [
  [0, 0],
  [0.082, 0],
  [0.097, 0.03],
  [0.111, 0.084],
  [0.119, 0.23],
  [0.148, 0.329],
  [0.149, 0.437],
  [0.143, 0.48],
  [0.122, 0.508],
  [0.106, 0.535],
  [0.08, 0.56],
  [0, 0.562],
]
const tip = [
  [0, 0],
  [0.064, 0],
  [0.081, 0.023],
  [0.085, 0.141],
  [0.119, 0.213],
  [0.121, 0.263],
  [0.092, 0.281],
  [0.088, 0.377],
  [0.064, 0.445],
  [0, 0.515],
]
const tapLine = new CatmullRomCurve3(
  [
    [-2.874, 0.065, -0.796],
    [-2.874, 3.25, -0.796],
    [-2.836, 3.502, -0.796],
    [-2.681, 3.646, -0.796],
    [-2.499, 3.67, -0.796],
    [2.499, 3.67, -0.796],
    [2.681, 3.646, -0.796],
    [2.836, 3.502, -0.796],
    [2.874, 3.25, -0.796],
    [2.874, 0.065, -0.796],
  ].map((p) => new Vector3(...p))
)

function badge(index) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#f4e1b4'
  ctx.fillRect(0, 0, 256, 256)
  ctx.lineWidth = 3
  ctx.strokeStyle = '#7d5125'
  for (const r of [105, 111]) {
    ctx.beginPath()
    ctx.arc(128, 128, r, 0, 2 * Math.PI)
    ctx.stroke()
  }
  ctx.fillStyle = '#3c2010'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'bold 106px Georgia'
  ctx.fillText('0' + (index + 1), 128, 126)
  ctx.beginPath()
  ctx.arc(128, 197, 5, 0, 2 * Math.PI)
  ctx.fill()
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  const mat = new MeshBasicMaterial({ map, toneMapped: false })
  mat.addEventListener('dispose', () => map.dispose())
  return mat
}

// 木纹来自旋切方向与细年轮噪声。展柜上方采用打磨铜管和搪瓷编号。
function fixtures() {
  const materials = {
    brass: alloy('#dea352', 0.237),
    antique: alloy('#b98247', 0.31),
    chrome: alloy('#ebe4d5', 0.12),
    iron: alloy('#3c3a3a', 0.29),
    dark: alloy('#232024', 0.11),
    enamel: alloy('#782e18', 0.33),
    walnut: surface(
      'walnut',
      { color: '#642e16', roughness: 0.39, clearcoat: 0.24 },
      {},
      `
      float xw=vModel.x, z= vModel.y+vModel.z*.53;
      float knots=.013*sin(xw*3.+z*11.)+.014*sin(xw*1.8+z*8.);
      float rings=z+knots+.036*sin(xw*1.42+z*4.);
      float fibers=.52+.25*sin(rings*113.)+.223*grain(vec2(floor(rings*730.),floor(xw*1.77)));
      float streak=.38+.62*grain(vec2(floor(vModel.y*846.),floor(xw*1.2)));
      vec3 wood=mix(vec3(.156,.071,.032),vec3(.515,.287,.139),fibers*streak);
      rgb=wood*(.75+.52*normal.y+.27*bell(xw,0.,1.92))+
        galleryLight(normal,vModel,.61)*.092+.06*grain(gl_FragCoord.xy);
    `
    ),
    warm: surface(
      'coaster',
      { color: '#c7782f', metalness: 0.62, roughness: 0.324 },
      {},
      `
      float r=length(vModel.xz);
      rgb=vec3(.392,.225,.074)+vec3(.61,.411,.167)*bell(r,.58,.257)
        + .047*grain(gl_FragCoord.xy);
    `
    ),
  }
  const numbers = [badge(0), badge(1), badge(2)]
  const foam = makeFoam()
  return {
    ...materials,
    numbers,
    foam,
    dispose() {
      Object.values(materials).forEach((m) => m.dispose())
      numbers.forEach((m) => m.dispose())
      foam.dispose()
    },
  }
}

const Tower = memo(function Tower({ m }) {
  return (
    <>
      <Bench width={6.479} depth={2.43} surface={m.walnut} />
      <mesh material={m.antique}>
        <tubeGeometry args={[tapLine, 116, 0.113, 22, false]} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 2.874, 0, -0.796]}>
          <Rod radius={0.243} material={m.brass} position-y={0.079} length={0.115} />
          <Rod radius={0.183} material={m.antique} position-y={0.142} length={0.116} />
          <Ring radius={0.151} tube={0.024} material={m.chrome} position-y={0.189} />
          <Rod radius={0.144} material={m.iron} position-y={1.762} length={2.716} />
          {[0.379, 0.497, 3.007, 3.104, 3.205].map((y) => (
            <Ring key={y} radius={0.143} tube={0.016} position-y={y} material={m.brass} />
          ))}
        </group>
      ))}
      {[-2.26, -1.79, -0.255, 0.255, 1.79, 2.26].map((x) => (
        <Ring
          key={x}
          radius={0.127}
          tube={0.021}
          position={[x, 3.67, -0.796]}
          rotation-z={Math.PI / 2}
          rotation-x={0}
          material={m.brass}
        />
      ))}
    </>
  )
})

function Tap({ m, rank, lever, selected }) {
  return (
    <>
      <Contact radius={0.714} />
      <Rod length={0.04} radius={0.735} material={selected ? m.warm : m.iron} position-y={0.026} />
      <Ring radius={0.728} tube={0.017} material={m.brass} position-y={0.044} />
      <Ring radius={0.681} tube={0.008} material={selected ? m.chrome : m.antique} position-y={0.054} />
      <group position={[0, 3.67, 0]}>
        <Rod radius={0.142} length={0.703} rotation-x={Math.PI / 2} position-z={-0.45} material={m.brass} />
        <Rod
          radius={0.184}
          length={0.202}
          rotation-x={Math.PI / 2}
          position-z={-0.218}
          material={m.iron}
          sides={8}
        />
        <Turned points={tip} position-y={-0.52} material={m.chrome} />
        <Ring radius={0.109} tube={0.024} material={m.brass} position-y={-0.26} />
        <group ref={lever}>
          <Rod radius={0.092} length={0.592} position-y={0.296} material={m.brass} />
          <Ring radius={0.107} tube={0.023} material={m.chrome} position-y={0.392} />
          <Turned points={handle} position-y={0.462} material={selected ? m.enamel : m.dark} />
          {[0.491, 0.923].map((y) => (
            <Ring radius={y < 0.6 ? 0.111 : 0.146} tube={0.011} key={y} position-y={y} material={m.brass} />
          ))}
          <mesh material={m.brass} position-y={1.017} scale={[0.077, 0.043, 0.077]}>
            <sphereGeometry args={[1, 16, 12]} />
          </mesh>
        </group>
        <Rod radius={0.252} length={0.288} rotation-x={Math.PI / 2} material={m.brass} />
        <Ring rotation-x={0} radius={0.237} tube={0.037} position-z={0.142} material={m.chrome} />
        <Ring rotation-x={0} radius={0.216} tube={0.024} position-z={0.157} material={m.brass} />
        <mesh position-z={0.166} material={m.numbers[rank]}>
          <circleGeometry args={[0.204, 64]} />
        </mesh>
      </group>
    </>
  )
}

function createSample(beer, m) {
  const shape = getShape(beer.id)
  const p = beer.foamProfile
  fill(shape, p.baseHeight, +(p.type === 'belgian-dome'), 0)
  const geo = createVessel(shape),
    materials = createMaterials(beer, shape, m.foam)
  const pour = createDraught()
  return {
    materials,
    geo,
    shape,
    pour,
    gas: createGas(0.31),
    slope: new Vector2(),
    t: 0,
    burst: 0,
    elapsed: 12,
    blend: 0,
    last: 1,
    lastFoam: 0,
    dispose() {
      materials.dispose()
      geo.dispose()
      pour.dispose()
    },
  }
}

function Sample({ beer, rank, m, ticket, selected, still }) {
  const lever = useRef(),
    jet = useRef(),
    gas = useRef(),
    wall = useRef(),
    flecks = useRef()
  const model = useMemo(() => createSample(beer, m), [m])
  const { geo, materials, shape } = model
  const target = useMemo(
    () => ({
      beer: colorSample(beer.srmColor),
      foam: colorSample(beer.foamProfile.color),
      dome: +(beer.foamProfile.type === 'belgian-dome'),
      nitro: +(beer.foamProfile.type === 'nitro-cascade'),
    }),
    [beer]
  )
  const invalidate = useThree((state) => state.invalidate)
  useLayoutEffect(() => {
    model.blend = 1
    invalidate()
  }, [model, beer, invalidate])
  useLayoutEffect(() => {
    model.elapsed = ticket?.rank === rank && ticket.id === beer.id && !still ? 0 : 12
    model.last = -1
  }, [ticket, model, beer, rank, still])
  useEffect(() => () => model.dispose(), [model])
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.11)
    const t = (model.elapsed += dt)
    const u = materials.uniforms
    model.t += still ? 0 : dt
    const p = beer.foamProfile
    const { open, progress, rise, tail, surge } = pourAt(t)
    lever.current.rotation.z = -0.38 * open
    lever.current.rotation.x = 0.66 * open
    // 先开酒头，酒柱自由落下，在杯底聚成酒液。截流后，剩余酒柱继续下落。
    const reshape = model.blend > 0
    if (reshape) {
      const k = still || model.blend < 0.002 ? 1 : 1 - Math.exp(-dt * 9.6)
      model.blend *= 1 - k
      blendShape(shape, beer.id, k)
      u.uBeer.value.lerp(target.beer, k)
      u.uCream.value.lerp(target.foam, k)
      u.uDark.value = MathUtils.lerp(u.uDark.value, Math.min(1, beer.srm / 38), k)
      u.uNitro.value = MathUtils.lerp(u.uNitro.value, target.nitro, k)
      u.uDome.value = MathUtils.lerp(u.uDome.value, target.dome, k)
      u.uHaze.value = MathUtils.lerp(u.uHaze.value, beer.turbidity, k)
      u.uBase.value = shape.base
    }
    u.uTime.value = model.t
    u.uBurst.value = model.burst = surge
    u.uFall.value += still ? 0 : dt * (0.245 + surge * 0.75)
    if (reshape || model.last !== progress || model.lastFoam !== surge) {
      fillFromTap(shape, p, target.dome, progress, surge)
      geo.update(shape, model.slope, reshape)
      u.uHead.value = shape.head
      u.uGap.value = shape.gap
      u.uCrown.value = shape.dome
      model.last = progress
      model.lastFoam = surge
    }
    const span = 3.16 - (height - shape.gap + shape.dome) * scale - boardY + 0.023
    model.pour.update(jet.current, flecks.current, span, 0.058, rise, tail, t)
    model.gas(gas.current, wall.current, shape, p, still ? 0 : dt, model, model.slope, model.t)
  })
  return (
    <group position-x={ranks[rank]}>
      <Tap rank={rank} m={m} selected={selected} lever={lever} />
      <group position-y={3.16}>
        <mesh ref={jet} material={materials.stream} geometry={model.pour.geometry} frustumCulled={false} />
        <instancedMesh
          ref={flecks}
          args={[undefined, materials.creamDrop, SPLASH_COUNT]}
          renderOrder={3}
          frustumCulled={false}
        >
          <sphereGeometry args={[1, 6, 4]} />
        </instancedMesh>
      </group>
      {/* 酒单复用一号馆程序化玻璃、泡层和气泡。此处可替换为同尺寸的本地 .glb 杯身。 */}
      <group position-y={boardY} scale={scale}>
        <mesh geometry={geo.liquid} material={materials.back} />
        <mesh geometry={geo.foam} material={materials.foam} />
        <instancedMesh
          ref={gas}
          args={[undefined, materials.gas, Math.ceil(MAX_GAS * 0.31)]}
          frustumCulled={false}
          renderOrder={1}
        >
          <sphereGeometry args={[1, 6, 5]} />
        </instancedMesh>
        <mesh geometry={geo.liquid} material={materials.liquid} renderOrder={2} />
        <instancedMesh
          ref={wall}
          args={[undefined, materials.wall, Math.ceil(MAX_WALL * 0.31)]}
          frustumCulled={false}
          renderOrder={3}
        >
          <sphereGeometry args={[1, 5, 4]} />
        </instancedMesh>
        <mesh geometry={geo.glass} material={materials.glass} renderOrder={4} />
      </group>
    </group>
  )
}

export default function TapRoom({ flight, active, ticket, onReady, still }) {
  const m = useMemo(fixtures, [])
  useEffect(() => () => m.dispose(), [m])
  return (
    <Studio width={6.8} height={5.53} incline={2.434} idle={still} onReady={onReady}>
      <group position-y={-2.267}>
        <Tower m={m} />
        {flight.map(({ beer }, rank) => (
          <Sample key={rank} {...{ beer, rank, m, ticket, still }} selected={active === rank} />
        ))}
      </group>
    </Studio>
  )
}
