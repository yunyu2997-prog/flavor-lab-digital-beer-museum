import { memo, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import { Studio, Bench, Turned, Ring, Rod, Contact } from './Studio'
import {
  useHardware,
  Block,
  Valve,
  Pipe,
  Joint,
  Gauge,
  Window,
  Wort,
  Rivets,
  Foot,
  RapidHeat,
} from './BrewParts'
import { Matter, Vapor } from './BrewMatter'
import { currentDemo } from '../data/brewing'

const pi = Math.PI
const tau = 2 * pi
const sides = [-1, 1]

function Spinner({ still, axis = 'y', speed = 1, children, ...props }) {
  const group = useRef()
  useFrame((_, dt) => {
    if (!still) group.current.rotation[axis] += Math.min(0.06, dt) * speed
  })
  return (
    <group ref={group} {...props}>
      {children}
    </group>
  )
}
function Hopper({ m, ...props }) {
  return (
    <group {...props}>
      <Turned
        material={m.copper}
        points={[
          [0.108, 0],
          [0.108, 0.23],
          [0.46, 0.62],
          [0.46, 0.8],
          [0.435, 0.81],
          [0.435, 0.62],
          [0.095, 0.23],
        ]}
      />
      <Rod material={m.gunmetal} radius={0.43} position-y={0.77} length={0.015} />
      <Ring radius={0.46} tube={0.028} position-y={0.8} material={m.brass} />
      <Ring radius={0.454} tube={0.02} position-y={0.635} material={m.steel} />
      <Joint m={m} size={0.108} position-y={0.19} />
    </group>
  )
}
function Kiln({ m, demo, still, state }) {
  return (
    <>
      <group position={[0, 1.64, 0]}>
        <group rotation-x={pi / 2}>
          <Turned
            material={m.copper}
            points={[
              [0, -0.87],
              [1.066, -0.82],
              [1.11, -0.67],
              [1.125, 0.5],
              [1.14, 0.76],
              [0.987, 0.76],
              [0.987, -0.81],
            ]}
          />
          <Turned
            material={m.interior}
            points={[
              [0, -0.78],
              [0.994, -0.78],
              [0.994, 0.766],
            ]}
          />
          {[-0.66, -0.38, 0.55, 0.755].map((y, i) => (
            <Ring
              key={y}
              radius={1.119}
              tube={i % 2 ? 0.044 : 0.032}
              position-y={y}
              material={i % 2 ? m.brass : m.gunmetal}
            />
          ))}
          <Ring radius={0.97} tube={0.052} position-y={0.796} material={m.steel} />
        </group>
        <Spinner still={still} axis="z" speed={0.29}>
          <Rivets m={m} axis="z" position-z={0.792} r={1.054} size={0.026} n={36} />
          {Array.from({ length: 8 }, (_, i) => (
            <group key={i} rotation-z={(i * pi) / 4}>
              <Block
                size={[0.035, 0.111, 1.49]}
                position={[0, 0.919, 0]}
                material={m.brass}
                rotation-z={-0.4}
              />
            </group>
          ))}
        </Spinner>
        <Matter kind="grain" count={950} {...{ still, demo }} />
        <mesh position-z={0.815} material={m.glass} renderOrder={6} scale={[1, 1, 0.048]}>
          <sphereGeometry args={[0.944, 80, 24, 0, tau, 0, pi]} />
        </mesh>
        <Rod radius={0.1} length={1.44} material={m.steel} rotation-x={pi / 2} />
        <Joint m={m} size={0.13} rotation-x={pi / 2} position-z={0.7} />
        <Pipe
          r={0.092}
          material={m.steel}
          points={[
            [-0.8, 0.5, -0.3],
            [-1.48, 0.5, -0.3],
            [-1.48, 1.83, -0.3],
          ]}
        />
        <Joint m={m} position={[-1.48, 1.42, -0.3]} size={0.105} />
        <Ring radius={0.1} tube={0.022} material={m.brass} position={[-1.48, 1.83, -0.3]} />
        <Vapor
          still={still}
          position={[-1.48, 2.16, -0.3]}
          scale={0.61}
          density={0.17 + demo.strength * 0.27}
        />
        <Pipe
          r={0.065}
          material={m.copper}
          points={[
            [1, 0.1, 0],
            [1.58, 0.1, 0],
            [1.58, -1.3, 0],
            [0.96, -1.3, 0],
          ]}
        />
        <Valve m={m} position={[1.58, -0.51, 0]} />
        <Joint m={m} position={[1.58, -0.95, 0]} />
        <Gauge m={m} value={state.roast} position={[1.15, 0.6, 0.43]} scale={1.04} />
        <Pipe
          r={0.048}
          material={m.brass}
          points={[
            [0.97, 0.38, 0.1],
            [1.15, 0.38, 0.1],
            [1.15, 0.56, 0.1],
            [1.15, 0.56, 0.42],
          ]}
        />
      </group>
      <Hopper m={m} position={[0, 2.732, 0.12]} scale={1.23} />
      <Block size={[2.42, 0.19, 1.6]} position={[0, 0.225, 0]} material={m.gunmetal} />
      <Block size={[2.47, 0.054, 1.665]} position={[0, 0.326, 0]} material={m.copper} />
      {sides.flatMap((x) =>
        sides.map((z) => (
          <group key={x + ':' + z}>
            <Foot m={m} x={x * 0.99} z={z * 0.62} h={0.235} />
            <Block
              size={[0.154, 0.68, 0.162]}
              position={[x * 0.862, 0.646, z * 0.656]}
              rotation-z={-x * 0.15}
              material={m.steel}
            />
          </group>
        ))
      )}
      <RapidHeat level={demo.strength} position-y={0.367} />
      <Contact radius={1.42} />
      <group position={[2.031, 0.007, 0.71]}>
        <Contact radius={0.296} />
        <Turned
          points={[
            [0, 0],
            [0.234, 0],
            [0.274, 0.04],
            [0.274, 0.993],
            [0.253, 0.993],
            [0.253, 0.09],
            [0, 0.09],
          ]}
          material={m.glass}
          renderOrder={7}
        />
        <Wort
          r={0.249}
          h={0.646}
          position-y={0.087}
          color={demo.color}
          opacity={0.75 + 0.23 * demo.strength}
          haze={0.27}
          flow={0.15}
          still={still}
        />
        <Ring radius={0.258} tube={0.011} material={m.steel} position-y={0.987} />
        <Ring radius={0.256} tube={0.018} material={m.brass} position-y={0.038} />
        {Array.from({ length: 8 }, (_, i) => (
          <Block
            key={i}
            size={[i % 2 ? 0.069 : 0.13, 0.011, 0.011]}
            position={[0.11, 0.156 + i * 0.093, 0.254]}
            rotation-y={0.39}
            material={m.steel}
          />
        ))}
      </group>
    </>
  )
}

// 带透明剖面的容器。中段铜板留出开口，里面另设内衬、液体、筛板或发酵颗粒。
const VesselBody = memo(function VesselBody({ m, ferment = false, dry = false }) {
  const jacket = ferment ? m.steel : m.copper
  const windowAngle = 1.047
  return (
    <>
      <Contact radius={1.19} />
      {sides.flatMap((x) =>
        sides.map((z) => <Foot m={m} key={x + ':' + z} x={x * 0.78} z={z * 0.635} h={ferment ? 1.16 : 0.68} />)
      )}
      {ferment ? (
        <group>
          <Turned
            points={[
              [0.11, 0.21],
              [0.13, 0.33],
              [0.92, 0.89],
              [1, 0.95],
              [1.06, 1.1],
            ]}
            material={jacket}
          />
          <Joint size={0.109} m={m} position-y={0.25} />
          <Valve m={m} position={[0, 0.235, 0.084]} scale={0.65} />
        </group>
      ) : (
        <>
          <Turned
            material={jacket}
            points={[
              [0.34, 0.31],
              [0.777, 0.34],
              [0.937, 0.401],
              [1.075, 0.582],
              [1.084, 0.789],
              [0.998, 0.793],
            ]}
          />
          <Ring radius={1.071} tube={0.046} position-y={0.601} material={m.brass} />
          {!dry && <RapidHeat level={0.5} position-y={0.17} />}
        </>
      )}
      <group position-y={ferment ? 1.023 : 0.72} scale-y={ferment ? 0.9 : 1}>
        <Turned
          points={[
            [1.066, 0],
            [1.066, 1.62],
          ]}
          start={windowAngle}
          span={tau - 2 * windowAngle}
          material={jacket}
        />
        <Turned
          points={[
            [1.031, 0],
            [1.031, 1.62],
          ]}
          start={windowAngle}
          span={tau - 2 * windowAngle}
          material={m.interior}
        />
        <Window m={m} r={1.049} h={1.62} />
        {[0, 1.62].map((y) => (
          <group key={y} position-y={y}>
            <Rod radius={1.087} length={0.124} material={jacket} />
            <Ring radius={1.08} tube={0.027} position-y={0.072} material={m.brass} />
            <Ring radius={1.08} tube={0.024} position-y={-0.068} material={m.steel} />
            <Rivets m={m} n={28} r={1.09} size={0.023} />
          </group>
        ))}
        {sides.map((s) => (
          <Rod key={s} radius={0.036} length={1.55} position={[s * 0.912, 0.81, 0.54]} material={m.brass} />
        ))}
        {Array.from({ length: 11 }, (_, i) => (
          <Block
            key={i}
            position={[0.795, 0.26 + i * 0.112, 0.701]}
            size={[i % 5 ? 0.056 : 0.105, 0.011, 0.012]}
            rotation-y={0.84}
            material={m.brass}
          />
        ))}
      </group>
      <Turned
        material={jacket}
        position-y={ferment ? 2.53 : 2.39}
        points={
          ferment
            ? [
                [1.057, 0],
                [1.034, 0.116],
                [0.961, 0.191],
                [0.78, 0.245],
                [0.44, 0.296],
                [0.18, 0.309],
                [0.18, 0.415],
                [0, 0.415],
              ]
            : [
                [1.05, 0],
                [1.03, 0.1],
                [0.991, 0.171],
                [0.862, 0.269],
                [0.66, 0.393],
                [0.36, 0.534],
                [0.276, 0.59],
                [0.225, 0.69],
                [0.225, 0.76],
                [0.15, 0.767],
                [0, 0.767],
              ]
        }
      />
      <Ring
        radius={ferment ? 0.18 : 0.24}
        tube={0.032}
        material={m.brass}
        position-y={ferment ? 2.94 : 3.104}
      />
      <Pipe
        material={jacket}
        r={0.082}
        points={[
          [0.88, 2.64, -0.1],
          [1.54, 2.64, -0.1],
          [1.54, 0.56, -0.1],
          [0.81, 0.56, -0.1],
        ]}
      />
      {[0.98, 2.21].map((y) => (
        <Joint key={y} m={m} size={0.088} position={[1.54, y, -0.1]} />
      ))}
      <Valve m={m} position={[1.54, 1.57, 0]} />
      <Joint m={m} size={0.078} position={[1.54, 1.57, 0]} />
      <Pipe
        material={m.steel}
        r={0.036}
        points={[
          [-0.89, 2.42, -0.2],
          [-1.42, 2.42, -0.2],
          [-1.42, 0.62, -0.2],
          [-0.82, 0.62, -0.2],
        ]}
      />
      {[0.8, 2.18].map((y) => (
        <Joint key={y} m={m} size={0.062} position={[-1.42, y, -0.2]} />
      ))}
      <Window m={m} r={0.084} h={1.27} position={[-1.42, 0.86, -0.2]} />
      <Wort r={0.068} h={0.964} color="#e7942e" opacity={0.89} position={[-1.42, 0.86, -0.2]} still />
    </>
  )
})

function Mash({ m, demo, still }) {
  return (
    <>
      <Rod material={m.gunmetal} radius={0.215} length={0.41} position-y={3.355} />
      {[3.27, 3.35, 3.43, 3.51].map((y) => (
        <Ring key={y} material={m.brass} radius={0.215} tube={0.018} position-y={y} />
      ))}
      <Hopper m={m} scale={0.62} position={[-0.64, 2.697, 0.13]} />
      <Wort r={1.01} h={1.1} position-y={0.8} color="#de8528" opacity={0.34} haze={0.51} still={still} />
      <Matter kind="husks" h={0.13} count={430} base={0.99} {...{ still, demo }} />
      <Matter kind="sugar" h={1.08} count={306} base={0.803} {...{ still, demo }} />
      <Spinner still={still} speed={0.73}>
        <Rod radius={0.043} length={1.47} position-y={1.762} material={m.steel} />
        {[1.26, 1.78].map((y) => (
          <group key={y} position-y={y} rotation-y={3 * y}>
            <Block size={[1.646, 0.072, 0.048]} material={m.brass} />
            {sides.map((s) => (
              <Block
                key={s}
                position-x={s * 0.522}
                rotation-x={0.48}
                size={[0.411, 0.17, 0.05]}
                material={m.steel}
              />
            ))}
          </group>
        ))}
      </Spinner>
      <Ring position-y={0.971} radius={0.99} tube={0.024} material={m.brass} />
      {Array.from({ length: 17 }, (_, i) => (
        <Block
          key={i}
          material={m.gunmetal}
          position={[(i - 8) * 0.11, 0.959, 0]}
          size={[0.052, 0.027, 2 * Math.sqrt(0.966 - ((i - 8) * 0.11) ** 2)]}
        />
      ))}
      <Pipe
        material={m.copper}
        points={[
          [-0.77, 0.539, 0.55],
          [-1.61, 0.539, 0.55],
          [-1.61, 0.21, 0.55],
        ]}
      />
      <Valve m={m} position={[-1.23, 0.539, 0.55]} scale={0.76} />
    </>
  )
}
function Boil({ m, state, demo, still }) {
  const dry = state.addition === 2
  return (
    <>
      <Hopper m={m} scale={0.62} position={[-0.62, 2.668, 0.16]} />
      <Pipe
        r={0.113}
        material={m.copper}
        points={[
          [0, 3.12, 0],
          [0, 3.491, 0],
          [1.45, 3.491, 0],
          [1.45, 3.76, 0],
        ]}
      />
      <Joint m={m} position={[0.69, 3.491, 0]} rotation-z={pi / 2} size={0.111} />
      <Ring material={m.brass} radius={0.12} tube={0.024} position={[1.45, 3.761, 0]} />
      {!dry && (
        <Vapor
          position={[1.45, 4.012, 0]}
          scale={0.46}
          density={state.addition === 0 ? 0.42 : 0.26}
          still={still}
        />
      )}
      <Wort
        r={1.005}
        h={1.047}
        position-y={0.79}
        color="#ca6c14"
        opacity={0.34}
        flow={dry ? 0.2 : 2}
        still={still}
      />
      <Matter kind="hop" count={72} h={1.501} base={0.805} {...{ demo, still }} />
      <Matter kind="acid" count={213} h={1.03} base={0.798} {...{ demo, still }} />
      <Matter kind="oil" count={134} h={1.03} seed={913} base={0.791} {...{ demo, still }} />
      {!dry && (
        <>
          <Matter kind="bubbles" count={232} h={1.162} seed={952} base={0.86} {...{ demo, still }} />
          <Vapor still={still} position={[0, 2.25, 0.1]} density={0.31} scale={[1.62, 0.76, 1]} />
        </>
      )}
    </>
  )
}
function Ferment({ m, demo, still }) {
  return (
    <>
      <Rod material={m.steel} radius={0.098} length={0.26} position-y={3.042} />
      <Joint m={m} position-y={3.144} size={0.102} />
      <Pipe
        r={0.043}
        material={m.brass}
        points={[
          [0, 3.21, 0],
          [0, 3.491, 0],
          [-1.735, 3.491, 0],
          [-1.735, 2.68, 0],
        ]}
      />
      <Window m={m} r={0.174} h={0.481} position={[-1.735, 2.541, 0]} />
      <Wort r={0.163} h={0.274} position={[-1.735, 2.547, 0]} opacity={0.5} color="#80abb5" still={still} />
      <Matter kind="gas" count={34} base={2.6} r={0.154} h={0.22} position-x={-1.735} {...{ demo, still }} />
      {[2.535, 3].map((y) => (
        <Rod key={y} radius={0.18} length={0.055} position={[-1.735, y, 0]} material={m.steel} />
      ))}
      <Wort
        r={1.005}
        h={1.006}
        position-y={1.091}
        color={demo.color || (demo.ale ? '#a45823' : '#ce9127')}
        opacity={demo.color ? 0.65 + demo.haze * 0.32 : 0.34}
        haze={demo.haze || 0.45}
        flow={demo.speed}
        still={still}
      />
      {!demo.color && (
        <Matter kind="conversion" count={390} seed={1304} base={1.106} h={0.96} {...{ demo, still }} />
      )}
      <Matter kind="gas" count={332} base={1.105} h={1.18} {...{ demo, still }} />
      <Matter kind="alcohol" count={142} seed={94} base={1.108} h={1} {...{ demo, still }} />
      <Matter kind="ester" count={172} seed={824} base={1.09} h={1.2} {...{ demo, still }} />
      <Matter kind="lees" count={305} h={0.028} base={1.103} {...{ demo, still }} />
      <mesh position-y={2.122} renderOrder={5}>
        <cylinderGeometry args={[1, 1, demo.gas * 0.0017, 92]} />
        <meshStandardMaterial color="#fff0cc" roughness={0.84} transparent opacity={0.87} />
      </mesh>
    </>
  )
}

function FillStream({ demo, still }) {
  const level = useRef(),
    stream = useRef(),
    splash = useRef(),
    cap = useRef(),
    time = useRef(0)
  useFrame((_, dt) => {
    const t = still ? 3 : (time.current = Math.min(3, time.current + Math.min(dt, 0.045)))
    const fill = MathUtils.smootherstep(t, 0.01, 2.33)
    const height = 0.113 + 1.185 * fill
    level.current.scale.y = Math.max(0.002, fill)
    // 酒柱下端始终贴近液面。截流后上端先离开喷嘴，落入瓶口再消失。
    const tail = MathUtils.smoothstep(t, 2.04, 2.38)
    const head = (2.39 - height) * (1 - tail)
    stream.current.visible = head > 0.015
    stream.current.position.y = height - 0.014
    stream.current.scale.y = head + 0.016
    stream.current.scale.x = stream.current.scale.z = (0.36 + 0.64 * Math.sin(pi * fill)) * (1 - tail * 0.54)
    splash.current.position.y = height - 0.028
    splash.current.scale.setScalar(1 - tail)
    cap.current.visible = t > 2.4
    cap.current.position.y = 2.2 + 0.115 * (1 - MathUtils.smoothstep(t, 2.4, 2.8))
  })
  return (
    <>
      <group ref={level} position-y={0.113}>
        <Wort color={demo.color} opacity={0.9} r={0.353} h={1.185} haze={demo.haze} still={still} />
      </group>
      <group ref={stream}>
        <Wort color={demo.color} opacity={0.93} r={0.043} h={1} flow={2.51} still={still} />
      </group>
      <group ref={splash}>
        <Matter kind="bubbles" r={0.147} h={0.14} count={54} {...{ still, demo }} />
      </group>
      <group ref={cap}>
        <mesh>
          <cylinderGeometry args={[0.15, 0.167, 0.072, 32]} />
          <meshStandardMaterial color="#dfa54d" metalness={0.36} roughness={0.35} />
        </mesh>
      </group>
    </>
  )
}
// 灌装时将同一款的包装样品与品鉴杯并列展示。
function Filling({ m, state, demo, still }) {
  const sediment = state.finish === 2
  return (
    <>
      <group position={[-1.195, 0, -0.19]} scale={0.69}>
        <VesselBody m={m} ferment />
        <Ferment
          m={m}
          still={still}
          demo={{ ...demo, speed: 0.3, gas: 14, ethanol: 26, ester: 15, ale: sediment }}
        />
      </group>
      <Pipe
        r={0.064}
        material={m.copper}
        points={[
          [-0.66, 1.506, -0.31],
          [0.146, 1.506, -0.31],
          [0.146, 2.952, -0.31],
          [0.462, 2.952, -0.31],
          [0.462, 2.952, 0.28],
          [0.462, 2.432, 0.28],
        ]}
      />
      <Joint m={m} position={[0.462, 2.64, 0.28]} size={0.08} />
      <Joint m={m} position={[0.146, 2.092, -0.31]} size={0.07} />
      <Valve m={m} scale={0.762} position={[0.146, 2.27, -0.29]} />
      <group position={[0.462, 0.045, 0.28]}>
        <Contact radius={0.443} />
        <Turned
          material={m.glass}
          renderOrder={9}
          points={[
            [0, 0.011],
            [0.319, 0.011],
            [0.365, 0.047],
            [0.389, 0.121],
            [0.389, 1.219],
            [0.371, 1.353],
            [0.234, 1.62],
            [0.159, 1.707],
            [0.136, 2.086],
            [0.151, 2.12],
            [0.144, 2.188],
            [0.106, 2.188],
            [0.106, 2.117],
            [0.128, 1.709],
            [0.348, 1.304],
            [0.352, 0.16],
            [0, 0.105],
          ]}
        />
        <Ring radius={0.139} position-y={2.166} tube={0.021} material={m.brass} />
        <Ring radius={0.34} position-y={0.071} tube={0.033} material={m.glass} />
        <FillStream key={state.finish} demo={demo} still={still} />
        {sediment && <Matter kind="lees" count={120} r={0.342} h={0.068} base={0.137} {...{ still, demo }} />}
      </group>
      <group position={[1.614, 0, 0.444]}>
        <Contact radius={0.432} />
        <Turned
          material={m.glass}
          points={[
            [0, 0],
            [0.344, 0],
            [0.403, 0.041],
            [0.407, 0.182],
            [0.455, 1.669],
            [0.43, 1.669],
            [0.383, 0.196],
            [0, 0.14],
          ]}
          renderOrder={7}
        />
        <Ring radius={0.449} position-y={1.665} tube={0.011} material={m.steel} />
        <Ring radius={0.395} position-y={0.062} tube={0.031} material={m.glass} />
        <Wort
          color={demo.color}
          haze={demo.haze}
          opacity={0.46 + 0.55 * demo.haze}
          r={0.4}
          h={1.207}
          position-y={0.14}
          still={still}
        />
        <Matter kind="bubbles" count={74} r={0.378} h={1.198} base={0.134} {...{ still, demo }} />
        <mesh position-y={1.407} renderOrder={6}>
          <cylinderGeometry args={[0.43, 0.425, 0.166, 95]} />
          <meshStandardMaterial color={sediment ? '#efd0a6' : '#ffefd6'} roughness={0.92} />
        </mesh>
        {sediment && <Matter kind="lees" count={152} r={0.358} h={0.068} base={0.149} {...{ still, demo }} />}
      </group>
    </>
  )
}
function Station({ state, step, still, angle }) {
  const m = useHardware()
  const demo = useMemo(() => currentDemo(step, state), [state, step])
  const group = useRef()
  const temp = [state.roast, state.mash, state.addition === 2 ? 18 : 100, state.temp, 5][step]
  useFrame((_, dt) => {
    group.current.rotation.y = MathUtils.damp(
      group.current.rotation.y,
      angle.current,
      9,
      still ? 1 : Math.min(0.06, dt)
    )
  })
  const parameters = { m, demo, state, still }
  // 今后可在此处替换为本地 .glb 设备外壳，保留独立的液体与粒子层。
  return (
    <group ref={group} position-y={-1.76} rotation-y={angle.current}>
      <Bench width={step === 4 ? 5.08 : 4.86} depth={2.75} />
      {step === 0 ? (
        <Kiln {...parameters} />
      ) : step === 4 ? (
        <Filling {...parameters} />
      ) : (
        <>
          <VesselBody m={m} ferment={step === 3} dry={step === 2 && state.addition === 2} />
          <Rod
            material={m.steel}
            radius={0.084}
            length={0.395}
            rotation-x={pi / 2}
            position={[0.483, 2.68, 0.794]}
          />
          <Gauge
            m={m}
            position={[0.483, 2.68, 1.027]}
            value={temp}
            maximum={step === 3 ? 30 : step === 1 ? 90 : 120}
            scale={0.886}
          />
          {step === 1 ? (
            <Mash {...parameters} />
          ) : step === 2 ? (
            <Boil {...parameters} />
          ) : (
            <Ferment {...parameters} />
          )}
        </>
      )}
    </group>
  )
}
export default function WorkshopScene({ step, state, angle, still, onReady, pose }) {
  return (
    <Studio width={5.66} height={5.3} incline={3.68} onReady={onReady} idle={still}>
      <Station {...{ step, state, angle, still, pose }} />
    </Studio>
  )
}
