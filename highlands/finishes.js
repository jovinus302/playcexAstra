import * as T from 'three'
const maps = new Map()
export function registerSurface(id, url) {
  const m = new T.TextureLoader().load(url, () => window.dispatchEvent(new Event('drift-texture')))
  m.wrapS = m.wrapT = T.RepeatWrapping
  m.anisotropy = 4
  maps.set(id, m)
}
// Projection in the object's frame keeps the deck and a swinging door from sliding over their grain.
export function finish(id, period = 3, strength = 0.8) {
  const m = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true })
  m.customProgramCacheKey = () => [id, period, strength].join('/')
  m.onBeforeCompile = (s) => {
    s.uniforms.detail = { value: maps.get(id) }
    s.vertexShader =
      'varying vec3 pt,axis;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n pt=position;axis=normal;',
      )
    s.fragmentShader =
      'uniform sampler2D detail; varying vec3 pt,axis;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
    vec3 face=abs(axis);
    vec2 grainUV=face.y>max(face.x,face.z)?pt.xz:face.x>face.z?pt.zy:pt.xy;
    vec2 coords=grainUV/${period.toFixed(4)};
    vec3 albedo=texture2D(detail,coords).rgb;
    vec3 detail2=texture2D(detail,mat2(.43,.21,-.21,.43)*coords).rgb;
    float shade=dot(albedo,vec3(.27,.58,.15));
    float macro=dot(detail2,vec3(.27,.58,.15));
    float factor=clamp(.24+1.72*(shade-.23)+.79*macro,.19,1.65);
    diffuseColor.rgb*=mix(vec3(1.),vec3(factor)+.64*(albedo-shade),${strength.toFixed(4)});
    diffuseColor.rgb=max(vec3(.001),diffuseColor.rgb);
    `,
      )
  }
  return m
}
