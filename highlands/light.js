import distancePlate from './materials/ridge.png?inline'
import { lightField } from './daylight.js'
import * as T from 'three'
import { vec, rgb, mix, smooth } from './land.js'
const noise = `
float hash(vec2 p){vec3 s=fract(p.xyx*vec3(.103,.107,.111));s+=dot(s,s.yzx+31.1);return fract((s.x+s.z)*s.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float cloud(vec2 q){
 mat2 m=mat2(1.54,1.32,-1.32,1.54);
 float a=.52*n(q);q=m*q;a+=.253*n(q);q=m*q;a+=.129*n(q);q=m*q;a+=.066*n(q);q=m*q;return a+.033*n(q);
}`
const sky = `
varying vec3 ray;
uniform sampler2D daylight, mountains;
uniform vec3 sun;
uniform float time,dusk,night,ice;
${noise}
void main(){
 vec3 d=normalize(ray);
 float h=max(d.y,0.),p=max(0.,dot(d,sun));
 vec3 top=mix(vec3(.009,.17,.54),vec3(.108,.102,.29),dusk);
 vec3 horizon=mix(vec3(.71,1.05,1.37),vec3(1.97,.62,.18),dusk);
 top=mix(top,vec3(.005,.008,.056),night);
 horizon=mix(horizon,vec3(.15,.096,.245),night);
 vec3 color=mix(horizon,top,smoothstep(-.04,.4,h));
 color+=vec3(1.,.55,.19)*pow(p,8.)*.28*(1.-night);
 vec2 q=d.xz/(h+.062)*1.55+vec2(time*.006,0.);
 float f=cloud(q*.74+cloud(q*1.67)*.32);
 float shade=cloud(q*.74+cloud(q*1.67)*.32+.09);
 float clouds=smoothstep(.508,.678,f)*smoothstep(.01,.15,h);
 vec3 bright=mix(vec3(2.22,2.15,1.9),vec3(2.3,.81,.44),dusk);
 vec3 gray=mix(vec3(.47,.69,.99),vec3(.34,.17,.4),dusk);
 vec3 mass=mix(gray,bright,clamp(.55+(f-shade)*4.25+pow(p,13.)*.78,0.,1.));
 color=mix(color,mass*(1.-night*.908),clouds);
 vec2 spherical=vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31831+.5);
 vec3 hdr=texture2D(daylight,spherical).rgb;
 color=mix(color,hdr*vec3(.81,.91,1.)*mix(vec3(1.),vec3(1.,.52,.33),dusk),.69*smoothstep(.005,.21,h)*(1.-night));
 color+=smoothstep(.995,1.,hash(floor(d.xz/(.09+h)*400.)))*night*smoothstep(.05,.4,h)*1.18;
 color+=vec3(1.,.63,.25)*(pow(p,24.)*.23+pow(p,218.)*1.15+pow(p,1300.)*2.8+smoothstep(.99957,.99965,p)*6.)*(1.-night);
 if(ice>0.&&h>.045){
  float a=d.x*.9-.53*d.z, k=a*5.+.14*time;
  float ridge=.25+.081*sin(k)+.036*cos(2.6*k)+.019*sin(k*4.6);
  float t=h-ridge, band=smoothstep(-.044,.008,t)*exp(-max(t,0.)*8.);
  color+=vec3(.05,1.,.66)*band*(.42+.58*n(vec2(a*163.+.7*time,t*4.)))*(.36+night*.76);
  color+=vec3(.28,.15,.92)*.65*exp(-abs(t-.104)*12.)*night;
 }
 float moon=dot(d,normalize(vec3(.24,.42,-1.)));
 color+=night*vec3(.75,.74,1.)*(smoothstep(.9992,.99935,moon)*2.8+.28*pow(max(0.,moon),150.));
 // Cylindrical far field, with translational parallax. Sky, key and fog stay dynamic.
 vec3 farRay=normalize(d+cameraPosition/970.);
 vec2 panorama=vec2(.54+atan(farRay.x,-farRay.z)*.47746483,.078+farRay.y*1.78);
 vec3 ridge=texture2D(mountains,panorama).rgb;
 float matte=(1.-smoothstep(.665,.96,min(ridge.r,min(ridge.g,ridge.b))))*(1.-smoothstep(.73,.8,panorama.y));
 vec3 haze=mix(vec3(.53,.74,.82),vec3(.99,.61,.38),dusk);
 ridge*=vec3(1.1,1.06,1.)*mix(vec3(1.),vec3(1.,.64,.42),dusk);
 ridge=mix(ridge,haze,.063+.13*(1.-smoothstep(.06,.48,panorama.y)));
 ridge=mix(ridge,ridge*vec3(.074,.109,.271)+vec3(.004,.01,.042),night);
 ridge+=vec3(1.,.52,.18)*(.49*pow(p,46.)+1.7*pow(p,380.))*(1.-night);
 color=mix(color,ridge,matte);
 gl_FragColor=vec4(color,1.);
}`
const water = `
varying vec3 world;uniform sampler2D mirror;uniform vec2 size;uniform vec3 sun;
uniform float time,night,dusk;
${noise}
void main(){
 vec3 d=normalize(cameraPosition-world);
 vec2 p=world.xz*.75;
 float w=time*.44;
 float a=n(p*vec2(1.,5.)+w)+.5*n(p*vec2(.8,12.)-w)+.4*n(p*.61-w);
 vec3 normal=normalize(vec3((n(p+w)-.5)*.15,1.,.13*(a-.95)));
 vec2 uv=gl_FragCoord.xy/size;uv.y=1.-uv.y;
 uv+=normal.xz*vec2(.062,.119)+vec2(.0012,.004)*sin(p.y*19.+w*4.);
 float spec=pow(max(dot(reflect(-sun,normal),d),0.),225.);
 float fres=pow(1.-max(0.,d.y),3.);
 vec3 ref=texture2D(mirror,uv).rgb;
 vec3 base=mix(vec3(.014,.17,.168),vec3(.005,.076,.116),smoothstep(.2,.8,n(world.xz*.066)))*(1.-dusk*.5-night*.4);
 vec3 color=mix(base,ref,.36+.57*fres);
 color+=vec3(1.,.78,.39)*spec*4.*(1.-night)+vec3(.4,.74,.74)*smoothstep(1.48,1.75,a)*(.58-night*.46);
 gl_FragColor=vec4(color,1.);
}`
const filter = `
varying vec2 st;
uniform sampler2D frame,depth,glow;
uniform vec2 source,texel;uniform float gain;
void main(){
 vec2 delta=(source-st)*.037;
 vec2 coord=st;
 float ray=0.;
 for(int i=0;i<23;i++){
  coord+=delta;
  ray+=smoothstep(.9998,.99998,texture2D(depth,coord).x);
 }
 vec3 bright=vec3(0.);
 for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){
   vec2 v=vec2(float(x),float(y));
   vec3 c=texture2D(frame,st+v*texel).rgb;
   bright+=min(max(c-.95,vec3(0.)),vec3(3.))*exp(-dot(v,v)*.29);
 }
 gl_FragColor=vec4(bright*.05+vec3(1.,.64,.25)*gain*ray*.019*exp(-length(st-source)*3.),1.);
}`
const finish = `
varying vec2 st;
uniform sampler2D frame,glow,depth;uniform vec2 texel;uniform float focus;
void main(){
 vec3 color=texture2D(frame,st).rgb;
 // Contact shade from pairs of samples opposite each other in view space.
 float z=.115/max(.00001,1.000169-texture2D(depth,st).r);
 // Short focus falloff in close tracking shots. Foreground action stays sharp.
 if(focus>0. && z>focus){
   float coc=smoothstep(focus,focus*3.,z);
   vec3 spread=color;
   for(int k=0;k<12;k++){
      float a=float(k)*2.39996;
      vec2 q=st+vec2(cos(a),sin(a))*texel*.212*coc*sqrt(1.+float(k));
      spread+=texture2D(frame,q).rgb;
   }
   color=mix(color,spread/13.,coc*.67);
 }
 float ao=0.;
 float offset=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))*.31;
 for(int k=0;k<6;k++){
   float a=float(k)*1.287+offset;
   vec2 delta=vec2(cos(a),sin(a))*texel*(.33+.31*float(k))*clamp(20./z,.28,1.2);
   float z1=.115/max(.00001,1.000169-texture2D(depth,st+delta).r);
   float z2=.115/max(.00001,1.000169-texture2D(depth,st-delta).r);
   vec2 diff=vec2(z-z1,z-z2);
   vec2 near=(1.-smoothstep(vec2(1.),vec2(4.),abs(diff)));
   ao+=dot(near,clamp(diff/(vec2(.02)+abs(diff)),vec2(-1.),vec2(1.)));
 }
 color*=1.-clamp(ao*.066,0.,.49);
 vec3 b=texture2D(glow,st).rgb*.2;
 for(int i=0;i<8;i++){float a=float(i)*.785398;b+=.1*texture2D(glow,st+texel*1.4*vec2(sin(a),cos(a))).rgb;}
 color+=b*.7;
 color*=1.09-.57*dot(st-.5,st-.5);
 color=mix(vec3(dot(color,vec3(.2126,.7152,.0722))),color,0.94);
 color=max(vec3(0.),color);
 color=color*(2.2*color+.105)/(color*(2.05*color+.785)+.16);
 color=pow(max(vec3(0.),color),vec3(.99,1.01,1.04));
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 gl_FragColor=vec4(color+(grain-.5)*.006,1.);
 #include <colorspace_fragment>
}`
export function lighting(scene, renderer, compact) {
  const clock = { value: 0 },
    night = { value: 0 },
    dusk = { value: 0 },
    sun = { value: vec() },
    size = { value: new T.Vector2() }
  const backdrop = new T.TextureLoader().load(distancePlate, () =>
    window.dispatchEvent(new Event('drift-texture')),
  )
  backdrop.colorSpace = T.SRGBColorSpace
  backdrop.wrapS = T.RepeatWrapping
  const uniforms = {
    mountains: { value: backdrop },
    daylight: { value: lightField(scene, renderer) },
    time: clock,
    night,
    dusk,
    sun,
    size,
    ice: { value: 0 },
  }
  const dome = new T.Mesh(
    new T.SphereGeometry(510, 40, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms,
      vertexShader: `varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: sky,
    }),
  )
  dome.renderOrder = -10
  scene.add(dome)
  const hdr = renderer.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType
  const frame = new T.WebGLRenderTarget(1, 1, { type: hdr, depthTexture: new T.DepthTexture(1, 1) })
  const pool = new T.WebGLRenderTarget(1, 1, { type: hdr })
  const blur = new T.WebGLRenderTarget(1, 1, { type: hdr, depthBuffer: false })
  const waterPlane = new T.Mesh(
    new T.PlaneGeometry(170, 170),
    new T.ShaderMaterial({
      uniforms: { ...uniforms, mirror: { value: pool.texture } },
      vertexShader: `varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
      fragmentShader: water,
    }),
  )
  waterPlane.rotation.x = -Math.PI * 0.5
  scene.add(waterPlane)
  const key = new T.DirectionalLight(0xfff3cf, 2.4),
    fill = new T.HemisphereLight(0xfff6ee, 0xc6a081, 1.65)
  scene.add(key, fill, key.target)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  key.castShadow = true
  key.shadow.mapSize.setScalar(compact ? 1024 : 2048)
  key.shadow.normalBias = 0.027
  key.shadow.bias = -0.00023
  Object.assign(key.shadow.camera, { near: 0.5, far: 315, left: -76, right: 76, bottom: -76, top: 76 })
  key.shadow.camera.updateProjectionMatrix()
  const bounce = new T.PerspectiveCamera(),
    reflectClip = [new T.Plane(vec(0, 1, 0), 0.01)]
  scene.fog = new T.FogExp2(0xbfe6ef, 0.00223)
  const stage = new T.Scene(),
    flat = new T.Camera(),
    screen = new T.Mesh(new T.PlaneGeometry(2, 2))
  screen.frustumCulled = false
  stage.add(screen)
  const common = {
    focus: { value: 0 },
    frame: { value: frame.texture },
    depth: { value: frame.depthTexture },
    glow: { value: blur.texture },
    source: { value: new T.Vector2() },
    gain: { value: 0 },
    texel: { value: new T.Vector2() },
  }
  const shader = (frag) =>
    new T.ShaderMaterial({
      uniforms: common,
      vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: frag,
      depthWrite: false,
      depthTest: false,
    })
  const diffuse = shader(filter),
    output = shader(finish)
  let last = -5,
    count = 0
  return {
    climate(zone) {
      uniforms.ice.value = zone.id === 'ice' ? 1 : 0
      last = -1
    },
    resize(w, h) {
      size.value.set(w, h)
      frame.setSize(w, h)
      pool.setSize(Math.ceil(w * 0.48), Math.ceil(h * 0.48))
      blur.setSize(Math.ceil(w / 4), Math.ceil(h / 4))
      common.texel.value.set(6 / w, 6 / h)
    },
    render(camera, t, phase, force = false) {
      const a = smooth(0.05, 0.66, phase),
        b = smooth(0.62, 1, phase)
      const tracking = document.body.classList.contains('watching')
      const mid = tracking ? camera.userData.focus : 0
      common.focus.value = mid || 0
      clock.value = t
      scene.environmentIntensity = 0.59 - 0.36 * b
      night.value = b
      dusk.value = a
      sun.value.set(-0.49, 0.466 - phase * 0.633, -1).normalize()
      key.position.copy(sun.value).setY(Math.max(0.1, sun.value.y)).normalize().multiplyScalar(145)
      key.target.position.set(camera.position.x * 0.63, 0, camera.position.z * 0.66)
      key.position.add(key.target.position)
      key.color.copy(rgb('#fff1d1')).lerp(rgb('#ff9850'), a).lerp(rgb('#93afff'), b)
      key.intensity = mix(2.86, 2.09, a) * (1 - 0.64 * b)
      fill.color.copy(rgb('#dbf4ff')).lerp(rgb('#ffc6ce'), a).lerp(rgb('#909ee9'), b)
      fill.intensity = 1.18 - 0.46 * a - 0.5 * b
      scene.fog.color.copy(rgb('#b0d9e8')).lerp(rgb('#ed9480'), a).lerp(rgb('#383559'), b)
      dome.position.copy(camera.position)
      const dir = camera.getWorldDirection(vec())
      const proj = camera.position.clone().addScaledVector(sun.value, 50).project(camera)
      common.source.value.set(0.5 + 0.5 * proj.x, 0.5 + 0.5 * proj.y)
      common.gain.value = smooth(0.78, 0.99, dir.dot(sun.value)) * (1 - b) * 1.46
      if (force || last < 0 || count % (tracking ? 2 : 5) === 0 || Math.abs(phase - last) > 0.02) {
        renderer.shadowMap.needsUpdate = true
        last = phase
      }
      count++
      bounce.copy(camera)
      bounce.layers.set(0)
      bounce.position.y *= -1
      bounce.lookAt(bounce.position.clone().add(dir.setY(-dir.y)))
      waterPlane.visible = false
      renderer.clippingPlanes = reflectClip
      renderer.setRenderTarget(pool)
      renderer.render(scene, bounce)
      renderer.clippingPlanes = []
      waterPlane.visible = true
      renderer.setRenderTarget(frame)
      renderer.render(scene, camera)
      screen.material = diffuse
      renderer.setRenderTarget(blur)
      renderer.render(stage, flat)
      screen.material = output
      renderer.setRenderTarget(null)
      renderer.render(stage, flat)
    },
  }
}
