import * as T from 'three'
import { sin, cos, tau, PI, vec, rgb, smooth, geometry, put } from './land.js'
import { random } from '../src/memory.js'

// Body sections are sampled along a curved spine. Each flipper and each fluke
// has a closed chord section. The flex wave reaches the flukes last.
function animal() {
  const p = [],
    c = [],
    idx = [],
    attrs = []
  function surface(n, m, kind, fun) {
    const offset = p.length / 3
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= m; j++) {
        const u = i / n,
          v = j / m
        const a = fun(u, v * tau)
        p.push(...a)
        attrs.push(u, v, kind)
        let k = offset + i * (m + 1) + j
        if (i && j) idx.push(k - m - 2, k - 1, k, k - m - 2, k, k - m - 1)
      }
  }
  const profile = new T.CatmullRomCurve3(
    [
      [-22, 0.5, 0.08],
      [-21, 0.47, 1.86],
      [-18, 0.44, 3.06],
      [-13, 0.11, 4.33],
      [-7, 0, 4.76],
      [-2, 0.12, 4.24],
      [4, 0.25, 3.08],
      [10, 0.52, 1.63],
      [16, 0.98, 0.86],
      [19, 1.34, 0.63],
      [20, 1.45, 0],
    ].map((a) => vec(...a)),
    false,
    'catmullrom',
    0.56,
  )
  surface(104, 72, 0, (u, a) => {
    const { x, y, z: r } = profile.getPoint(u)
    const bottom = cos(a) < 0
    const g = bottom ? 0.055 * cos(a * 39) * smooth(0.69, 0.48, u) : 0
    return [x, y + (r + g) * cos(a) * (bottom ? 1 : 0.89), (r + g) * sin(a) * (1.15 - u * 0.42)]
  })
  for (const s of [-1, 1]) {
    surface(54, 16, 1, (u, a) => {
      const w = 2.07 * (1 - u ** 1.9) * (0.66 + 0.33 * sin(u * PI))
      return [
        -9 + u * 10.8 + u * u * 1.5 + w * cos(a),
        -1 - 9 * u + 4 * u * u + sin(a) * w * 0.31,
        s * (3.18 + u * 12.2 + 0.2 * sin(PI * u * 6)),
      ]
    })
    surface(44, 14, 2, (u, a) => {
      const w = (1 - u ** 2.4) * (1.76 + 1.31 * sin(u * PI))
      return [
        19.6 - 2.09 * u + 6.63 * u * u + w * cos(a),
        1.38 + 4.73 * u * s + 1.54 * u * u + w * sin(a) * 0.25,
        s * 8.85 * u,
      ]
    })
    surface(18, 16, 3, (u, a) => [
      -12.18 + 0.29 * sin(PI * u) * cos(a),
      0.15 + 0.26 * cos(u * PI),
      s * (4.86 + 0.25 * sin(PI * u) * sin(a)),
    ])
  }
  surface(22, 12, 1, (u, a) => [
    5.55 + 2.94 * u + cos(a) * 2 * (1 - u),
    2.35 + 1.72 * u,
    0.52 * sin(a) * (1 - u),
  ])
  const g = geometry(p, c, idx)
  g.setAttribute('mark', new T.Float32BufferAttribute(attrs, 3))
  const params = { t: { value: 0 }, night: { value: 0 } }
  const mat = new T.ShaderMaterial({
    uniforms: params,
    side: T.DoubleSide,
    vertexShader: `
  attribute vec3 mark; varying vec3 vLocal,n,vMark,view;
  uniform float t;
  void main(){
    vec3 p=position;
    float s=smoothstep(-10.,21.,p.x);
    p.y+=s*(sin(t*1.23-p.x*.103)*4.18+.23*p.z*sin(t*.84));
    p.y+=sin(.84*t+.7)*1.26*smoothstep(4.,15.,abs(p.z));
    vLocal=position;vMark=mark;n=normalMatrix*normal;
    vec4 mv=modelViewMatrix*vec4(p,1.);
    view=-mv.xyz;gl_Position=projectionMatrix*mv;
  }`,
    fragmentShader: `
  varying vec3 vLocal,n,vMark,view;uniform float night,t;
  float hash(vec2 p){return fract(sin(dot(p,vec2(15.318,78.233)))*4375.23);}
  float stars(vec2 p){
    vec2 i=floor(p);float h=hash(i);
    float d=length(fract(p)-vec2(.35+.25*fract(h*13.),.35+.25*fract(h*41.)));
    return step(.78,h)*(1.-smoothstep(.017,.11+.07*fract(h*33.),d));
  }
  void main(){
    float v=vMark.y,u=vMark.x,k=vMark.z;
    float rim=pow(1.-abs(dot(normalize(n),normalize(view))),2.);
    float a=cos(6.283185*v);
    float jaw=a+.08*sin(u*10.)+.25*smoothstep(.2,.55,u);
    float light=.45+.5*a;
    vec3 ink=mix(vec3(.002,.01,.056),vec3(.023,.135,.238),light);
    ink+=vec3(.017,.04,.098)*sin(u*26.+a*4.);
    vec2 skin=vLocal.xy*.8+vLocal.z*.41;
    float patches=.5+.5*sin(skin.x*2.1+sin(7.*skin.y))*cos(1.21*skin.y+.73*sin(2.36*skin.x));
    float freckles=hash(floor(37.*skin));
    ink=ink*(.77+.38*patches)+vec3(.045,.06,.078)*smoothstep(.63,.97,patches+.17*freckles);
    vec3 pearl=vec3(.74,.67,.54)*(.87+.17*freckles);
    vec3 gold=vec3(1.5,.78,.216);
    float seam=1.-smoothstep(.0,.038,abs(jaw+.18+.024*sin(u*135.+sin(u*47.))));
    float spots=stars(vec2(u*126.,v*57.));
    vec3 col=ink;
    if(k<.5){
      col=mix(ink,pearl*(.62+.19*cos(v*245.)),1.-smoothstep(-.23,-.2,jaw));
      col=mix(col,vec3(.013,.032,.063),(1.-smoothstep(.0,.046,abs(jaw+.1)))*(1.-smoothstep(.24,.35,u)));
      col+=gold*seam*.67;
      col+=gold*(.6+night)*spots*smoothstep(-.2,.05,jaw);
      float band=abs(jaw-.36-.13*sin(19.*u));
      col+=gold*(1.-smoothstep(.0,.022,band))*.63;
    }else if(k<2.5){
      col=mix(ink,pearl*.8,smoothstep(.5,1.,u));
      col+=gold*(smoothstep(.84,1.,abs(a))*.5+spots*.44);
    }else col=vec3(.005,.01,.03)+gold*smoothstep(.65,1.,sin(u*3.14)*sin(v*6.283));
    col*=1.-night*.38;
    col+=rim*vec3(.31,.49,.65)*(.63+night);
    gl_FragColor=vec4(mix(col,vec3(.58,.77,.86)*(1.-night),smoothstep(38.,210.,length(view))*.46),1.);
  }`,
  })
  const mesh = new T.Mesh(g, mat)
  return { mesh, params }
}
export function migration(scene) {
  const animals = Array.from({ length: 3 }, () => animal())
  for (const { mesh } of animals) scene.add(mesh)
  const rng = random(133),
    p = [],
    seed = []
  for (let i = 0; i < 970; i++) {
    const u = rng()
    p.push(12 + u * 45, (rng() - 0.5) * (4 + 9 * u), (rng() - 0.5) * 13)
    seed.push(rng(), u)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('a', new T.Float32BufferAttribute(seed, 2))
  const timer = { value: 0 }
  const dust = new T.Points(
    g,
    new T.ShaderMaterial({
      uniforms: { t: timer },
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader: `uniform float t;attribute vec2 a;varying float weight;
    void main(){vec3 p=position;p.x+=mod(t*.8+a.x*5.,5.);p.y+=sin(t+a.y*9.)*1.9;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    weight=(1.-a.y)*(.48+.48*sin(a.x*28.+t*1.9));gl_PointSize=1.5+weight*4.;}`,
      fragmentShader: `varying float weight;void main(){gl_FragColor=vec4(2.,1.26,.47,weight*(1.-smoothstep(.07,.5,length(gl_PointCoord-.5))));}`,
    }),
  )
  animals[0].mesh.add(dust)
  const meshes = animals.map((a) => a.mesh)
  const animate = (t, phase, show) => {
    timer.value = t
    animals.forEach(({ mesh, params }, i) => {
      const a = t * 0.066 + 0.8 * i,
        ride = show * 13
      mesh.position.set(
        -5 - 11 * sin(a) + i * 14,
        32.55 + 2.4 * cos(a * 1.62) - ride * 0.49 - i * 1.6,
        6 + sin(a * 1.36) * 5 - i * 13 - ride * 1.8,
      )
      mesh.rotation.set(0.125 + sin(a) * 0.07, 0.22 + cos(a) * 0.38, 0.035 * sin(t * 0.5) - 0.055 * i)
      mesh.scale.setScalar([1, 0.36, 0.2][i])
      params.t.value = t + i * 1.87
      params.night.value = phase
    })
  }
  animate.pod = meshes
  animate.focus = (cam) => {
    const p = meshes[0].localToWorld(vec(-7, 0, 0)).project(cam)
    return [Math.round(((p.x + 1) * innerWidth) / 2), Math.round(((1 - p.y) * innerHeight) / 2)]
  }
  return animate
}
