import * as T from 'three'
// A note ripples out from the building. Recycle the six newest bursts.
export function notes(root, origin = new T.Vector3(17, 3, 49)) {
  const times = new Float32Array(6).fill(-50),
    tones = new Float32Array(6)
  const data = new Float32Array(6 * 132 * 3)
  for (let i = 0; i < data.length / 3; i++)
    data.set([Math.floor(i / 132), (i % 132) / 132, Math.sin(i * 73.87) * 0.5 + 0.5], i * 3)
  const particles = new T.BufferGeometry()
  particles.setAttribute('position', new T.BufferAttribute(data, 3))
  const burst = new T.Points(
    particles,
    new T.ShaderMaterial({
      uniforms: { times: { value: times }, tones: { value: tones }, clock: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `uniform float times[6],tones[6],clock;varying vec3 tint;varying float opacity;
   void main(){
    int index=int(position.x);float k=tones[index],t=clamp((clock-times[index])/1.85,0.,1.);
    float angle=position.y*6.283185+t, z=position.z;
    float r=4.8+12.*t*(.45+z);
    vec3 p=vec3(cos(angle)*r,4.+k*2.6+t*22.*z-11.*t*t,sin(angle)*r);
    vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
    gl_PointSize=(1.-t)*(6.+17.*z);
    opacity=(1.-t)*(1.-t);
    tint=mix(vec3(3.,.85,.09),vec3(.1,1.4,3.),.25*k);
   }`,
      fragmentShader: `varying vec3 tint;varying float opacity;void main(){vec2 p=gl_PointCoord-.5;float a=1.-smoothstep(.04,.5,length(p));gl_FragColor=vec4(tint,opacity*a*a);}`,
    }),
  )
  burst.position.copy(origin)
  root.add(burst)
  burst.frustumCulled = false
  let strikes = 0
  return {
    get strikes() {
      return strikes
    },
    strike(i, t) {
      const j = strikes++ % 6
      times[j] = t
      tones[j] = i
    },
    step(t, enabled) {
      burst.visible = enabled && times.some((v) => t - v < 1.9)
      burst.material.uniforms.clock.value = t
    },
  }
}
