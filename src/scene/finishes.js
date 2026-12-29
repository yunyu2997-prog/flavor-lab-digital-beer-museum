import { CanvasTexture, MeshPhysicalMaterial, Vector3 } from 'three'
import { colorSample } from './materials.js'
import { randomSequence } from './glassware.js'

// 展柜内有两条窄暖光、两面大柔光箱和靠近地面的反光板。函数按视空间
// 法线采样，弧面和倒角随观察角度改变反射。无需加载 HDR 或模型贴图。
const base = `
  varying vec3 vModel;
  varying vec2 vTex;
  uniform vec3 uTint;
  uniform float uTime;
  float bell(float x, float a, float w) {
    float d = (x-a)/w;
    return exp(-d*d);
  }
  float boxLight(float x, float a, float width, float blur) {
    return 1. - smoothstep(width,width+blur,abs(x-a));
  }
  float grain(vec2 p) {
    vec3 a = fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
    a += dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  vec3 galleryLight(vec3 n, vec3 p, float soft) {
    float x = n.x + .013*sin(2.1*p.y+1.);
    float y = n.y;
    float ss = soft*.092;
    vec3 shade = vec3(.127,.117,.113);
    shade += vec3(.32,.307,.287) * bell(x,-.48,.54);
    shade += vec3(.6,.603,.61) * boxLight(x,-.55,.08,.094+ss);
    shade += vec3(.19,.23,.26) * bell(x,-.22,.12);
    shade += vec3(.54,.59,.635) * boxLight(x,.674,.054,.09+ss);
    shade += vec3(.22,.188,.143) * bell(x,.344,.167);
    shade += vec3(.81,.579,.285) * bell(abs(x),.95,.027+ss*.53);
    shade += vec3(.83,.78,.664) * bell(x,-.81,.022+ss*.37);
    shade += vec3(.41,.34,.28) * bell(x,.831,.023+ss*.34);
    shade *= .52 + .42*bell(y,.105,.223+ss) + .25*bell(y,-.396,.14);
    shade += vec3(.99,.89,.71) * bell(y,.51,.061+ss*.57);
    shade += vec3(.77,.78,.796) * bell(y,.87,.23) * (.6-.28*x);
    shade += vec3(.67,.61,.533) * bell(y,-.595,.056+ss*.32);
    return min(shade, vec3(1.22));
  }
`

export function surface(key, options, uniforms, code, declarations = '') {
  const mat = new MeshPhysicalMaterial({ roughness: 0.28, metalness: 0.12, toneMapped: false, ...options })
  mat.customProgramCacheKey = () => 'studio-' + key
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader =
      base +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vModel = position;
      vTex = uv;
    `
      )
    shader.fragmentShader =
      base +
      declarations +
      '\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float x = normal.x;
      float y = vModel.y;
      float dz = max(0., normal.z);
      vec3 rgb = vec3(.0);
      ${code}
      outgoingLight = pow(max(vec3(0.),rgb),vec3(2.2)) + min(outgoingLight,vec3(1.8))*.021;
      #include <opaque_fragment>
    `
      )
  }
  return mat
}

export function alloy(color, roughness = 0.32) {
  return surface(
    'alloy',
    {
      metalness: 0.89,
      roughness,
      clearcoat: 0.14,
      color,
    },
    { uTint: { value: colorSample(color) }, uSoft: { value: roughness } },
    `
    float grainLine = grain(vec2(floor(y*1260.),floor(vTex.x*17.)));
    vec3 incident = galleryLight(normal,vModel,uSoft);
    vec3 polish = (incident*.9 + .117)*uTint;
    rgb = polish * (.906 + .127*grainLine + .067*grain(gl_FragCoord.xy));
    rgb += .145*pow(incident,vec3(4.)) * uTint;
    rgb *= 1. - .13*bell(y,.07,.097);
  `,
    'uniform float uSoft;'
  )
}

export function stone() {
  return surface(
    'slate',
    { color: '#312a24', roughness: 0.63 },
    {},
    `
    vec3 lit = galleryLight(normal,vModel,.6);
    float mottling = grain(vModel.xy*815.)*.031 + grain(gl_FragCoord.xy)*.043;
    float wash = .052*bell(vModel.x,0.,2.8);
    rgb = vec3(.024,.024,.026) + .091*lit + mottling;
    rgb += vec3(.98,.72,.397) * wash * max(0.,normal.y);
    rgb += .127 * lit * bell(normal.y,.7,.17);
  `
  )
}

// 原创展品印刷图稿，通过 UV 直接包覆到各个旋转体。图案由细线蛇麻花、
// 大麦穗与太阳纹组成，布纹用固定种子生成，冷凝水另有独立几何层。
function hopMark(c, x, y, scale, color, paper) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.fillStyle = paper
  c.strokeStyle = color
  c.lineWidth = 4
  for (let i = 0; i < 32; i++) {
    c.rotate(Math.PI / 16)
    c.beginPath()
    c.moveTo(0, 88)
    c.lineTo(0, i % 4 === 0 ? 111 : 99)
    c.stroke()
  }
  c.lineWidth = 6
  c.beginPath()
  c.moveTo(0, -37)
  c.quadraticCurveTo(-6, -58, 13, -68)
  c.stroke()
  c.beginPath()
  c.moveTo(0, 69)
  c.bezierCurveTo(-65, 38, -67, -38, 0, -47)
  c.bezierCurveTo(67, -38, 65, 38, 0, 69)
  c.fill()
  c.stroke()
  for (const h of [47, 22, -3]) {
    const w = h === 47 ? 34 : 46
    c.beginPath()
    c.moveTo(-w, h - 23)
    c.quadraticCurveTo(-28, h - 7, -18, h - 21)
    c.lineTo(0, h - 4)
    c.lineTo(18, h - 21)
    c.quadraticCurveTo(28, h - 7, w, h - 23)
    c.stroke()
  }
  c.restore()
}

function barley(c, x, y, sign, ink) {
  c.save()
  c.translate(x, y)
  c.scale(sign, 1)
  c.strokeStyle = c.fillStyle = ink
  c.lineWidth = 3
  c.beginPath()
  c.moveTo(36, 128)
  c.quadraticCurveTo(-4, 58, -3, -122)
  c.stroke()
  for (let i = 0; i < 12; i++) {
    c.save()
    c.translate(-4 + Math.pow(i * 0.383, 2), -98 + i * 16)
    c.scale(i % 2 ? -1 : 1, 1)
    c.rotate(0.56)
    c.beginPath()
    c.moveTo(0, 1)
    c.quadraticCurveTo(13, -17, 3, -37)
    c.quadraticCurveTo(-8, -19, 0, 1)
    c.fill()
    c.beginPath()
    c.moveTo(3, -36)
    c.lineTo(6, -67)
    c.stroke()
    c.restore()
  }
  c.restore()
}

function printLabel(id, ratio) {
  const canvas = document.createElement('canvas')
  const W = (canvas.width = 2048),
    H = (canvas.height = Math.round(W / ratio))
  const c = canvas.getContext('2d'),
    rand = randomSequence(75)
  const can = id === 'can',
    keg = id === 'keg'
  const paper = keg ? '#202022' : can ? '#163735' : '#f0dfb9'
  const ink = keg ? '#d9dbd5' : can ? '#fbecd0' : '#301b11'
  const foil = keg ? '#deb274' : can ? '#e0ad60' : '#945628'
  c.fillStyle = paper
  c.fillRect(0, 0, W, H)
  c.translate(W / 2, H / 2)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  const text = (s, y, size, color, font = 'Georgia', spacing = 4, weight = 600) => {
    c.save()
    c.fillStyle = color
    c.font = weight + ' ' + size + 'px ' + font
    c.letterSpacing = spacing + 'px'
    c.fillText(s, spacing * 0.5, y, 656)
    c.restore()
  }
  const stripe = (y, w, ink) => {
    c.fillStyle = ink
    c.fillRect(-W * 0.5, y - w / 2, W, w)
  }
  for (const side of [1, -1]) {
    stripe(side * (H * 0.5 - 10), 20, foil)
    stripe(side * (H * 0.5 - 32), 3, foil)
    stripe(side * (H * 0.5 - 45), 2, foil)
  }
  if (can) {
    for (const side of [1, -1]) {
      c.save()
      c.scale(side, 1)
      c.strokeStyle = '#ba934d'
      c.lineWidth = 2
      for (let i = 0; i < 27; i++) {
        const t = i / 26
        c.beginPath()
        c.moveTo(0, H * 0.372 + 30 * t)
        c.bezierCurveTo(397, H * (0.26 + t * 0.15), 329 + 197 * t, -H * 0.399, 826, -H * 0.441)
        c.stroke()
      }
      barley(c, -229, -129, 1, foil)
      c.restore()
    }
    text('D I G I T A L    B E E R', -H * 0.385, 35, foil, 'Arial', 3)
    hopMark(c, 0, -H * 0.167, 1.59, foil, paper)
    text('MUSEUM', H * 0.067, 117, ink, 'Georgia', 6)
    text('P A L E   A L E', H * 0.167, 48, foil, 'Arial', 5)
    text('330 mL', H * 0.283, 33, ink, 'Georgia', 4, 400)
  } else if (keg) {
    hopMark(c, 0, -H * 0.164, 2.53, foil, paper)
    c.scale(2.1, 1)
    text('DRAUGHT', H * 0.163, 149, ink, 'Georgia', 5)
    text('2  L    •    D B M', H * 0.335, 86, foil, 'Arial', 5)
  } else {
    barley(c, -231, -64, 1, foil)
    barley(c, 231, -64, -1, foil)
    text('DIGITAL   BEER', -H * 0.367, 38, ink, 'Georgia', 6)
    hopMark(c, 0, -H * 0.154, 1.03, foil, paper)
    text('MUSEUM', H * 0.076, 122, ink, 'Georgia', 5)
    text('A M B E R    A L E', H * 0.214, 44, foil, 'Arial', 3)
    text('330 mL', H * 0.354, 31, ink, 'Georgia', 5, 400)
  }
  for (let i = 0; i < 30000; i++) {
    c.fillStyle = rand() < 0.52 ? '#e8c79028' : '#25120226'
    c.fillRect((rand() - 0.5) * W, (rand() - 0.5) * H, rand() * 3, rand() * 2)
  }
  const texture = new CanvasTexture(canvas)
  texture.anisotropy = 8
  return texture
}

export function label(id, radius, span, height) {
  const map = printLabel(id, (radius * span) / height)
  const mat = surface(
    'label',
    {
      color: '#6c4d29',
      roughness: 0.47,
      metalness: 0.27,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    },
    { artwork: { value: map }, uReflect: { value: id === 'glass' ? 0.07 : 0.285 } },
    `
    vec3 art = texture2D(artwork,vTex).rgb;
    vec3 light = galleryLight(normal,vModel,.54);
    float strength = smoothstep(.2,.47,art.r-art.b);
    rgb = art * (.56+.374*dz-.09*x+.073*light);
    rgb += (.65*light-.094) * (uReflect+.29*strength);
    rgb += .048 * (grain(gl_FragCoord.xy)-.5);
  `,
    'uniform sampler2D artwork; uniform float uReflect;'
  )
  mat.addEventListener('dispose', () => map.dispose())
  return mat
}

export function bottleSurface() {
  const glass = { value: new Vector3(1, 0.39, 0.095) }
  const exposure = { value: 0 }
  const params = { uTint: glass, uExposure: exposure, uTime: { value: 0 } }
  const liquid = surface(
    'amberAle',
    { roughness: 0.36, color: '#91530b' },
    params,
    `
    float absDepth = pow(dz,1.52);
    vec3 beer = mix(vec3(1.,.68,.12),vec3(.78,.31,.019),absDepth*.98);
    beer += vec3(.32,.3,.05)*bell(y,.245,.156);
    beer *= (uTint*.77+.22) * (.32+.76*uTint.g);
    beer *= .76+.26*bell(x,-.32,.35)+.17*bell(x,.52,.23);
    beer *= .7 + .3*bell(y,1.86,1.22);
    beer *= 1.-.49*bell(abs(x),.91,.067);
    beer += .18*uTint*(bell(y,3.63,.027)+bell(y,.29,.035));
    float glow = (1. - .4*absDepth) * (.74 + .21*sin(5.*y+uTime*1.21 + sin(6.*x)));
    beer = mix(beer, vec3(.72,.94,.385) * glow + vec3(.19,.245,.158),
      min(1.,pow(uExposure,.92)) * (.84+.16*bell(y,1.27,.48)));
    rgb = beer + .013*grain(gl_FragCoord.xy);
  `,
    'uniform float uExposure;'
  )
  const shell = surface(
    'bottleGlass',
    {
      color: '#614727',
      transparent: true,
      depthWrite: false,
      ior: 1.51,
      clearcoat: 1,
      roughness: 0.068,
    },
    params,
    `
    float s = x - .042*normal.y;
    float strips = .52*boxLight(s,-.58,.054,.066)+.26*bell(s,-.52,.18)
      + .48*boxLight(s,.704,.029,.052) + .38*bell(s,.535,.067)
      + .83*bell(s,-.839,.026) + .93*bell(s,.924,.022);
    float edge = pow(1.-dz,2.);
    float wall = 1.-smoothstep(.27,.4,abs(normal.y));
    strips *= .47+.53*wall;
    float bevel = bell(normal.y,.57,.07) + .9*bell(normal.y,-.44,.124);
    vec3 specular = galleryLight(normal,vModel,.18);
    float base = .19 + edge*.42;
    float highlight = .095 + .82 * strips + .25*edge + .76*bevel;
    vec3 tone = uTint * .088 + vec3(.019,.016,.008);
    rgb = mix(tone, vec3(.966,.957,.884) * (.68 + .33*specular),
      min(1.,highlight*.95));
    diffuseColor.a = min(1.,base+.45*highlight + .5*bell(y,.113,.073));
  `
  )
  return { glass, exposure, shell, liquid, time: params.uTime }
}

export function droplet() {
  return surface(
    'condensed',
    { transparent: true, depthWrite: false, clearcoat: 1, roughness: 0.07, ior: 1.33 },
    {},
    `
    float a = pow(max(.0,dot(normal,normalize(vec3(-.54,.57,.76)))),17.);
    float b = pow(max(.0,dot(normal,normalize(vec3(.41,-.73,.5)))),5.);
    rgb = vec3(.025,.021,.018) + vec3(.931,.943,.957)*(a*1.71 + b*.763 + .287*(1.-dz));
    diffuseColor.a = clamp(.26+a+.345*b + .16*(1.-dz),0.,1.);
  `
  )
}
