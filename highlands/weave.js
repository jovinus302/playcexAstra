import * as T from 'three'
let sheet
export function registerStudy(url) {
  sheet = new T.TextureLoader().load(url, () => window.dispatchEvent(new Event('drift-texture')))
  sheet.anisotropy = 4
}
// The whole study remains intact. Sampling inside a cell avoids bleed across dissimilar materials.
export function weave(cell, period, strength) {
  const m = new T.MeshStandardMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    roughness: cell < 3 ? 0.93 : 0.76,
  })
  m.customProgramCacheKey = () => ['study', cell, period, strength].join('/')
  m.onBeforeCompile = (s) => {
    s.uniforms.fibre = { value: sheet }
    s.vertexShader =
      'varying vec3 dp,normalDir;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n dp=position;normalDir=normal;',
      )
    s.fragmentShader =
      'uniform sampler2D fibre;varying vec3 dp,normalDir;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
    vec3 axis=abs(normalDir);
    vec2 uv0=axis.y>max(axis.x,axis.z)?dp.xz:axis.x>axis.z?dp.zy:dp.xy;
    vec2 tileUV=uv0/${period.toFixed(3)};
    vec2 origin=vec2(${cell % 3}.,${2 - Math.floor(cell / 3)}.);
    vec2 st0=(origin+.018+.964*fract(tileUV))/3.;
    vec3 patchTone=textureGrad(fibre,st0,dFdx(tileUV)*.321,dFdy(tileUV)*.321).rgb;
    float amount=dot(patchTone,vec3(.28,.54,.18));
    diffuseColor.rgb*=mix(vec3(1.),clamp(vec3(1.+(amount-${[0.32, 0.7, 0.29, 0.7, 0.46, 0.24, 0.39, 0.28, 0.12][cell].toFixed(3)})*2.8)+.36*(patchTone-amount),vec3(.12),vec3(2.2)),${strength.toFixed(3)});
    `,
      )
    if (cell < 3)
      s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
     float sheen=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
     outgoingLight+=sheen*vec3(.25,.122,.038)*(.24+amount);
     #include <opaque_fragment>`,
      )
  }
  return m
}
