import {
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  MathUtils,
  MeshPhysicalMaterial,
  TubeGeometry,
  Vector3,
} from 'three'
import { randomSequence } from './glassware.js'

const tau = 2 * Math.PI
const clamp = MathUtils.clamp
const smooth = MathUtils.smoothstep
const mid = (y) => 0.039 * Math.sin(1.64 * y + 0.52)
const extent = (y) =>
  0.121 + 0.865 * Math.pow(Math.max(0, 1 - ((y - 0.01) / 1.892) ** 2), 0.71) * (0.949 + 0.089 * y)
const gridX = 18,
  gridY = 23

// 纵向从苞片根部向下采样。每一片的弧度、叶脊、扭转、薄边和尖端各不相同。
// 从上到下外展再内收，避免做成一叠等宽的锥体。
const layers = [
  // 着生高度、长度、片数、半宽
  [1.59, 0.53, 4, 0.31],
  [1.49, 0.79, 5, 0.421],
  [1.28, 0.951, 6, 0.507],
  [1.037, 1.052, 7, 0.537],
  [0.757, 1.129, 7, 0.544],
  [0.42, 1.126, 7, 0.563],
  [0.095, 1.111, 7, 0.554],
  [-0.249, 1.044, 6, 0.534],
  [-0.579, 0.982, 6, 0.467],
  [-0.91, 0.851, 5, 0.406],
  [-1.236, 0.692, 4, 0.295],
  [-1.5, 0.516, 3, 0.196],
]

function leafPoint(leaf, u, v) {
  const { origin, length, base, phase, width, cup, curl, lean, drift } = leaf
  const flank = Math.pow(Math.max(0.0001, Math.sin(Math.PI * v)), 0.594)
  const span = flank * (0.812 + 0.368 * v) * width
  const ripple = Math.sin(v * 19 + u * 3.7 + phase)
  const edge = Math.pow(Math.abs(u), 3.25)
  const offset = u * span * (1 + 0.039 * ripple + 0.044 * Math.sin(phase) * u)
  const vein = Math.exp(-u * u * 77)
  const tooth = 0.007 * Math.sin(65 * v + u * 13 + phase) + 0.005 * Math.sin(32 * v + u * 3 - phase)
  const y =
    origin -
    length * (0.455 * v + 0.545 * v * v) +
    span * (0.084 * u * Math.sin(phase) + 0.156 * u * u) +
    edge * flank * (0.023 * ripple + tooth)
  const a = base + v * lean + 0.036 * flank * Math.sin(v * 5 + phase)
  const cosine = Math.cos(a),
    sine = Math.sin(a)
  const lift = 0.092 + (extent(y) - 0.092) * (1 - Math.pow(1 - v, 2.43))
  const r =
    lift +
    drift * v +
    curl * smooth(v, 0.68, 1) +
    0.082 * v -
    (cup * span * u * u + 0.014 * Math.abs(u)) * flank +
    0.017 * flank * vein +
    0.017 * edge * ripple +
    0.011 * flank * Math.cos(v * 4.9 + u * 9 + phase)
  return [mid(y) + sine * r + cosine * offset, y, cosine * r - sine * offset]
}

function bracts() {
  const rand = randomSequence(14439)
  const leaves = []
  let angle = 0.31
  layers.forEach(([origin, length, count, w], i) => {
    angle += Math.PI / count + 0.043 + 0.17 * rand()
    for (let j = 0; j < count; j++) {
      const base = angle + (tau * j) / count + (rand() - 0.5) * 0.12,
        phase = rand() * tau
      const dx = Math.sin(base),
        dz = Math.cos(base)
      const leaf = {
        base,
        phase,
        origin: origin + (rand() - 0.5) * 0.124,
        length: length * (0.9 + 0.17 * rand()),
        width: w * (0.93 + 0.12 * rand()),
        cup: 0.307 + 0.18 * rand(),
        curl: (rand() - 0.186) * 0.162,
        lean: (rand() - 0.46) * 0.334,
        drift: 0.074 * (rand() - 0.397),
        variation: rand(),
        open: [
          Math.sign(dx) * (0.65 + 0.274 * Math.abs(dx) + 0.18 * rand()),
          0.16 * origin,
          dz * (0.48 + 0.23 * rand()),
        ],
      }
      leaf.center = leafPoint(leaf, 0, 0.706)
      leaves.push(leaf)
    }
  })
  return leaves
}

function tissue(leaves) {
  const geometry = new BufferGeometry()
  const pos = [],
    uv = [],
    index = [],
    detail = [],
    displacement = []
  const centers = leaves.map((l) => l.center)
  leaves.forEach((leaf, k) => {
    const start = pos.length / 3
    for (let j = 0; j <= gridY; j++) {
      const v = j / gridY
      for (let i = 0; i <= gridX; i++) {
        const u = (2 * i) / gridX - 1
        const point = leafPoint(leaf, u, v)
        const [x, y, z] = point
        // 邻片中心的局部遮蔽，展开时在材质中减弱。
        const depth = Math.hypot(x, z)
        let shadow = 0
        for (let id = 0; id < centers.length; id++) {
          if (id === k) continue
          const p = centers[id],
            dy = p[1] - y
          if (Math.abs(dy) > 0.824) continue
          const weight = (p[0] * x + p[2] * z) / (depth + 0.0001) - depth
          if (weight < -0.29) continue
          const d = (p[0] - x) ** 2 + (p[2] - z) ** 2 + (dy - 0.105) ** 2
          if (d > 0.57) continue
          shadow += Math.exp(-d * 7.4) * smooth(weight, -0.29, 0.13)
        }
        pos.push(...point)
        uv.push((u + 1) * 0.5, v)
        detail.push(leaf.variation, leaf.phase, Math.min(1, shadow), depth)
        displacement.push(...leaf.open)
        if (j < gridY && i < gridX) {
          const a = start + (gridX + 1) * j + i,
            b = a + gridX + 1
          index.push(a, b, a + 1, b, b + 1, a + 1)
        }
      }
    }
  })
  geometry.setAttribute('position', new Float32BufferAttribute(pos, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setAttribute('aLeaf', new Float32BufferAttribute(detail, 4))
  geometry.setAttribute('aOpen', new Float32BufferAttribute(displacement, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

// 纹理的红色通道为主脉和侧脉，绿色通道是细小纹理。与可见颜色解耦，
// 避免在贴图上烘焙固定灯光，背光和转动时仍能看到半透明的叶脉。
function veins() {
  const c = document.createElement('canvas')
  const w = (c.width = 640),
    h = (c.height = 960)
  const p = c.getContext('2d'),
    rand = randomSequence(35967)
  p.fillStyle = '#000000'
  p.fillRect(0, 0, w, h)
  p.lineCap = 'round'
  p.globalCompositeOperation = 'lighter'
  function segment(x, y, cx, cy, X, Y, width, opacity) {
    p.strokeStyle = 'rgba(255,0,0,' + opacity + ')'
    p.lineWidth = width
    p.beginPath()
    p.moveTo(x * w, y * h)
    p.quadraticCurveTo(cx * w, cy * h, X * w, Y * h)
    p.stroke()
  }
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 14; i++) {
      const y = 0.015 + i * 0.067 + rand() * 0.018
      const cx = 0.5 + sign * (0.125 + rand() * 0.18),
        cy = y + 0.043 + rand() * 0.039
      const x = 0.5 + sign * 0.504,
        end = y + 0.213 + rand() * 0.067
      segment(0.5, y, cx, cy, x, end, 4.5, 0.11)
      segment(0.5, y, cx, cy, x, end, 1.45, 0.57 + rand() * 0.24)
      for (let n = 0; n < 13; n++) {
        const t = (n + 0.32 + rand() * 0.34) / 14,
          q = 1 - t
        const mx = 0.5 * q * q + 2 * cx * t * q + x * t * t
        const my = y * q * q + 2 * cy * q * t + end * t * t
        const a = sign * (0.04 + rand() * 0.116),
          b = (n % 2 === 0 ? 0.019 : 0.103) * (0.67 + rand() * 0.37)
        segment(mx, my, mx + a * 0.65, my + 0.023, mx + a, my + b, 0.9, 0.18 + rand() * 0.291)
      }
    }
    segment(0.5, 0, 0.5 + sign * 0.167, 0.53, 0.5 + sign * 0.081, 1, 1.64, 0.51)
    segment(0.5, 0, 0.5 + sign * 0.442, 0.39, 0.5 + sign * 0.301, 1, 1.4, 0.37)
  }
  for (let i = 0; i < 20; i++) segment(0.5, i / 20, 0.5, (i + 0.5) / 20, 0.5, (i + 1) / 20, 6 - i * 0.23, 0.928)
  for (let i = 0; i < 49000; i++) {
    p.fillStyle = 'rgba(0,255,0,' + (0.12 + rand() * 0.63) + ')'
    p.fillRect(rand() * w, rand() * h, rand() * 2.4, 0.57 + rand() * 2.3)
  }
  const map = new CanvasTexture(c)
  map.flipY = false
  map.anisotropy = 4
  return map
}

function leavesMaterial(uniforms) {
  const mat = new MeshPhysicalMaterial({
    roughness: 0.83,
    clearcoat: 0.035,
    side: DoubleSide,
    color: '#849348',
    toneMapped: false,
  })
  mat.customProgramCacheKey = () => 'botanical-leaf'
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms)
    const vary = `
      varying vec2 vUV;
      varying vec4 vLeaf;
      varying vec3 vRest;
      uniform float uOpen,uRub,uTime;
    `
    s.vertexShader =
      vary +
      `
      attribute vec4 aLeaf;
      attribute vec3 aOpen;
    ` +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vUV=uv;
      vLeaf=aLeaf;
      vRest=position;
      vec2 d=normalize(position.xz+vec2(.0001));
      float t=uv.y;
      float tremor = sin(22.*uTime + aLeaf.y)*uRub;
      transformed.xz *= 1.-.049*uRub;
      transformed.y += t*t*(.118*tremor+.083*uRub);
      transformed.xz += d*t*t*(.076*tremor+.065*uRub);
      transformed += aOpen * uOpen * (.69+.31*t);
      transformed.y += (.117 + .078*sin(aLeaf.y))*uOpen*t*t;
    `
      )
    s.fragmentShader =
      vary +
      'uniform sampler2D uVeins;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec2 st=vUV;
      float v=st.y, u=2.*st.x-1.;
      st.y+=sin(vLeaf.y)*.075*v*(1.-v);
      vec2 tex=texture2D(uVeins, st).rg;
      float col=vLeaf.x;
      float side=pow(abs(u),3.);
      float warp=sin(8.*v+vLeaf.y+u*3.);
      float light=dot(normal,normalize(vec3(-.71,.62,.568)));
      float backLight=dot(normal,normalize(vec3(.7,.34,-.59)));
      float lambert=clamp(.59+.53*light,0.,1.);
      float ao=1.-.52*vLeaf.z*(1.-uOpen*.87);
      float height=clamp((vRest.y+2.05)/3.65,0.,1.);
      float overlap = .21+.79*smoothstep(.18,.925,v+side*.112+.044*warp);
      overlap=mix(overlap,.68+.32*v,uOpen);
      float margin=smoothstep(.93,.998,abs(u))*.63+.83*smoothstep(.955,1.,v);
      float ridge=exp(-u*u*180.);
      float groove=sin(28.*abs(u)-14.*v+vLeaf.y)*.024;
      float fleck=tex.g-.119;
      float veins=tex.r*(.118+.07*lambert);
      vec3 shadow=vec3(.087,.158,.033);
      vec3 leaf=mix(vec3(.338,.529,.098),vec3(.681,.761,.224),col*.91+.086*warp);
      vec3 lit=mix(shadow,leaf,.175+.825*lambert);
      lit+=vec3(.166,.141,.063)*max(0.,backLight)*(.48+side);
      lit+=vec3(.158,.184,.102)*pow(1.-abs(normal.z),3.);
      lit+=vec3(.071,.063,.029)*ridge;
      lit*=.88+.17*height+groove+.035*warp;
      lit+=vec3(1.,.946,.51)*(veins+.317*fleck);
      lit+=.098*side*vec3(.97,.71,.18);
      lit=mix(lit,vec3(.948,.778,.354),margin*(.27+.17*col));
      float dry=smoothstep(.89,1.,v+.013*warp+tex.g*.054)*smoothstep(.51,.85,col);
      lit=mix(lit,vec3(.661,.424,.121),dry*.72);
      vec3 rgb=mix(vec3(.063,.097,.026),lit,ao*overlap);
      rgb+=vec3(.074,.041,.011)*smoothstep(.76,.96,v)*col;
      outgoingLight=pow(max(rgb,vec3(.0)),vec3(2.16)) + outgoingLight*.064;
      #include <opaque_fragment>
    `
      )
  }
  return mat
}

export function createBotany() {
  const leaves = bracts(),
    rand = randomSequence(62494)
  const geometry = tissue(leaves)
  const uniforms = { uTime: { value: 0 }, uOpen: { value: 0 }, uRub: { value: 0 }, uVeins: { value: veins() } }
  const mat = leavesMaterial(uniforms)
  const spine = new TubeGeometry(
    new CatmullRomCurve3(
      Array.from(
        { length: 15 },
        (_, k) => new Vector3((k % 2 ? 0.049 : -0.049) + mid(k * 0.22 - 1.53), k * 0.22 - 1.53, 0)
      )
    ),
    52,
    0.079,
    10,
    false
  )
  const path = new CatmullRomCurve3(
    [
      [0, 1.48, 0],
      [0.039, 1.71, 0.01],
      [-0.04, 1.89, 0.021],
      [-0.229, 2.083, 0.091],
      [-0.416, 2.137, 0.169],
    ].map((p) => new Vector3(...p))
  )
  const stem = new TubeGeometry(path, 42, 0.056, 32, false)
  const point = new Vector3()
  for (let i = 0; i < stem.attributes.position.count; i++) {
    const t = stem.attributes.uv.getX(i)
    const a = stem.attributes.uv.getY(i) * tau
    const swell =
      1.03 +
      0.61 * Math.exp(-(((t - 0.184) / 0.103) ** 2)) +
      0.086 * Math.sin(a * 7 + 4 * t) +
      0.045 * Math.sin(a * 13 - t * 7)
    const center = path.getPointAt(t)
    point.fromBufferAttribute(stem.attributes.position, i).sub(center).multiplyScalar(swell).add(center)
    stem.attributes.position.setXYZ(i, ...point)
  }
  stem.computeVertexNormals()
  const stalk = new MeshPhysicalMaterial({ color: '#8b9834', roughness: 0.87, toneMapped: false })
  stalk.customProgramCacheKey = () => 'hop-stalk'
  stalk.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec2 vStalk;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvStalk=uv;')
    s.fragmentShader =
      'varying vec2 vStalk;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float fiber=sin(45.*vStalk.y+3.*vStalk.x)+.61*sin(113.*vStalk.y+11.*vStalk.x);
      float ring=exp(-pow(abs((vStalk.x-.181)/.038),2.));
      float grain=fract(sin(dot(floor(vStalk*vec2(731.,136.)),vec2(132.8,151.4)))*43758.42);
      vec3 base=mix(vec3(.19,.25,.054),vec3(.68,.71,.222),.38+.4*dot(normal,normalize(vec3(-.7,.59,.6))));
      base=base+fiber*.046+.083*(grain-.5)-.124*ring;
      base=mix(base,vec3(.68,.478,.201),smoothstep(.88,1.,vStalk.x)*.81);
      outgoingLight=pow(max(base,vec3(.0)),vec3(2.2));
      #include <opaque_fragment>
    `
      )
  }
  const grains = []
  for (const [i, leaf] of leaves.entries()) {
    for (let n = 0; n < (i < 4 ? 3 : 23); n++) {
      const center = leafPoint(leaf, (rand() - 0.5) * 1.33, 0.11 + rand() * 0.23)
      const position = new Vector3(...center).addScalar(0.013 * (rand() - 0.5))
      const open = new Vector3(...leaf.open).multiplyScalar(0.31 + rand() * 0.36)
      position.y += 0.007 * (i % 3)
      const color = new Color().setHSL(0.104 + rand() * 0.035, 0.76 + rand() * 0.2, 0.356 + rand() * 0.248)
      grains.push({ position, open, color, r: 0.01 + rand() ** 1.23 * 0.026 })
    }
  }
  return {
    leaves,
    geometry,
    mat,
    uniforms,
    spine,
    stem,
    stalk,
    grains,
    dispose() {
      geometry.dispose()
      mat.dispose()
      spine.dispose()
      stem.dispose()
      stalk.dispose()
      uniforms.uVeins.value.dispose()
    },
  }
}
