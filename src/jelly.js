import * as T from 'three'
import { anatomy } from './anatomy.js'

export const rgb = (hex) => new T.Color(hex).convertLinearToSRGB()
const vert = /* glsl */ `
  attribute vec3 tissue;
  varying vec3 vInfo, vP, vView;
  uniform float clock,beat,wave;
  void main(){
    float t=clock, k=tissue.z, v=tissue.y;
    vec3 p=position;
    float d=max(-p.y,0.);
    float phase=beat*t-.9*d;
    float pump=.046*sin(phase)+.014*sin(phase*2.);
    p.xz*=1.+pump*(1.-p.y);
    p.y+=.054*cos(phase)*(p.y+.6);
    p.xz+=d*vec2(.14*sin(d*1.45-t*.68)+.07*sin(2.*d+p.z+t*.5),.13*cos(d-t*.48))*wave;
    if(k>2.9){
      p.x+=.075*sin(d*5.-t*1.1+position.z*3.)*d;
      p.z+=.076*cos(d*3.5-t+position.x*4.)*d;
    }
    vec4 mv=modelViewMatrix*vec4(p,1.);
    vP=p;vInfo=tissue;vView=mv.xyz;
    gl_Position=projectionMatrix*mv;
    if(k>=4.)gl_Position.x+=(tissue.x-.5)*.00095*gl_Position.w;
  }
`
const frag = /* glsl */ `
  varying vec3 vInfo,vP,vView;
  uniform float clock,lobes,pollen,opacity,beat;
  uniform vec3 primary,pearl,rose,violet;
  float rand(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float speck(vec2 p,float chance){
    vec2 i=floor(p);
    float h=rand(i);
    float r=length(fract(p)-.26-.48*vec2(fract(h*37.),fract(h*197.)));
    return (1.-smoothstep(.018,.08+.16*fract(h*13.),r))*step(1.-chance,h);
  }
  float stripe(float x,float w){return 1.-smoothstep(0.,w,abs(fract(x+.5)-.5));}
  void main(){
    float u=vInfo.x,v=vInfo.y,k=vInfo.z,t=clock;
    vec3 N=normalize(cross(dFdx(vView),dFdy(vView)));
    float rim=pow(1.-abs(dot(N,normalize(vView))),2.);
    float light=max(0.,dot(N,normalize(vec3(.6,.75,.48))));
    float a=u*6.2831853, cell=u*lobes;
    float flick=.55+.45*sin(t*beat-v*6.);
    vec3 warm=mix(rose,primary,.47+.48*sin(3.*a+v*4.));
    vec3 color; float alpha;
    if(k<.5){
      // Radial canals branch into a fine capillary network near the margin.
      float fold=cell+.025*sin(7.*v+3.*a)+.03*sin(22.*v+5.*a);
      float vein=stripe(fold,.055)+.52*stripe(fold-.5,.038);
      float width=.085+.038*sin(v*36.+a*4.);
      float branch=stripe(fold*4.+.21*sin(v*22.+a*12.),width);
      float thread=stripe(fold*16.+.54*sin(v*24.+a*15.)+.2*cos(v*57.),.12);
      float ribs=sin(fold*6.2831853);
      float margin=smoothstep(.55,1.,v);
      float lace=speck(vec2(240.*u,68.*v),.26*pollen)*margin;
      float stars=speck(vec2(110.*u,35.*v),.13*pollen)*smoothstep(.12,.7,v);
      float ring=stripe(v*.994+.012,.034)+.62*stripe(v-.957,.012);
      float shine=pow(light,12.);
      vec3 base=mix(violet,rose,.46+.36*ribs);
      color=mix(base,primary,.36+.35*light+.18*sin(v*7.));
      color=mix(color,pearl,.28*margin+.21*light+.2*ribs);
      float line=(.68*vein+.29*branch+.18*thread)*smoothstep(.0,.34,v);
      color*=.42+.35*light+.14*ribs+.2*margin;
      color+=pearl*(.46*line+.35*rim+.25*shine+.32*ring);
      color+=vec3(.95,.86,.69)*(stars+lace+pow(rim,4.)*.43+shine*.23);
      alpha=.19+.17*light+.22*margin+.13*ribs+.5*line+.36*rim+.7*ring+.83*(lace+stars)+.26*shine;
      if(!gl_FrontFacing)alpha*=.62;
    }else if(k<1.5){
      float lacy=abs(sin(cell*14.+v*3.+.4*sin(18.*v)));
      float bands=stripe(cell*5.+.15*sin(v*11.),.16);
      color=mix(rose,pearl,.26+light*.45+rim*.32)+pearl*(bands*.36+smoothstep(.83,1.,v)*.27);
      alpha=.106+.15*lacy+.24*bands+.18*rim;
    }else if(k<2.5){
      float core=.35+.65*sin(a*4.+v*3.)*sin(a*4.+v*3.);
      color=mix(primary,pearl,core*.8)+vec3(.22,.13,.06);
      alpha=.095+.17*flick+.11*rim;
    }else if(k<4.){
      float edge=smoothstep(.28,.5,abs(u-.5));
      float fold=.5+.5*sin(v*87.+u*4.+sin(43.*v));
      color=mix(mix(primary,violet,fract(k)*1.9),rose,v*.58);
      color=mix(color,pearl,.46*light+.42*edge+.13*fold)+vec3(.17)*rim;
      alpha=(.15+.41*rim+.32*edge+.14*fold+.15*light)*(1.-.92*v);
    }else{
      float bead=pow(max(0.,cos(v*146.-t*1.3+k*12.)),16.);
      color=mix(mix(rose,pearl,fract(k)),violet,v*.68)+pearl*(bead*.72);
      alpha=(.48+.22*flick+.44*bead)*pow(max(1.-v,0.),.66);
    }
    gl_FragColor=vec4(color,clamp(alpha,0.,1.)*opacity);
  }
`
export function halo(color, width, height, alpha) {
  const geo = new T.PlaneGeometry(width, height)
  const material = new T.ShaderMaterial({
    uniforms: { tint: { value: rgb(color) }, opacity: { value: alpha } },
    vertexShader: `varying vec2 coord;
      void main(){coord=uv;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
      p.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec2 coord; uniform vec3 tint; uniform float opacity;
      void main(){float f=max(0.,1.-length(2.*coord-1.));gl_FragColor=vec4(tint,opacity*f*f*f);}`,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  return new T.Mesh(geo, material)
}
export function jelly({ genes: g }, lod) {
  const group = new T.Group()
  const core = new T.Mesh()
  const [primary, pearl, rose, violet] = g.colors.map(rgb)
  const data = {
    primary,
    pearl,
    rose,
    violet,
    clock: 0,
    opacity: 1,
    beat: g.beat,
    wave: g.wave,
    lobes: g.lobes,
    pollen: g.pollen,
  }
  const uniforms = Object.fromEntries(Object.entries(data).map(([k, value]) => [k, { value }]))
  core.material = new T.ShaderMaterial({
    uniforms,
    vertexShader: vert,
    fragmentShader: frag,
    side: T.DoubleSide,
    depthWrite: false,
    transparent: true,
    forceSinglePass: true,
  })
  // Draw inner structures before the dome so the veil stays visible.
  let detail
  group.setDetail = (level) => {
    if (level === detail) return
    const { positions, tissue, indices } = anatomy(g, level)
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.BufferAttribute(positions, 3))
    geo.setAttribute('tissue', new T.BufferAttribute(tissue, 3))
    const split = indices.findIndex((i) => tissue[i * 3 + 2] >= 1)
    const reordered = new indices.constructor(indices.length)
    reordered.set(indices.subarray(split))
    reordered.set(indices.subarray(0, split), indices.length - split)
    geo.setIndex(new T.BufferAttribute(reordered, 1))
    core.geometry.dispose()
    core.geometry = geo
    detail = level
  }
  group.setDetail(lod)
  const aura = halo(g.colors[2], 5.8, 4.7, 0.29)
  const heart = halo(g.colors[0], 2.4, 1.8, 0.6)
  aura.renderOrder = -3
  heart.renderOrder = 2
  group.add(aura, core, heart)
  group.step = (t, alpha, flash) => {
    uniforms.clock.value = t
    uniforms.opacity.value = alpha
    aura.material.uniforms.opacity.value = (0.33 + flash * 0.48) * alpha
    heart.material.uniforms.opacity.value = (0.31 + 0.11 * Math.cos(g.beat * t) + flash) * alpha
  }
  return group
}
