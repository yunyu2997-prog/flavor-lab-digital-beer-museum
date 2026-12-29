import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry, MathUtils, Object3D, Vector3 } from 'three'
import { randomSequence } from './glassware'
import { droplet } from './finishes'

function wallRadius(profile, y) {
  for (let i = 1; i < profile.length; i++) {
    const [r0, y0] = profile[i - 1],
      [r1, y1] = profile[i]
    if (y0 <= y && y1 >= y && y1 > y0) return MathUtils.lerp(r0, r1, (y - y0) / (y1 - y0))
  }
  return profile.at(-1)[0]
}

// 按内温低于示例露点的程度增加成核点。水珠分批长大，其中少量大珠向下滑动。
export function Dew({ profile, density, still, size, seed }) {
  const ref = useRef()
  const data = useMemo(() => {
    const rand = randomSequence(seed)
    const drops = Array.from({ length: size }, () => {
      const a = (rand() - 0.5) * Math.PI
      return {
        x: Math.sin(a),
        z: Math.cos(a),
        a,
        y: rand(),
        threshold: rand() * 0.96,
        r: 0.0037 + rand() ** 4 * 0.018,
        speed: rand(),
        slide: rand() < 0.029,
      }
    })
    return {
      drops,
      dummy: new Object3D(),
      material: droplet(),
      t: 0,
      old: -1,
      min: profile[0][1],
      span: profile.at(-1)[1] - profile[0][1],
    }
  }, [profile, seed, size])
  useEffect(() => () => data.material.dispose(), [data])
  useFrame((state, dt) => {
    data.t += dt
    if (density === data.old && (still || !density || data.t < 0.052)) return
    data.t = 0
    data.old = density
    const { dummy } = data
    let n = 0
    for (const d of data.drops) {
      if (d.threshold > density) continue
      const f = MathUtils.smoothstep(density - d.threshold, 0, 0.14)
      const p =
        !still && d.slide ? (d.y + 10 - ((state.clock.elapsedTime * (0.021 + d.speed * 0.032)) % 1)) % 1 : d.y
      const y = data.min + data.span * p
      const r = wallRadius(profile, y) + 0.0025
      const s = d.r * f * (0.75 + 0.33 * density) * (d.slide ? 1.33 : 1)
      dummy.position.set(r * d.x, y, r * d.z)
      dummy.rotation.y = d.a
      dummy.scale.set(s, s * (d.slide ? 1.83 : 1.14), s * 0.64)
      dummy.updateMatrix()
      ref.current.setMatrixAt(n++, dummy.matrix)
    }
    ref.current.count = n
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, data.material, size]} renderOrder={5} frustumCulled={false}>
      <sphereGeometry args={[1, 7, 5]} />
    </instancedMesh>
  )
}

// 开封时的短雾与光照实验的警示粒子采用同一批固定种子，滑块改变密度而不重建缓冲。
export function Vapour({ model, reaction = false, position, still }) {
  const points = useRef()
  const { geometry, uniforms } = useMemo(() => {
    const n = reaction ? 176 : 84
    const rand = randomSequence(reaction ? 437 : 879)
    const data = new Float32Array(n * 3)
    for (let i = 0; i < data.length; i++) data[i] = rand()
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(data, 3))
    const tint = reaction ? new Vector3(0.76, 0.943, 0.493) : new Vector3(0.96, 0.933, 0.836)
    return {
      geometry,
      uniforms: {
        uTint: { value: tint },
        uTime: { value: 0 },
        uValue: { value: 0 },
        uScale: { value: 1 },
        uUV: { value: +reaction },
      },
    }
  }, [reaction])
  useEffect(() => () => geometry.dispose(), [geometry])
  useFrame(({ clock, camera, gl }) => {
    const active = reaction ? model.risk : model.elapsed < 1.3 && !still ? 1 : 0
    points.current.visible = active > 0.005
    if (!points.current.visible) return
    const u = points.current.material.uniforms
    u.uTime.value = reaction ? (still ? 1.1 : clock.elapsedTime) : model.elapsed
    u.uValue.value = active
    u.uScale.value = camera.zoom * gl.getPixelRatio()
  })
  return (
    <points ref={points} position={position} geometry={geometry} frustumCulled={false} renderOrder={6}>
      <shaderMaterial
        uniforms={uniforms}
        depthWrite={false}
        transparent
        vertexShader={`
        varying float vAlpha;
        varying float vMode;
        uniform float uTime, uValue, uScale, uUV;
        void main() {
          vec3 seed=position;
          float a = 6.283*seed.x;
          float t = fract(uTime*(.21+.26*seed.y)+seed.z);
          vec3 p;
          if(uUV>.5) {
            float r = .36 + .46*seed.y + .15*t;
            p = vec3(cos(a)*r + .072*sin(8.*t+a), 3.16*t + .43*sin(a) + .046*cos(6.*a),
             .28+sin(a)*r);
            vMode = step(.24,seed.y);
            vAlpha = sin(3.14159*t)*pow(uValue,.42)*(.52+.46*seed.x)
                    * step(seed.z,uValue+.15);
            gl_PointSize=max(1.,uScale*mix(.6,.026+.033*seed.z,vMode));
          } else {
            t = clamp((uTime-.042-seed.y*.13)/(.41+seed.y*.53),.0,1.);
            float r = .012+(.055+seed.z*.28)*t;
            p = vec3(cos(a)*r,t*(.29+seed.y*.48),sin(a)*r);
            vMode = step(.66,seed.y);
            vAlpha = sin(pow(t,.52)*3.14159)*(.31+.27*seed.z);
            gl_PointSize = max(1.,uScale*mix(.182+.33*t,.013+.025*seed.z,vMode));
          }
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }
      `}
        fragmentShader={`
        varying float vAlpha;
        varying float vMode;
        uniform vec3 uTint;
        void main(){
          float d=length(gl_PointCoord-.5)*2.;
          float alpha=mix(.27*exp(-d*d*4.22),1.-smoothstep(.47,1.,d),vMode);
          gl_FragColor=vec4(uTint,alpha*vAlpha);
        }
      `}
      />
    </points>
  )
}
