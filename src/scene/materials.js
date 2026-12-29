import { CanvasTexture, MeshPhysicalMaterial, RepeatWrapping, Vector3 } from 'three'
import { randomSequence } from './glassware'

// 保留 sRGB 色样，finish 在输出前统一转入线性空间。
export function colorSample(hex) {
  const n = parseInt(hex.slice(1), 16)
  return new Vector3(n >> 16, (n >> 8) & 255, n & 255).divideScalar(255)
}

export function makeFoam() {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const ctx = c.getContext('2d'),
    rand = randomSequence(51)
  ctx.fillStyle = '#faf7f3'
  ctx.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 41500; i++) {
    const x = rand() * 512,
      y = rand() * 512
    const r = 0.3 + rand() ** 5 * (i < 39500 ? 1.85 : 4)
    ctx.fillStyle = 'rgba(74,40,14,' + (0.04 + rand() * 0.28) + ')'
    ctx.beginPath()
    ctx.arc(x, y, r, 0, 2 * Math.PI)
    ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,.85)'
    ctx.beginPath()
    ctx.arc(x - r * 0.3, y + r * 0.45, r * 0.47, 0, 2 * Math.PI)
    ctx.fill()
  }
  const map = new CanvasTexture(c)
  map.wrapT = map.wrapS = RepeatWrapping
  return map
}

const common = `
  varying vec3 vLocal;
  varying vec2 vCoords;
  uniform vec3 uBeer, uCream;
  uniform float uHaze, uBase, uHead, uTime, uDark, uGap;
  uniform float uNitro, uDome, uBurst, uLace, uCrown, uFall;
  float band(float x, float center, float width) {
    float d = (x - center) / width;
    return exp(-d*d);
  }
  float grain(vec2 p) {
    vec3 a = fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
    a += dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  float softNoise(vec2 p) {
    vec2 grid = floor(p);
    vec2 f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(grain(grid),grain(grid+vec2(1.,0.)),f.x),
               mix(grain(grid+vec2(0.,1.)),grain(grid+vec2(1.,1.)),f.x),f.y);
  }
`
// 在标准物理材质的照明阶段之后加入摄影棚条形柔光、杯壁折射与酒液吸收。
// 反射完全由视空间法线生成，不加载环境贴图、模型或外部纹理。
function finish(name, uniforms, code, options = {}, deform = '') {
  const material = new MeshPhysicalMaterial({
    roughness: 0.24,
    clearcoat: 0.24,
    toneMapped: false,
    ...options,
  })
  material.customProgramCacheKey = () => name
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader =
      common +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vLocal = position;
      vCoords = uv;
      ${deform}
    `
      )
    shader.fragmentShader =
      common +
      'uniform sampler2D uFoam;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float x = normal.x;
      float y = vLocal.y;
      float z = max(.0, dot(normal, normalize(vViewPosition)));
      float h = clamp((y-uBase)/(3.86-uBase),0.,1.);
      vec3 rgb = vec3(0.);
      ${code}
      outgoingLight = pow(max(rgb,vec3(0.)), vec3(2.2)) + min(outgoingLight,vec3(2.)) * .017;
      #include <opaque_fragment>
    `
      )
  }
  return material
}

const waves = `
  float edge = smoothstep(3.86-uGap-uHead-.44,3.86-uGap-uHead-.1,position.y);
  float wave = sin(position.x*5.3+uTime*1.7)*.009 + cos(position.z*7.+uTime)*.009
    + sin(11.*position.z+position.x*9.+uTime*.87)*.005;
  transformed.y += edge*wave*(.38+uBurst*1.2+.48*uDome);
`

const billows =
  waves +
  `
  // 多个交错起伏的泡团叠在球冠上，侧缘归零以贴合杯口。
  float cap = smoothstep(.279,.68,uv.y);
  vec2 p = position.xz;
  float folds = sin(11.*p.x+1.17*uTime)*cos(9.*p.y+.67*uTime)
    + .5*sin(13.*(p.x+p.y)+uTime) + .29*cos(18.*p.x-17.*p.y+.9*uTime);
  transformed.y += cap*uDome*uCrown*.148*folds;
`

export function createMaterials(beer, shape, sharedFoam) {
  const foamMap = sharedFoam ?? makeFoam()
  const uniforms = {
    uBeer: { value: colorSample(beer.srmColor) },
    uHaze: { value: beer.turbidity },
    uCream: { value: colorSample(beer.foamProfile.color) },
    uNitro: { value: +(beer.foamProfile.type === 'nitro-cascade') },
    uDome: { value: +(beer.foamProfile.type === 'belgian-dome') },
    uBurst: { value: 0 },
    uLace: { value: 0 },
    uFall: { value: 0 },
    uGap: { value: shape.gap },
    uCrown: { value: shape.dome },
    uDark: { value: Math.min(1, beer.srm / 38) },
    uBase: { value: shape.base },
    uHead: { value: shape.head },
    uTime: { value: 0 },
    uFoam: { value: foamMap },
  }
  const transparent = { transparent: true, depthWrite: false }
  const liquid = `
    float a = abs(x);
    float side = pow(a,2.6);
    float backLight = .74 + .54*band(h,.21,.37) - .27*side;
    float shaft = .18*band(x,-.49,.24) + .13*band(x,.48,.18) - .21*band(x,.13,.31);
    float caustic = .49*band(x,-.888,.034) + .41*band(x,.872,.049)
      + .23*band(x,-.65,.066) + .26*band(x,.68,.056);
    float light = backLight + (shaft+caustic)*(1.-uHaze*.83);
    float depth = smoothstep(.84,1.,a);
    float top = 3.86-uGap-uHead-y;
    float foot = y-uBase;
    vec3 core = uBeer * vec3(.99,.81,.7);
    float fruit = smoothstep(.0,.11,uBeer.b-uBeer.g);
    rgb = core * vec3(.73+.285*light,light,mix(.37+light*light,.36+.48*light,fruit));
    rgb *= mix(1.,.72+.43*band(h,.22,.35),fruit);
    rgb += vec3(.08,.13,.016)*band(h,.17,.25)*pow(1.-uDark,2.)*smoothstep(.16,.5,uBeer.g);
    rgb *= 1. - .34*depth - .45*band(foot,.065,.044) - .31*band(top,.0,.09);
    rgb *= 1. - .36*band(a,.805,.028) - .24*band(a,.928,.017);
    rgb += uBeer * vec3(.53,.58,1.3)*band(foot,.11,.034);
    vec3 haze = uBeer*vec3(1.08,1.09,1.09)+vec3(.04,.032,.049)*uHaze;
    rgb = mix(rgb, haze * (.92 + .17*band(h,.34,.44) - .23*side), uHaze*.86*(1.-uDark)*(1.-fruit*.64));
    rgb += vec3(.045,.023,.009)*band(x,-.75,.07) * uDark;
    // 贴壁微泡的浓度波，从上往下传播，配合单颗真实球体组成回流。
    if (uNitro > .001) {
      vec2 flow = vec2(vLocal.x+vLocal.z*.59, y+uFall);
      float plume = softNoise(flow*vec2(3.8,2.9));
      vec2 eddy = flow + .14*vec2(softNoise(flow*6.7),plume);
      float mist = .48*plume+.29*softNoise(eddy*vec2(6.,14.))+
        .16*softNoise(eddy*vec2(15.,30.))+.07*softNoise(eddy*93.);
      float density = (.09+.28*band(top,.0,.56)+.53*uBurst)*pow(mist,1.25);
      rgb = mix(rgb,uCream*vec3(1.,.86,.73),density*uNitro*(1.-.28*side));
    }
    rgb += (grain(gl_FragCoord.xy)-.5)*.019;
  `
  const mats = {
    stream: finish(
      'draught-stream',
      uniforms,
      `
      float beam=.58+.23*band(x,-.47,.38)+.216*band(x,.71,.192);
      float ripple=sin(y*30.+uTime*28.+x*7.);
      rgb=uBeer*vec3(1.2,1.26,.91)*beam+.047+.293*band(x,-.51,.12)+.168*band(x,.69,.17)+.04*ripple;
    `,
      { color: '#c17222', clearcoat: 0.68, roughness: 0.132 }
    ),
    // 后壁先着色，再绘气泡与半透明前壁，保持正确的透视遮挡。
    back: finish('back', uniforms, liquid, { side: 1, color: '#392309' }, waves),
    liquid: finish(
      'liquid',
      uniforms,
      liquid +
        `
      diffuseColor.a = clamp(.34+.51*uHaze+.38*uDark+.24*side-.08*uBurst,.32,.985);
    `,
      { ...transparent, color: '#593008', ior: 1.35 },
      waves
    ),
    glass: finish(
      'glass',
      uniforms,
      `
      float a = abs(x);
      float fresnel = pow(1.-z,3.);
      float lip = band(y,3.86,.018);
      float rim = smoothstep(.935,.99,a);
      float line = band(x,-.856,.014)*.78 + band(x,-.76,.029)*.26
        + band(x,.916,.014)*.89 + band(x,.758,.009)*.44;
      float box = smoothstep(.19,.225,-x) * (1.-smoothstep(.52,.57,-x));
      float reflection = .26*band(x,-.61,.074) + .22*band(x,.83,.042)
        + .13*box*band(h,.88,.31) + .14*band(x,.62,.035)*band(h,.59,.38);
      float brightness = .006 + fresnel*.59 + line*(.72+.28*sin(h*4.))
        + reflection + .16*rim + .37*lip;
      rgb = mix(vec3(1.,.976,.88),vec3(1.,.998,.995),.4+reflection);
      diffuseColor.a = clamp(brightness,.0,.97);
      // 泡头缩小时，曾被泡沫润湿的内壁留下一圈不连续的挂杯痕迹。
      if(uLace > .01 && y > 3.86-uGap-.025) {
        vec2 patchUV = vec2(7.*vCoords.x,y*1.36);
        float stipple = texture2D(uFoam,patchUV).r;
        float trail = .021*sin(81.*vCoords.x)+.013*cos(157.*vCoords.x)+.017*(stipple-.7);
        float ring = band(y,3.86-.15*(1.-uLace)+trail,.016+.029*(1.-stipple));
        float residue = clamp(1.5*ring*(1.-stipple+.23)*uLace,0.,.75);
        rgb = mix(rgb,uCream,residue);
        diffuseColor.a = max(diffuseColor.a,residue);
      }
      if(y < uBase+.014) {
        float s = normal.y;
        float radius = length(vLocal.xz);
        float angle = atan(vLocal.x,vLocal.z);
        float stripe = .5+.5*cos(22.*s+2.*x+19.*y+radius*23.);
        float bend = .18 + .36*stripe*stripe + .16*band(x,.1,.6);
        float streaks = .36*band(sin(angle+.4),.15,.28)+.25*band(sin(angle-.22),-.52,.065);
        vec3 reflected = mix(vec3(.33,.314,.29),uBeer,.89*band(y,uBase,.096));
        rgb = reflected*bend + vec3(.87,.86,.83)*(line+fresnel*.77 + .72*band(s,.34,.12)
          + .59*band(s,-.47,.09) + .81*band(y,.077,.009) + .63*band(y,.021,.007)
          + streaks*(.48+stripe) + .53*band(y,uBase-.015,.009));
        diffuseColor.a = clamp(.61+streaks+.29*abs(x)+.14*stripe,.5,.98);
      }
    `,
      { ...transparent, clearcoat: 1, roughness: 0.085, ior: 1.51 }
    ),
    foam: finish(
      'foam',
      uniforms,
      `
      vec2 st = vec2(vCoords.x*4.,y*.78)*(1.+uNitro*.85-.22*uDome);
      float cap = smoothstep(.265,.36,vCoords.y);
      vec3 fleck = texture2D(uFoam,st).rgb;
      fleck = mix(fleck,texture2D(uFoam,vLocal.xz*.71).rgb,cap);
      float t = clamp(vCoords.y*3.55,0.,1.);
      float bottom = 1.-smoothstep(.0,.36,t);
      float shade = .968-.165*pow(abs(x),2.)-.106*x-.094*bottom+.014*cap;
      vec3 fineNormal = normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
      shade += uDome*cap*.16*dot(fineNormal,vec3(-.9,.42,.35));
      rgb = uCream*vec3(1.,.987,.948);
      rgb *= shade*mix(vec3(.26)+fleck*.795, vec3(.71)+fleck*.31, uNitro);
      rgb -= vec3(.024,.095,.17)*bottom*(1.-.5*uDark);
      rgb += .042*band(x,-.45,.36) + .014*cap;
      rgb += (grain(gl_FragCoord.xy)-.5)*.061;
    `,
      { roughness: 0.95, clearcoat: 0 },
      billows
    ),
    spill: finish(
      'overflow',
      uniforms,
      `
      vec2 st = vec2(vCoords.x * 4., vLocal.y * .752);
      vec3 cream = texture2D(uFoam, st).rgb;
      float patches = softNoise(st*37. + .5*cream.r);
      float wet = clamp(vCoords.y * 1.53 - (1.-patches) * .305, 0., 1.);
      if(wet < .016) discard;
      float diffuse = dot(normal,normalize(vec3(-.47,.64,.56)));
      float relief = .80 + .147 * diffuse + .075 * max(0., normal.y);
      rgb = uCream * (relief + .072*patches) * mix(.28+.76*cream,.72+.3*cream,uNitro);
      rgb -= vec3(.03,.09,.15) * (1.-wet);
      rgb += .087*pow(1.-z,2.) + (grain(gl_FragCoord.xy)-.5)*.048;
      diffuseColor.a = wet;
    `,
      { ...transparent, side: 0, roughness: 0.48 }
    ),
    creamDrop: finish(
      'creamDrop',
      uniforms,
      `
      rgb = uCream * (.79 + .23*dot(normal,normalize(vec3(-.47,.64,.56))));
      diffuseColor.a = .95;
    `,
      transparent
    ),
    beerDrop: finish(
      'beerDrop',
      uniforms,
      `
      float light = pow(max(0.,dot(normal,normalize(vec3(-.52,.62,.6)))),9.);
      rgb = mix(uBeer*.86 + vec3(.12,.085,.03), vec3(1.,.97,.88),
        min(1.,light + .72*pow(1.-z,2.) + .38*max(0.,-normal.y)));
      diffuseColor.a = .84;
    `,
      transparent
    ),
    wall: finish(
      'nitrogen',
      uniforms,
      `
      if(vLocal.x < .02) discard;
      rgb = uCream*(.69+.31*normal.y);
      diffuseColor.a = uNitro*(.34+.39*uBurst)*(.58+.58*z)*smoothstep(.0,.31,vLocal.x);
    `,
      transparent,
      `
      vec3 outward = vec3(instanceMatrix[3].x,0.,instanceMatrix[3].z);
      vLocal.x = (mat3(modelViewMatrix)*normalize(outward)).z;
    `
    ),
    gas: finish(
      'gas',
      uniforms,
      `
      float shine = band(normal.y,.46,.36)*band(x,-.22,.6);
      rgb = mix(uBeer*.66,vec3(1.,1.,.93),clamp(shine+.69*(1.-z)+.48*max(0.,-normal.y),.0,1.));
      diffuseColor.a = .7 + .3*shine;
    `,
      transparent
    ),
    dew: finish(
      'dew',
      uniforms,
      `
      float shine = band(normal.y,.47,.25)*band(x,-.32,.38);
      float caustic = band(normal.y,-.58,.27);
      rgb = vec3(.14,.078,.026) + vec3(1.,1.,.98)*(1.35*shine+.86*caustic+.22*(1.-z));
      diffuseColor.a = min(.86,.13+.46*shine+.4*caustic+.22*(1.-z));
    `,
      transparent
    ),
  }
  return {
    ...mats,
    uniforms,
    dispose() {
      if (!sharedFoam) foamMap.dispose()
      Object.values(mats).forEach((m) => m.dispose())
    },
  }
}

export function plinthMaterial(brass) {
  return finish(
    brass ? 'brass' : 'stone',
    {},
    brass
      ? `
    float light = .24+.75*band(x,-.6,.25)+.5*band(x,.58,.19)+.34*band(x,.0,.28);
    rgb = vec3(1.,.695,.33)*light;
    rgb += vec3(.08,.075,.06)*grain(gl_FragCoord.xy);
  `
      : `
    float r = length(vLocal.xz);
    float a = grain(floor(vLocal.xz*200.));
    float b = grain(gl_FragCoord.xy);
    float bevel = band(normal.y,.72,.23);
    float light = .35 + .86*band(x,-.64,.34) + .53*band(x,.65,.25);
    rgb = vec3(.108,.11,.121)*light + vec3(.16,.144,.122)*bevel;
    if(normal.y > .92) {
      float brush = .006*sin(550.*r) + .012*a;
      rgb = vec3(.105,.101,.098) + vec3(.16,.102,.049)*exp(-r*r*.73)
        + .062*band(vLocal.x,-.86,.66)+brush;
      rgb *= .17+.83*smoothstep(.33,.86,r);
      rgb += vec3(.28,.17,.048)*band(r,.64,.115)*band(vLocal.x,0.,.46);
    }
    rgb += (b-.5)*.039;
  `,
    { color: '#282420', roughness: brass ? 0.26 : 0.53, metalness: brass ? 0.78 : 0.36 }
  )
}
