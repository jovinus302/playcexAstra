import * as T from 'three'
import { random } from './memory.js'

export const screenVertex = `varying vec2 st;
 void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`

const sea = /* glsl */ `
varying vec2 st;
uniform float clock, aspect, bearing, pitch;
float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p) {
  vec2 f=fract(p), i=floor(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
             mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
float field(vec2 p) {
  mat2 turn=mat2(1.7,1.3,-1.3,1.7);
  float v=.53*noise(p);p=turn*p;
  v+=.27*noise(p);p=turn*p;
  v+=.14*noise(p);p=turn*p;
  return v+.06*noise(p);
}
void main(){
  vec2 uv=st;
  float t=clock*.08;
  float h=uv.y-pitch*.24;
  float x=(uv.x-.645)*aspect+sin(bearing)*.3;
  float dist=length(vec2(x*.9,1.085-h));
  float water=exp(-dist*2.85);
  float tilt=x/(1.46-h);
  float rayX=tilt*.76+.15;
  float ray=field(vec2(rayX*12.+.25*t,t*.4))*.68+.32*noise(vec2(rayX*71.-t,.4*t));
  float rays=pow(ray,3.)*2.7+.25*pow(noise(vec2(136.*rayX+t,t)),4.);
  float cloud=field(vec2(x*3.+bearing*.4+t*.09,h*3.-t*.08));
  vec3 c=vec3(.009,.027,.078);
  c+=vec3(.005,.105,.155)*(.2+.8*cloud)*smoothstep(-.05,.9,h);
  c+=vec3(.015,.32,.39)*water*(.65+cloud);
  c+=vec3(.07,.39,.48)*rays*exp(-dist*2.1);
  c+=vec3(.025,.10,.17)*smoothstep(.0,.8,h)*(.25+cloud)*ray;
  if(h>.67){
    vec2 p=vec2(x*6.,2.)/max(.04,h-.58);
    vec2 offset=vec2(t*.83,t*1.1);
    float r=field(p+offset+field(p*.84-offset)*2.1);
    float glint=pow(max(0.,1.-abs(r-.55)*4.5),4.);
    float line=smoothstep(.68,1.07,h);
    c+=vec3(.19,.53,.58)*(glint*.66+r*r)*line*exp(-abs(x)*2.);
    c+=vec3(.12,.3,.35)*pow(r,3.)*line;
  }
  c+=vec3(.21,.49,.57)*exp(-dist*8.);
  c+=vec3(.008,.015,.037)*cloud;
  gl_FragColor=vec4(c,1.);
}`

export function ocean(scene, lightweight) {
  const values = {
    clock: { value: 0 },
    aspect: { value: 1 },
    bearing: { value: 0 },
    pitch: { value: 0 },
  }
  const sky = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: values,
      vertexShader: screenVertex,
      fragmentShader: sea,
      depthTest: false,
      depthWrite: false,
    }),
  )
  sky.frustumCulled = false
  sky.renderOrder = -100
  scene.add(sky)
  const rng = random(51375)
  const pos = [],
    args = []
  for (let i = 0; i < (lightweight ? 1500 : 3900); i++) {
    pos.push((rng() - 0.5) * 26, (rng() - 0.5) * 17, (rng() - 0.5) * 22)
    args.push(rng(), rng(), rng())
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('phase', new T.Float32BufferAttribute(args, 3))
  const mist = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms: values,
      depthWrite: false,
      blending: T.AdditiveBlending,
      transparent: true,
      vertexShader: `attribute vec3 phase;uniform float clock;varying vec3 light;varying float alpha;
      void main(){
        vec3 p=position;
        p.y=mod(p.y+8.5+(.026+.067*phase.x)*clock,17.)-8.5;
        p.x+=.24*sin(clock*.33+8.*phase.z+p.y);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        float d=-mv.z;
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp((2.4+16.*pow(phase.z,5.))*6./max(d,.2),1.5,46.);
        alpha=(.25+phase.y*.5+.24*sin(phase.z*40.+clock*.84))*smoothstep(.5,3.,d)*(1.-smoothstep(9.,18.,d));
        light=mix(vec3(.31,.76,.99),vec3(1.,.68,.39),step(.8,phase.x));
      }`,
      fragmentShader: `varying vec3 light;varying float alpha;void main(){
        float r=length(gl_PointCoord-.5)*2.;
        float a=.19*pow(max(0.,1.-r),2.)+.81*exp(-r*r*14.);
        gl_FragColor=vec4(light,alpha*a);
    }`,
    }),
  )
  mist.renderOrder = 4
  scene.add(mist)
  return (time, aspect, yaw, pitch) => {
    values.clock.value = time
    values.aspect.value = aspect
    values.bearing.value = yaw
    values.pitch.value = pitch
  }
}

// Quarter-resolution light diffusion, then a single display transform and dither.
export function compositor(renderer, compact) {
  const stage = new T.Scene(),
    camera = new T.Camera()
  const main = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  main.samples = compact ? 0 : 4
  const low = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  const blur = low.clone()
  const uniforms = {
    source: { value: main.texture },
    glow: { value: low.texture },
    stepSize: { value: new T.Vector2() },
  }
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2))
  quad.frustumCulled = false
  stage.add(quad)
  const pass = (body) =>
    new T.ShaderMaterial({
      uniforms,
      vertexShader: screenVertex,
      fragmentShader: `
    varying vec2 st;uniform sampler2D source,glow;uniform vec2 stepSize;
    void main(){${body}}`,
    })
  const diffuse = pass(`
    vec3 c=vec3(0.);
    for(int i=-5;i<=5;i++){
      float f=float(i);
      vec3 s=texture2D(source,st+f*stepSize).rgb;
      if(stepSize.x>0.)s*=smoothstep(.38,.92,max(max(s.r,s.b),s.g));
      c+=s*exp(-f*f*.086)*.17;
    }
    gl_FragColor=vec4(c,1.);`)
  const finish = pass(`
    vec3 v=texture2D(source,st).rgb;
    vec3 b=texture2D(glow,st).rgb;
    v+=b*(.53-.33*v);
    v*=1.-.68*pow(length(st-.5),2.);
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
    gl_FragColor=vec4(v+(grain-.5)*.019,1.);`)
  return {
    resize(w, h) {
      main.setSize(w, h)
      low.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2))
      blur.setSize(low.width, low.height)
    },
    render(scene, cam) {
      renderer.setRenderTarget(main)
      renderer.render(scene, cam)
      quad.material = diffuse
      uniforms.source.value = main.texture
      uniforms.stepSize.value.set(1.35 / low.width, 0)
      renderer.setRenderTarget(blur)
      renderer.render(stage, camera)
      uniforms.source.value = blur.texture
      uniforms.stepSize.value.set(0, 1.35 / low.height)
      renderer.setRenderTarget(low)
      renderer.render(stage, camera)
      quad.material = finish
      uniforms.source.value = main.texture
      renderer.setRenderTarget(null)
      renderer.render(stage, camera)
    },
  }
}
