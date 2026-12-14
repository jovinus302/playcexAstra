import * as T from 'three'
import { halo, rgb } from './jelly.js'

// A bundle of fine travelling currents. The CPU only uploads the endpoints.
// The travelling front encodes direction, from selected memory to relative.
export function pulse(color) {
  const group = new T.Group()
  const steps = 150,
    strands = 19,
    vertices = []
  for (let j = 0; j < strands; j++) {
    for (let i = 0; i < steps; i++) vertices.push(i / steps, j, 0, (i + 1) / steps, j, 0)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  const uniforms = {
    start: { value: new T.Vector3() },
    end: { value: new T.Vector3() },
    phase: { value: 0 },
    front: { value: 0 },
    clock: { value: 0 },
    tint: { value: rgb(color) },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    vertexShader: `
      uniform vec3 start,end;
      uniform float clock,front,phase;
      varying float v,alpha,light;
      void main(){
        float j=position.y;
        v=position.x;
        float f=sin(v*3.14159265);
        vec3 p=mix(start,end,v);
        float swirl=clock*1.55-10.*v+j*2.4;
        float width=f*(.025+.012*j)*(.66+.34*sin(v*15.+clock));
        p.y+=f*(.55+.26*sin(v*6.+clock))+width*cos(swirl);
        p.z+=f*1.2+width*sin(swirl);
        p.x+=width*.48*sin(swirl*.7);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        float grain=pow(.5+.5*sin(v*65.+j*.7-clock*4.),8.);
        light=exp(-pow(abs(v-phase)*10.,2.));
        alpha=(.12+.24*grain+.2*light)*(1.-smoothstep(front-.04,front+.01,v));
        alpha*=smoothstep(.0,.2,v)*(1.-smoothstep(.8,1.,v));
      }`,
    fragmentShader: `
      varying float v,alpha,light;
      uniform vec3 tint;
      void main(){gl_FragColor=vec4(mix(vec3(1.,.64,.42),tint,v)+vec3(light*.4),alpha);}`,
  })
  const silk = new T.LineSegments(geo, material)
  silk.frustumCulled = false
  const ball = halo(color, 0.94, 0.94, 0.57)
  ball.add(halo('#fff8df', 0.23, 0.23, 0.92))
  group.add(silk, ball)
  group.step = (a, b, time, age) => {
    const front = T.MathUtils.smoothstep(age, 0, 1.65)
    const s = age < 1.65 ? front : ((age - 1.65) * 0.32) % 1
    uniforms.start.value.copy(a)
    uniforms.end.value.copy(b)
    uniforms.clock.value = time
    uniforms.front.value = front
    uniforms.phase.value = s
    ball.position.lerpVectors(a, b, s)
    ball.position.y += Math.sin(s * Math.PI) * (0.55 + 0.26 * Math.sin(s * 6 + time))
    ball.position.z += Math.sin(s * Math.PI) * 1.2
    ball.scale.setScalar(Math.max(0.001, Math.sin(s * Math.PI)))
  }
  return group
}

// Procedural floating spores. When released, a new memory scatters them from its bell.
export function spores() {
  const n = 560,
    attr = []
  for (let i = 0; i < n; i++) attr.push(i * 2.39996, (i * 0.6180339) % 1, (i * 0.7138423) % 1)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(attr, 3))
  const uniforms = {
    t: { value: 0 },
    birth: { value: 0 },
    tone: { value: new T.Color() },
    amount: { value: 1 },
  }
  const points = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
      vertexShader: `
    uniform float t,birth,amount;
    varying float opacity;
    void main(){
      float h=position.y;
      float r=position.z;
      float a=position.x+t*(.08+r*.06);
      float release=1.-smoothstep(0.,3.8,birth);
      float radius=(.52+r*1.24+sin(h*8.)*.28)*(1.+release*1.7);
      float y=mod(h*4.+t*.095,4.)-2.65;
      vec3 p=vec3(cos(a)*radius,y,sin(a)*radius);
      p.x+=.27*y;
      p*=smoothstep(0.,1.5,birth);
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp((1.+r*r*5.+5.*release)*7./max(1.,-mv.z),1.,16.);
      opacity=smoothstep(-2.65,-1.,y)*(1.-smoothstep(.35,1.35,y));
      opacity*=amount*(.18+pow(.5+.5*sin(t*1.55+position.x),5.)*.75+release*.65);
    }`,
      fragmentShader: `
    uniform vec3 tone;
    varying float opacity;
    void main(){
      float r=length(gl_PointCoord-.5)*2.;
      gl_FragColor=vec4(tone+.14,opacity*(exp(-17.*r*r)+.23*exp(-4.*r*r)));
    }`,
    }),
  )
  points.frustumCulled = false
  points.renderOrder = 5
  points.step = (t, birth, color, amount) => {
    uniforms.t.value = t
    uniforms.birth.value = birth
    uniforms.tone.value.copy(color)
    uniforms.amount.value = amount
  }
  return points
}
