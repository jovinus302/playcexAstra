import * as T from 'three'
import { Batch, vec } from './land.js'
import { scores } from './music.js'

// The ridge keeps the last three screenings. Reuse the same canvases even after
// many additions and invalidate delayed image loads when a record is removed.
export function gallery(scene, redraw) {
  const root = new T.Group()
  scene.add(root)
  const wire = new Batch()
  const anchor = (x) => vec(x, 18.72 - 0.39 * Math.sin(((x - 0.34) * Math.PI) / 6.64), 79)
  for (const x of [0.34, 6.98]) {
    wire.tube(x, 16.85, 79, 0.073, 0.093, 4.16, '#784329')
    wire.orb(x, 19, 79, 0.105, 0.13, 0.105, '#ffcc78')
  }
  for (let i = 0; i < 28; i++)
    wire.beam(anchor(0.34 + (6.64 * i) / 28), anchor(0.34 + (6.64 * (i + 1)) / 28), 0.016, '#654327')
  wire.flush(root)
  const frames = [1.49, 3.65, 5.81].map((x, i) => {
    const canvas = document.createElement('canvas')
    canvas.width = 480
    canvas.height = 366
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    const mesh = new T.Mesh(
      new T.PlaneGeometry(1.91, 1.46),
      new T.MeshBasicMaterial({ map, side: T.DoubleSide }),
    )
    mesh.geometry.translate(0, -0.71, 0)
    mesh.position.copy(anchor(x))
    const clip = new T.Mesh(
      new T.BoxGeometry(0.091, 0.24, 0.08),
      new T.MeshLambertMaterial({ color: '#d99241' }),
    )
    clip.position.z = 0.02
    mesh.add(clip)
    root.add(mesh)
    mesh.visible = false
    return mesh
  })
  root.visible = false
  function update(items) {
    root.visible = !!items.length
    frames.forEach((mesh, i) => {
      const record = items[i]
      if (mesh.userData.record === record) return
      mesh.userData.record = record
      mesh.visible = false
      if (!record) return
      const image = new Image()
      image.onload = () => {
        if (mesh.userData.record !== record) return
        const map = mesh.material.map,
          ctx = map.image.getContext('2d')
        ctx.fillStyle = '#fff4d9'
        ctx.fillRect(0, 0, 480, 366)
        ctx.fillStyle = '#173449'
        ctx.fillRect(18, 18, 444, 278)
        const s = Math.min(444 / image.width, 278 / image.height)
        ctx.drawImage(
          image,
          240 - (image.width * s) / 2,
          157 - (image.height * s) / 2,
          image.width * s,
          image.height * s,
        )
        ctx.font = 'bold 24px sans-serif'
        ctx.fillText(scores[record.track].artist + '   /   ' + scores[record.track].title, 23, 339)
        ctx.fillStyle = record.track ? '#299ecb' : '#f7ab3c'
        ctx.beginPath()
        ctx.arc(436, 329, 13, 0, Math.PI * 2)
        ctx.fill()
        map.needsUpdate = true
        mesh.visible = true
        redraw()
      }
      image.src = record.url
    })
    redraw()
  }
  function step(t) {
    frames.forEach((mesh, i) => {
      mesh.rotation.x = 0.08 + 0.08 * Math.sin(t * 1.65 + i * 0.65)
      mesh.rotation.z = 0.083 * Math.cos(t * 0.87 + i * 3)
    })
  }
  return { frames, update, step }
}

// The same tap can either visit a print or join the pod. Dragging always steers.
export function picking(canvas, camera, pod, prints, onJoin, onPrint, onScene) {
  const beam = new T.Raycaster()
  function hit(e) {
    beam.setFromCamera(
      { x: (e.clientX * 2) / innerWidth - 1, y: 1 - (e.clientY * 2) / innerHeight },
      camera,
    )
    const card = beam.intersectObjects(
      prints.filter((m) => m.visible),
      false,
    )[0]
    if (card && card.distance < 24)
      return { label: '사진 속 장소로 돌아가기', choose: () => onPrint(card.object.userData.record) }
    const scene = onScene?.(beam)
    if (scene) return scene
    if (beam.intersectObjects(pod, false).length) return { label: '고래와 나란히 날기', choose: onJoin }
  }
  let tap = null
  canvas.addEventListener('pointercancel', () => {
    tap = null
  })
  canvas.addEventListener('pointerdown', (e) => (tap = e.isPrimary ? [e.clientX, e.clientY] : null))
  canvas.addEventListener('pointermove', (e) => {
    if (tap && Math.hypot(tap[0] - e.clientX, tap[1] - e.clientY) > 5) tap = null
    if (e.buttons || e.pointerType !== 'mouse') return
    const target = hit(e)
    canvas.style.cursor = target ? 'pointer' : ''
    canvas.title = target?.label ?? ''
  })
  canvas.addEventListener('pointerup', (e) => {
    if (tap && e.button === 0) hit(e)?.choose()
    tap = null
  })
}
