import { memo, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CatmullRomCurve3, LatheGeometry, MathUtils, Vector2, Vector3 } from 'three'
import { glassTypes } from '../data/containers'
import { Bench, Contact, Label, Ring, Rod, Studio, Turned } from './Studio.jsx'
import { alloy, bottleSurface, label, surface, stone } from './finishes'
import { Dew, Vapour } from './containerEffects'
import { createDraught, SPLASH_COUNT } from './draught'

const circle = 2 * Math.PI
const kegWall = [
  [0.82, 0.11],
  [0.87, 0.16],
  [0.87, 0.205],
  [0.82, 0.244],
  [0.813, 0.58],
  [0.845, 0.616],
  [0.869, 0.642],
  [0.87, 0.691],
  [0.842, 0.716],
  [0.813, 0.745],
  [0.813, 1.819],
  [0.843, 1.844],
  [0.871, 1.87],
  [0.871, 1.914],
  [0.843, 1.943],
  [0.813, 1.978],
  [0.813, 2.314],
  [0.852, 2.363],
  [0.868, 2.4],
  [0.868, 2.444],
  [0.846, 2.47],
]
const kegBody = [
  [0, 0.023],
  [0.774, 0.023],
  [0.81, 0.053],
  ...kegWall,
  [0.81, 2.49],
  [0.764, 2.51],
  [0.711, 2.56],
  [0.57, 2.64],
  [0.35, 2.681],
  [0.31, 2.711],
  [0.307, 2.751],
  [0, 2.756],
]
const bottleWall = [
  [0.561, 0.103],
  [0.583, 0.156],
  [0.587, 0.22],
  [0.582, 0.279],
  [0.582, 0.448],
  [0.586, 0.485],
  [0.586, 2.243],
  [0.581, 2.32],
  [0.565, 2.411],
  [0.54, 2.502],
  [0.506, 2.578],
  [0.457, 2.662],
  [0.399, 2.73],
  [0.343, 2.809],
  [0.301, 2.886],
  [0.261, 3.002],
  [0.242, 3.135],
  [0.224, 3.422],
  [0.207, 3.782],
  [0.208, 3.841],
  [0.225, 3.879],
  [0.243, 3.91],
  [0.24, 3.95],
  [0.228, 3.981],
]
const bottleBody = [
  [0, 0.142],
  [0.238, 0.125],
  [0.36, 0.039],
  [0.471, 0.024],
  [0.524, 0.05],
  ...bottleWall,
  [0.222, 4.025],
  [0.235, 4.043],
  [0.241, 4.086],
  [0.232, 4.12],
  [0.211, 4.142],
  [0.181, 4.14],
  [0.168, 4.117],
  [0.168, 4.041],
  [0.174, 3.956],
]
const bottleBeer = [
  [0, 0.16],
  [0.229, 0.158],
  [0.39, 0.117],
  [0.503, 0.121],
  ...bottleWall.filter((p) => p[1] > 0.15 && p[1] < 3.65).map(([r, y]) => [r - 0.024, y]),
  [0.19, 3.649],
  [0.186, 3.657],
  [0.154, 3.643],
  [0, 3.643],
]
const canWall = [
  [0.626, 0.179],
  [0.644, 0.206],
  [0.655, 0.26],
  [0.656, 2.304],
  [0.648, 2.35],
  [0.619, 2.408],
  [0.561, 2.474],
  [0.545, 2.509],
  [0.546, 2.534],
]
const canBody = [
  [0, 0.124],
  [0.415, 0.115],
  [0.487, 0.092],
  [0.508, 0.034],
  [0.519, 0.022],
  [0.542, 0.023],
  [0.565, 0.048],
  [0.582, 0.121],
  ...canWall,
  [0.559, 2.568],
  [0.562, 2.588],
  [0.554, 2.6],
  [0.519, 2.601],
  [0.503, 2.59],
  [0.493, 2.54],
  [0.422, 2.552],
  [0, 2.552],
]
const leverProfile = [
  [0, 0],
  [0.054, 0],
  [0.063, 0.012],
  [0.062, 0.137],
  [0.078, 0.161],
  [0.083, 0.284],
  [0.096, 0.476],
  [0.089, 0.501],
  [0.074, 0.519],
  [0.049, 0.524],
  [0, 0.53],
]
const taster = [
  [0, 0],
  [0.165, 0],
  [0.184, 0.023],
  [0.191, 0.08],
  [0.245, 0.715],
  [0.239, 0.726],
  [0.228, 0.724],
  [0.222, 0.714],
]
const nozzle = new CatmullRomCurve3(
  [
    [0, 3.088, 0.2],
    [-0.051, 3.088, 0.372],
    [-0.226, 3.05, 0.552],
    [-0.324, 2.928, 0.684],
    [-0.385, 2.827, 0.793],
    [-0.428, 2.73, 0.9],
    [-0.431, 2.625, 0.929],
  ].map((p) => new Vector3(...p))
)

function crown() {
  const pts = [
    [0.268, 0],
    [0.268, 0.037],
    [0.258, 0.081],
    [0.247, 0.109],
    [0.235, 0.123],
    [0.215, 0.13],
    [0.182, 0.13],
    [0.17, 0.125],
    [0, 0.125],
  ]
  const geo = new LatheGeometry(
    pts.map((p) => new Vector2(...p)),
    168
  )
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const a = (Math.floor(i / pts.length) / 168) * circle
    const f = 1 + 0.056 * Math.cos(21 * a) * (1 - MathUtils.smoothstep(pos.getY(i), 0.018, 0.118))
    pos.setXYZ(i, pos.getX(i) * f, pos.getY(i), pos.getZ(i) * f)
  }
  geo.computeVertexNormals()
  return geo
}

function kit() {
  const bottle = bottleSurface()
  const core = {
    steel: alloy('#cececc', 0.475),
    silver: alloy('#efeeec', 0.136),
    pewter: alloy('#c8cfda', 0.28),
    brass: alloy('#dc984a', 0.25),
    bronze: alloy('#b98246', 0.347),
    black: alloy('#38302a', 0.24),
    seal: alloy('#754021', 0.38),
    slate: stone(),
    bottleLabel: label('glass', 0.591, circle, 1.488),
    kegLabel: label('keg', 0.825, 1.82, 0.839),
    canLabel: label('can', 0.659, circle, 2.011),
    crown: crown(),
    drink: surface(
      'pour',
      { color: '#c4790a', roughness: 0.21 },
      {},
      `
      rgb = mix(vec3(.71,.326,.016),vec3(1.,.779,.2),.3+.66*(1.-dz))
        + .31*bell(x,-.58,.111)+.27*bell(x,.74,.094);
    `
    ),
    smallGlass: surface(
      'shooter',
      { color: '#fff1d5', transparent: true, depthWrite: false, ior: 1.49 },
      {},
      `
      rgb = vec3(.97,.94,.89);
      diffuseColor.a = min(1.,.06+.77*pow(1.-dz,2.)+.47*bell(x,-.586,.086)
        +.32*bell(x,.718,.134)+.56*bell(y,.034,.027));
    `
    ),
  }
  return {
    ...core,
    bottle,
    dispose() {
      for (const item of Object.values(core)) item.dispose()
      bottle.shell.dispose()
      bottle.liquid.dispose()
    },
  }
}

const Keg = memo(function Keg({ m, state, still, dew }) {
  const handle = useRef(),
    cup = useRef(),
    flow = useRef(),
    draft = useRef(),
    head = useRef()
  const flecks = useRef()
  const pour = useMemo(createDraught, [])
  useEffect(() => () => pour.dispose(), [pour])
  useFrame(() => {
    const t = state.id === 'keg' ? state.elapsed : 12
    const rise = MathUtils.smoothstep(t, 0, 0.092)
    const open = rise - MathUtils.smoothstep(t, 1.214, 1.32)
    handle.current.rotation.z = open * 0.57
    handle.current.rotation.x = open * 0.33
    const level = MathUtils.smoothstep(t, 0.24, 1.42)
    const h = 0.04 + 0.507 * level
    cup.current.visible = t < 2.63
    cup.current.scale.setScalar(Math.max(0.001, rise - MathUtils.smoothstep(t, 2.24, 2.63)))
    draft.current.scale.y = h
    draft.current.position.y = 0.05 + h / 2
    head.current.position.y = 0.05 + h
    head.current.scale.y = level
    const fall = MathUtils.smoothstep(t, 0.098, 0.29)
    const cutoff = MathUtils.smoothstep(t, 1.228, 1.42)
    pour.update(flow.current, flecks.current, 2.58 - h - 0.07 * level, 0.039, fall, cutoff, t)
  })
  return (
    <>
      <Contact radius={0.838} />
      <Turned points={kegBody} material={m.steel} />
      <Label material={m.kegLabel} y={1.28} radius={0.825} height={0.839} span={1.82} />
      {[0.14, 0.197, 0.647, 0.692, 1.878, 1.914, 2.396, 2.447].map((y) => (
        <Ring key={y} radius={y < 0.155 ? 0.853 : 0.862} position-y={y} tube={0.012} material={m.silver} />
      ))}
      {[0.294, 0.552, 0.784, 1.777, 2.009, 2.291].map((y) => (
        <Ring key={y} radius={0.813} position-y={y} tube={0.006} material={m.black} />
      ))}
      <Ring material={m.black} radius={0.79} position-y={0.051} tube={0.05} />
      <Ring material={m.silver} radius={0.66} position-y={2.593} tube={0.018} />
      <Rod material={m.black} radius={0.323} length={0.111} position-y={2.734} />
      <Rod material={m.brass} radius={0.337} length={0.091} position-y={2.797} sides={12} />
      <Rod material={m.silver} radius={0.171} length={0.271} position-y={2.933} />
      <Ring material={m.black} radius={0.17} tube={0.015} position-y={2.967} />
      <Rod
        material={m.silver}
        radius={0.133}
        length={0.49}
        rotation-x={Math.PI / 2}
        position={[0, 3.096, 0.072]}
      />
      <Ring material={m.brass} radius={0.135} tube={0.034} rotation-x={0} position={[0, 3.096, 0.27]} />
      <mesh material={m.brass}>
        <tubeGeometry args={[nozzle, 24, 0.069, 14, false]} />
      </mesh>
      <Ring material={m.silver} radius={0.067} tube={0.014} position={[-0.431, 2.641, 0.927]} />
      <group ref={handle} position={[0, 3.125, 0.064]}>
        <Rod material={m.brass} radius={0.054} length={0.287} position-y={0.158} />
        <Turned material={m.black} points={leverProfile} position-y={0.247} />
        <Ring material={m.brass} radius={0.062} tube={0.013} position-y={0.313} />
        <Ring material={m.brass} radius={0.095} tube={0.009} position-y={0.698} />
      </group>
      <group position={[-0.431, 2.633, 0.932]}>
        <mesh ref={flow} geometry={pour.geometry} frustumCulled={false} material={m.drink} />
        <instancedMesh ref={flecks} args={[undefined, undefined, SPLASH_COUNT]} frustumCulled={false}>
          <sphereGeometry args={[1, 6, 4]} />
          <meshStandardMaterial color="#fff1bc" />
        </instancedMesh>
      </group>
      <group ref={cup} position={[-0.431, 0.012, 1.009]}>
        <Turned points={taster} material={m.smallGlass} renderOrder={4} />
        <Ring material={m.silver} radius={0.235} tube={0.009} position-y={0.718} />
        <mesh ref={draft} material={m.drink}>
          <cylinderGeometry args={[0.212, 0.165, 1, 60]} />
        </mesh>
        <Rod ref={head} radius={0.216} length={0.126}>
          <meshStandardMaterial color="#fff3d9" />
        </Rod>
      </group>
      <Dew profile={kegWall} size={834} density={dew} seed={984} still={still} />
    </>
  )
})

const Bottle = memo(function Bottle({ m, state, still, dew }) {
  const lid = useRef()
  useFrame(() => {
    const t = state.id === 'glass' ? state.elapsed : 12
    const pop = MathUtils.clamp((t - 0.035) / 0.69, 0, 1)
    const reseal = MathUtils.smoothstep(t, 1.74, 2.04)
    const toss = pop * (1 - reseal)
    lid.current.position.set(
      toss * 0.83,
      4.036 + toss * (1.91 - pop * 2.92) + 0.157 * (1 - reseal) * pop,
      -toss * 0.34
    )
    lid.current.rotation.set(toss * 4.12, 0, -toss * 6.9)
    lid.current.scale.setScalar(Math.max(0.001, 1 - MathUtils.smoothstep(pop, 0.64, 0.97) + reseal))
  })
  return (
    <>
      <Contact radius={0.544} />
      <Turned material={m.bottle.liquid} points={bottleBeer} />
      <Turned material={m.bottle.shell} points={bottleBody} renderOrder={3} />
      <Label material={m.bottleLabel} y={1.361} radius={0.591} height={1.488} />
      <Ring material={m.brass} radius={0.221} tube={0.018} position-y={3.856} />
      <group ref={lid}>
        <mesh geometry={m.crown} material={m.brass} />
        <Ring material={m.bronze} radius={0.154} tube={0.006} position-y={0.126} />
        <Rod material={m.seal} radius={0.239} length={0.023} position-y={0.02} />
      </group>
      <Dew profile={bottleWall} size={1277} density={dew} seed={793} still={still} />
      <Vapour position={[0, 4.144, 0]} model={state} still={still} />
      <Vapour position={[0, 0.94, 0]} model={state} still={still} reaction />
    </>
  )
})

const Can = memo(function Can({ m, state, still, dew }) {
  const tab = useRef(),
    aperture = useRef(),
    can = useRef()
  useFrame(() => {
    const t = state.id === 'can' ? state.elapsed : 10
    const open = MathUtils.smoothstep(t, 0, 0.13) - MathUtils.smoothstep(t, 1.6, 1.97)
    can.current.rotation.x = open * 0.32
    can.current.position.y = 0.552 * Math.sin(open * 0.32)
    tab.current.rotation.x = open * (1.34 - 0.89 * MathUtils.smoothstep(t, 0.32, 0.66))
    aperture.current.visible = t > 0.085 && t < 1.82
  })
  return (
    <>
      <Contact radius={0.542} />
      <group ref={can}>
        <Turned material={m.pewter} points={canBody} />
        <Label material={m.canLabel} radius={0.659} height={2.011} y={1.288} />
        <Ring material={m.silver} radius={0.531} tube={0.025} position-y={2.594} />
        <Ring material={m.black} radius={0.467} tube={0.006} position-y={2.557} />
        <Ring material={m.silver} radius={0.429} tube={0.009} position-y={2.553} />
        <Ring material={m.black} radius={0.143} tube={0.009} position={[0, 2.555, 0.239]} scale-x={1.234} />
        <Rod
          ref={aperture}
          material={m.black}
          radius={0.143}
          length={0.008}
          position={[0, 2.556, 0.239]}
          scale-x={1.234}
        />
        <Rod material={m.silver} radius={0.054} length={0.043} position-y={2.572} />
        <group ref={tab} position-y={2.587}>
          <Ring material={m.silver} radius={0.108} tube={0.038} position-z={-0.186} scale-y={1.172} />
          <mesh material={m.steel} position-z={0.012}>
            <boxGeometry args={[0.212, 0.032, 0.231]} />
          </mesh>
          <Rod material={m.pewter} radius={0.044} length={0.043} position-y={0.014} />
        </group>
        <Vapour position={[0, 2.602, 0.239]} model={state} still={still} />
        <Dew profile={canWall} size={938} density={dew} seed={879} still={still} />
      </group>
    </>
  )
})

// 将滑块更新与逐帧动画分开，拖动刻度无需重做旋转体、酒标或凝露缓冲区。
function Gallery({ readings, glass, shot, still }) {
  const m = useMemo(kit, [])
  const models = useMemo(
    () => [
      { id: '', elapsed: 12 },
      { id: '', elapsed: 12, risk: 0 },
      { id: '', elapsed: 12 },
    ],
    []
  )
  const target = useMemo(() => new Vector3(...glassTypes[glass].filter), [glass])
  const previous = useRef()
  const invalidate = useThree((state) => state.invalidate)
  useLayoutEffect(() => {
    if (still) invalidate()
  }, [readings, shot, still, invalidate])
  useEffect(() => () => m.dispose(), [m])
  useFrame(({ clock }, dt) => {
    if (previous.current !== shot) {
      for (const spec of models) spec.elapsed = 12
      if (shot) {
        models[shot.index].id = readings[shot.index].id
        models[shot.index].elapsed = 0
      }
      previous.current = shot
    }
    for (const spec of models) {
      spec.elapsed = still ? 12 : spec.elapsed + Math.min(dt, 0.1)
    }
    const f = still ? 1 : 1 - Math.exp(-dt * 16)
    m.bottle.glass.value.lerp(target, f)
    m.bottle.exposure.value = readings[1].risk
    m.bottle.time.value = still ? 0.8 : clock.elapsedTime
    models[1].risk = readings[1].risk
  }, -1)
  return (
    <group position-y={-1.931}>
      <Bench />
      {/* 本地 .glb 替换插槽。保持三个原点都在容器底面中心，开封机构与凝露独立。 */}
      {[Keg, Bottle, Can].map((Vessel, i) => (
        <group key={readings[i].id} position-x={(i - 1) * 1.91}>
          <Vessel state={models[i]} m={m} still={still} dew={readings[i].dew} />
        </group>
      ))}
    </group>
  )
}

export default function ContainerScene({ onReady, ...props }) {
  return (
    <Studio onReady={onReady} width={6.33} height={5.34} incline={2.72} idle={props.still}>
      <Gallery {...props} />
    </Studio>
  )
}
