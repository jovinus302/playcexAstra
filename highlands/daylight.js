import materialStudy from './materials/surfaces.png?inline'
import { registerStudy } from './weave.js'
import * as T from 'three'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import skyURL from './materials/clouds.hdr?url&inline'
import meadow from './materials/aerial_grass_rock.jpg?inline'
import cliff from './materials/rock_face.jpg?inline'
import grain from './materials/brown_planks_03.jpg?inline'
import bitumen from './materials/worn_asphalt.jpg?inline'
import bark from './materials/bark_brown_02.jpg?inline'
import { registerSurface } from './finishes.js'
export function lightField(scene, renderer) {
  registerStudy(materialStudy)
  for (const [name, url] of Object.entries({ meadow, cliff, grain, bitumen, bark }))
    registerSurface(name, url)
  const bytes = Uint8Array.from(atob(skyURL.split(',')[1]), (c) => c.charCodeAt(0))
  const { data, width, height, type } = new HDRLoader().parse(bytes.buffer)
  // Exclude the captured solar disc. The moving analytic key supplies that energy.
  const ceiling = T.DataUtils.toHalfFloat(4.2)
  for (let i = 0; i < data.length; i++) data[i] = Math.min(ceiling, data[i])
  const dome = new T.DataTexture(data, width, height, T.RGBAFormat, type)
  dome.mapping = T.EquirectangularReflectionMapping
  dome.minFilter = dome.magFilter = T.LinearFilter
  dome.flipY = true
  dome.needsUpdate = true
  const generator = new T.PMREMGenerator(renderer)
  scene.environment = generator.fromEquirectangular(dome).texture
  generator.dispose()
  return dome
}
