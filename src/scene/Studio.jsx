import { useEffect, useLayoutEffect, useMemo } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Shape, Vector2 } from 'three'
import { alloy, stone } from './finishes'

function Lens({ width, height, incline }) {
  const { camera, size, invalidate } = useThree()
  useLayoutEffect(() => {
    camera.position.set(0, incline, 17)
    camera.lookAt(0, 0, 0)
    camera.zoom = Math.min(size.width / width, size.height / height)
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, size, width, height, incline, invalidate])
  return null
}

export function Studio({ width, height, incline = 2.2, onReady, children, idle = false }) {
  return (
    <Canvas
      orthographic
      dpr={[1, 1.75]}
      frameloop={idle ? 'demand' : 'always'}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, incline, 17], near: 0.1, far: 45 }}
      onCreated={onReady}
    >
      <Lens width={width} height={height} incline={incline} />
      <ambientLight intensity={0.53} color="#e1dfd7" />
      <directionalLight position={[-4.5, 6.2, 4]} intensity={1.9} color="#fff2dd" />
      <directionalLight position={[3.8, 2, -4]} intensity={1.45} color="#ffdd99" />
      {children}
    </Canvas>
  )
}

export function Turned({ points, material, start = 0, span = 2 * Math.PI, slices = 128, ...props }) {
  const outline = useMemo(() => points.map((p) => new Vector2(...p)), [points])
  return (
    <mesh {...props} material={material}>
      <latheGeometry args={[outline, slices, start, span]} />
    </mesh>
  )
}

export function Ring({ radius, tube, material, ...props }) {
  return (
    <mesh rotation-x={Math.PI / 2} material={material} {...props}>
      <torusGeometry args={[radius, tube, 10, 104]} />
    </mesh>
  )
}

export function Rod({ radius, length, material, sides = 48, children, ...props }) {
  return (
    <mesh material={material} {...props}>
      <cylinderGeometry args={[radius, radius, length, sides]} />
      {children}
    </mesh>
  )
}

function rounded(width, depth, rad) {
  const s = new Shape(),
    w = width / 2,
    d = depth / 2
  s.moveTo(-w + rad, -d)
  s.lineTo(w - rad, -d)
  s.absarc(w - rad, -d + rad, rad, -Math.PI / 2, 0, false)
  s.lineTo(w, d - rad)
  s.absarc(w - rad, d - rad, rad, 0, Math.PI / 2, false)
  s.lineTo(-w + rad, d)
  s.absarc(-w + rad, d - rad, rad, Math.PI / 2, Math.PI, false)
  s.lineTo(-w, -d + rad)
  s.absarc(-w + rad, -d + rad, rad, Math.PI, Math.PI * 1.5, false)
  return s
}

export function Bench({ width = 6.06, depth = 2.48, surface }) {
  const { top, inlay, stoneMat, brass } = useMemo(
    () => ({
      top: rounded(width - 0.06, depth - 0.06, 0.42),
      inlay: rounded(width - 0.018, depth - 0.018, 0.449),
      stoneMat: stone(),
      brass: alloy('#d79043', 0.42),
    }),
    [width, depth]
  )
  useEffect(
    () => () => {
      stoneMat.dispose()
      brass.dispose()
    },
    [stoneMat, brass]
  )
  return (
    <group rotation-x={-Math.PI / 2}>
      <mesh material={surface || stoneMat} position-z={-0.232}>
        <extrudeGeometry
          args={[top, { depth: 0.202, bevelSegments: 4, bevelSize: 0.03, bevelThickness: 0.03 }]}
        />
      </mesh>
      {[-0.049, -0.215].map((z) => (
        <mesh key={z} material={brass} position-z={z}>
          <extrudeGeometry
            args={[inlay, { depth: 0.01, bevelSegments: 2, bevelSize: 0.011, bevelThickness: 0.006 }]}
          />
        </mesh>
      ))}
    </group>
  )
}

export function Contact({ radius, ...props }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.006} {...props}>
      <planeGeometry args={[radius * 2.85, radius * 2.83]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        vertexShader={`
      varying vec2 vTex;
      void main() {
        vTex=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `}
        fragmentShader={`
      varying vec2 vTex;
      void main(){
        float r = length(vTex-.5);
        gl_FragColor=vec4(.012,.009,.006,.84*(1.-smoothstep(.214,.5,r)));
      }
    `}
      />
    </mesh>
  )
}

export function Label({ material, y, radius, height, span = 2 * Math.PI }) {
  const line = useMemo(
    () => [
      [radius, y - height / 2],
      [radius, y + height / 2],
    ],
    [radius, y, height]
  )
  return <Turned material={material} start={-span / 2} span={span} points={line} />
}
