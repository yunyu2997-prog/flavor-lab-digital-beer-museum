import { BufferGeometry, Float32BufferAttribute, ShaderMaterial, Vector4 } from 'three'
import { colorSample } from './materials.js'
import { randomSequence } from './glassware.js'

const shared = `
  attribute vec4 aSeed;
  uniform vec3 uMain,uPale;
  uniform float uTime,uOpen,uMode,uScale,uStill;
  uniform vec4 uAge;
  varying vec4 vRGBA;
  float phase(float i) {
    return i<.5?uAge.x:(i<1.5?uAge.y:uAge.z);
  }
  const float tau=6.2831853;
`

const particleVertex =
  shared +
  `
  varying float vType;
  varying float vTurn;
  void main(){
    float slot=position.x;
    float kind=position.y;
    float number=position.z;
    float a=tau*aSeed.x;
    float y0=(aSeed.y-.5)*2.57;
    float r0=(.32+.45*aSeed.z)*(1.+uOpen*.8);
    float age=phase(slot);
    float delay=aSeed.w*.216;
    float speed=.82+.46*aSeed.z;
    float t=clamp((age-delay)*speed/(kind<.5?1.86:3.72),0.,1.);
    if (uStill > .5) t = age < 1.56 ? .29 : 1.;
    vec3 color=mix(uMain,uPale,aSeed.z);
    vec3 p;
    float alpha=0.,sz=0.;
    float theta=a;
    if(slot>2.5) {
      // 静置时极轻的空气微尘，保留大片暗部。
      theta=a+uTime*.034;
      float drift=fract(aSeed.y+.031*uTime);
      float r=1.11+1.8*aSeed.w;
      p=vec3(cos(theta)*r,(drift-.5)*4.87,sin(theta)*r*.62);
      alpha=sin(drift*3.14159)*(.12+.4*aSeed.w);
      sz=.006+.032*aSeed.z*aSeed.z;
      color=mix(color,vec3(.994,.779,.383),number);
    } else if(kind<.5){
      // 蛇麻腺以切向初速度飞出，接着受重力与空气阻力下落。
      float radial=r0+(.59+1.36*aSeed.w)*(1.-exp(-4.38*t));
      theta+=.91*t*(aSeed.z-.48);
      p=vec3(radial*cos(theta),y0+(aSeed.z*2.29+.73)*t-5.31*t*t,radial*sin(theta));
      p.x+=.061*sin(14.*t+aSeed.y*22.);
      color=mix(vec3(.874,.473,.047),vec3(1.,.872,.285),aSeed.y);
      alpha=smoothstep(.0,.085,t)*(1.-smoothstep(.48,1.,t));
      sz=.018+.064*pow(aSeed.z,2.6);
    } else {
      float gas=step(1.5,kind);
      float angle=floor(aSeed.x*8.)*.785398+slot*1.37;
      float spread=1.-pow(1.-t,2.64);
      float w=(aSeed.z-.5)*.68;
      float travel=spread*(1.73+aSeed.w*.85);
      float h=(aSeed.y-.5)*1.9 + t*(.34+aSeed.w*1.19);
      float vertical=0.;
      theta=angle+(.46*spread+.17)*sin(a*7.81)+1.13*spread+w;
      if(uMode<.5) {
        theta+=.33*sin(4.*t+angle);
        vertical=.54*sin(theta*2.+spread*2.);
      } else if(uMode<1.5){
        theta+=1.46*spread;
        vertical=.56*sin(3.*theta+t*7.);
      } else if(uMode<2.5){
        theta=angle-.52*t+.46*sin(6.*t+w*2.);
        h+=.6*t;
        travel*=.89;
        vertical=.76*cos(a*1.8+t*4.);
        color=mix(uMain,uPale,smoothstep(.47,.93,aSeed.z));
      } else if(uMode<3.5) {
        theta+=.92*t;
        vertical=.57*cos(theta*3.-4.*t);
      } else if(uMode<4.5){
        theta+=1.92*spread+.39*cos(a*2.);
        vertical=.39*sin(5.*theta+4.*t);
      } else if(uMode<5.5){
        theta=a+.29*spread;
        h=y0*.73+t*.92;
        vertical=.254*cos(theta*2.+spread*4.);
      } else if(uMode<6.5){
        theta=a+1.87*t;
        vertical=.65*sin(angle+t*6.);
        travel*=.94;
      } else {
        theta=angle+.47*sin(t*8.+angle);
        h-=.93*t;
        vertical=.54*sin(theta*4.+3.*t);
      }
      float radius=r0+travel;
      p=vec3(cos(theta)*radius,h+vertical*spread,sin(theta)*radius*.83);
      p+=vec3(.109,.059,.106)*sin(t*13.+vec3(a*7.,a*2.,aSeed.z*21.));
      float life=smoothstep(.0,.133,t)*(1.-smoothstep(.42,1.,t));
      alpha=life*mix(.58+.4*number,.062+.033*number,gas);
      sz=mix(.017+.053*number*number,(.36+.69*number)*(.41+1.6*t),gas);
    }
    vType=kind;
    vTurn=a+8.*t;
    vRGBA=vec4(color,alpha);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize=max(1.,sz*uScale);
    if(alpha<.0001) gl_Position=vec4(2.,2.,2.,1.);
  }
`

const particleFragment = `
  varying vec4 vRGBA;
  varying float vType;
  varying float vTurn;
  void main(){
    vec2 r=2.*(gl_PointCoord-.5);
    float d=dot(r,r);
    if (d>1.) discard;
    vec4 c=vRGBA;
    if(vType<.5){
      vec2 axis=vec2(cos(vTurn),sin(vTurn));
      d+=pow(abs(dot(r,axis)),2.)*.67;
      c.rgb*=.86+.19*sqrt(max(0.,1.-d))-.29*r.y;
      c.rgb+=vec3(.31,.27,.142)*exp(-13.*dot(r+.21,r+.21));
      c.a*=1.-smoothstep(.65,1.,d);
    } else if(vType<1.5){
      c.a*=.48*exp(-2.9*d)+.52*(1.-smoothstep(.11,1.,d));
    } else {
      c.a*=exp(-d*3.74)*(1.-smoothstep(.68,1.,d));
    }
    gl_FragColor=c;
  }
`

const streamVertex =
  shared +
  `
  void main(){
    float index=position.x;
    float u=position.y;
    float slot=position.z;
    float age=phase(slot);
    float t=clamp((age-.23*aSeed.w)/3.5,.0,1.);
    if (uStill > .5) t = age < 1.56 ? .34 : 1.;
    float advance=1.-pow(1.-t,2.4);
    float a=tau*aSeed.x+slot*2.09;
    float y0=(aSeed.y-.5)*2.16;
    float theta=a+advance*2.67+u*(1.03+1.81*aSeed.z);
    float r=.62+(1.1+1.34*aSeed.w)*advance+.6*u;
    float y=y0+.93*t+.265*sin(a+u*3.+advance*4.);
    if(uMode>4.5&&uMode<5.5){
      // Nelson Sauvin 的青白色同心波纹，带三条相位不同的波峰。
      theta=tau*u+aSeed.x;
      r=.63+advance*2.24+index*.026;
      y=sin(index)*.69 + .37*t + .109*cos(2.*theta+t*7.+aSeed.x);
    } else if(uMode>1.5&&uMode<2.5){
      theta=a+.59*advance+.42*cos(6.*t+3.67*u);
      y+=1.55*(u-.43);
    } else if(uMode>3.5&&uMode<4.5) {
      theta+=t*2.+u*1.8;
      y+=.284*sin(u*5.4+a);
    } else if(uMode>6.5) {
      y-=1.47*t;
    }
    vec3 p=vec3(r*cos(theta),y,r*sin(theta)*.91);
    float edge=pow(max(0.,sin(3.14159*u)),.78);
    float alpha=smoothstep(.02,.22,t)*(1.-smoothstep(.39,.99,t))*edge;
    vRGBA=vec4(mix(uMain,uPale,aSeed.w),alpha*(.178+.226*aSeed.z));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }
`

function buffers(ribbons) {
  const geo = new BufferGeometry(),
    attrs = [],
    positions = [],
    rand = randomSequence(ribbons ? 3667 : 264)
  if (ribbons) {
    for (let batch = 0; batch < 3; batch++) {
      for (let j = 0; j < 16; j++) {
        const settings = [rand(), rand(), rand(), rand()]
        for (let k = 0; k < 83; k++) {
          positions.push(j, k / 83, batch, j, (k + 1) / 83, batch)
          attrs.push(...settings, ...settings)
        }
      }
    }
  } else {
    for (let batch = 0; batch < 4; batch++) {
      for (let j = 0; j < (batch === 3 ? 172 : 858); j++) {
        positions.push(batch, batch === 3 ? 1 : j < 219 ? 0 : j < 720 ? 1 : 2, rand())
        attrs.push(rand(), rand(), rand(), rand())
      }
    }
  }
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setAttribute('aSeed', new Float32BufferAttribute(attrs, 4))
  return geo
}

export function aromaField(hop) {
  const uniforms = {
    uAge: { value: new Vector4(10, 10, 10, 0) },
    uTime: { value: 0 },
    uOpen: { value: 0 },
    uMode: { value: hop.mode },
    uScale: { value: 1 },
    uStill: { value: 0 },
    uMain: { value: colorSample(hop.tint) },
    uPale: { value: colorSample(hop.light) },
  }
  const material = {
    uniforms,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    toneMapped: false,
  }
  const dust = new ShaderMaterial({ ...material, vertexShader: particleVertex, fragmentShader: particleFragment })
  const trails = new ShaderMaterial({
    ...material,
    vertexShader: streamVertex,
    fragmentShader: `
    varying vec4 vRGBA;
    void main(){gl_FragColor=vRGBA;}
  `,
  })
  const points = buffers(false),
    curves = buffers(true)
  return {
    dust,
    trails,
    points,
    curves,
    uniforms,
    dispose() {
      dust.dispose()
      trails.dispose()
      points.dispose()
      curves.dispose()
    },
  }
}
