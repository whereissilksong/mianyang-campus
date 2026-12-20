import * as THREE from 'three'

// All dimensions are in model metres. Long axis = Z. The plan is drawn from above.
const Y = 0.14, PI = Math.PI, TAU = PI * 2, white = '#fffcf0'
const courtModels = new Map()

function surface(group, geometry, width, length, pixels, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = pixels
  canvas.height = Math.round(pixels * length / width)
  const c = canvas.getContext('2d')
  c.translate(canvas.width / 2, canvas.height / 2)
  c.scale(canvas.width / width, canvas.height / length)
  c.strokeStyle = white
  c.lineWidth = .095
  paint(c)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  const ground = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ map }))
  ground.rotation.x = -PI / 2
  ground.position.y = Y
  ground.receiveShadow = true
  group.add(ground)
}

function rect(c, color, x, z, w, d) {
  c.fillStyle = color
  c.fillRect(x, z, w, d)
}

function arc(c, x, z, r, a = 0, b = TAU) {
  c.beginPath()
  c.arc(x, z, r, a, b)
  c.stroke()
}

function line(c, x, z, u, v) {
  c.beginPath()
  c.moveTo(x, z)
  c.lineTo(u, v)
  c.stroke()
}

// Draw a single end and its 180 degree counterpart.
function ends(c, draw) {
  for (const angle of [0, PI]) {
    c.save()
    c.rotate(angle)
    draw()
    c.restore()
  }
}

function track(c, r, s, halfPitchWidth, halfPitchLength) {
  const outer = r - .55
  const lane = 1.22
  const inner = outer - 8 * lane
  function oval(radius) {
    c.beginPath()
    c.arc(0, -s, radius, PI, TAU)
    c.arc(0, s, radius, 0, PI)
    c.closePath()
  }
  rect(c, '#f1eee0', -r, -r - s, 2 * r, 2 * (r + s))
  oval(r - .23)
  c.fillStyle = '#ba403c'
  c.fill()
  for (let i = 0; i < 8; i++) {
    c.strokeStyle = i % 2 ? '#cf4641' : '#d54a46'
    c.lineWidth = lane + .02
    oval(inner + (i + .5) * lane)
    c.stroke()
  }
  c.strokeStyle = '#fff8ea'
  for (let i = 0; i <= 8; i++) {
    c.lineWidth = i === 0 || i === 8 ? .235 : .135
    oval(inner + i * lane)
    c.stroke()
  }

  // Stagger is based on the extra distance run around both bends.
  c.lineWidth = .16
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = 'bold 1.15px Arial, sans-serif'
  ends(c, () => {
    c.translate(0, -s)
    line(c, inner, 0, outer, 0)
    for (let i = 0; i < 8; i++) {
      const radius = inner + (i + .5) * lane
      c.save()
      c.rotate(-TAU * i * lane / radius)
      line(c, radius - lane / 2, 0, radius + lane / 2, 0)
      c.restore()
      c.fillStyle = white
      c.fillText(String(i + 1), radius, 1.07)
      for (const z of [12, 32, 52]) {
        rect(c, z === 32 ? '#ffd771' : white, radius - .3, z, .6, .14)
      }
    }
    // A row of numbered start boxes opposite the stand.
    line(c, inner, 2.04, outer, 2.04)
  })

  const w = halfPitchWidth, l = halfPitchLength
  const scale = Math.min(w / 32, l / 51)
  rect(c, '#398254', -w - 1.2, -l - 1.2, 2 * w + 2.4, 2 * l + 2.4)
  const strip = 2 * l / 16
  for (let i = 0; i < 16; i++) {
    rect(c, i % 2 ? '#87b457' : '#63964b', -w, i * strip - l, w * 2, strip + .02)
  }
  c.lineWidth = .23
  c.strokeRect(-w, -l, 2 * w, 2 * l)
  line(c, -w, 0, w, 0)
  arc(c, 0, 0, 9.15 * scale)
  arc(c, 0, 0, .19)
  ends(c, () => {
    c.translate(0, -l)
    c.strokeRect(-20.16 * scale, 0, 40.32 * scale, 16.5 * scale)
    c.strokeRect(-9.16 * scale, 0, 18.32 * scale, 5.5 * scale)
    arc(c, 0, 11 * scale, .16)
    const a = Math.asin(5.5 / 9.15)
    arc(c, 0, 11 * scale, 9.15 * scale, a, PI - a)
    arc(c, -w, 0, 1, 0, PI / 2)
    arc(c, w, 0, 1, PI / 2, PI)
  })
}

function addSolid(g, geo, color, x, y, z) {
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color }))
  mesh.position.set(x, y + Y, z)
  mesh.receiveShadow = true
  g.add(mesh)
  return mesh
}

function box(g, color, x, y, z, w, h, d) {
  return addSolid(g, new THREE.BoxGeometry(w, h, d), color, x, y, z)
}

// A field's frames and backboards share one material and draw submission.
function batchFrames(g) {
  const frames = g.children.filter(o => o.geometry?.type === 'BoxGeometry')
  const batch = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial(), frames.length)
  batch.receiveShadow = true
  frames.forEach((o,i) => {
    const {width,height,depth} = o.geometry.parameters
    o.scale.set(width,height,depth)
    o.updateMatrix()
    batch.setMatrixAt(i,o.matrix)
    batch.setColorAt(i,o.material.color)
    g.remove(o)
  })
  g.add(batch)
}

function net(g, vertices, color) {
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  const mesh = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color }))
  mesh.position.y = Y
  g.add(mesh)
}

function footballGoals(g, halfLength) {
  const vertices = []
  for (const sign of [-1, 1]) {
    const z = sign * halfLength
    const top = z + sign * .92, back = z + sign * 2
    box(g, white, 0, 2.44, z, 7.46, .14, .14)
    box(g, white, 0, 2.44, top, 7.4, .09, .09)
    box(g, white, 0, .05, back, 7.4, .09, .09)
    for (const x of [-3.66, 3.66]) {
      box(g, white, x, 1.22, z, .14, 2.44, .14)
      box(g, white, x, 2.44, (z + top) / 2, .09, .09, .92)
      for (let i = 1; i <= 8; i++) {
        vertices.push(x, 0, z + sign * 2 * i / 8, x, 2.44, z + sign * .92 * i / 8)
      }
    }
    for (let i = 1; i < 32; i++) {
      const x = -3.66 + 7.32 * i / 32
      vertices.push(x, 0, back, x, 2.44, top, x, 2.44, top, x, 2.44, z)
    }
    for (let i = 1; i < 12; i++) {
      const y = 2.44 * i / 12, d = back + (top - back) * i / 12
      vertices.push(-3.66, y, z, -3.66, y, d, -3.66, y, d, 3.66, y, d, 3.66, y, d, 3.66, y, z)
    }
  }
  net(g, vertices, '#dfebde')
}

// Small practice frames face across the grass inside the innermost lane.
function practiceGoals(g,w,l) {
  for (const side of [-1,1]) for (const end of [-1,1]) {
    const x=side*w, z=end*l*.5
    box(g,white,x,1.91,z,.085,.085,3.36)
    box(g,white,x+side*1.12,.045,z,.075,.075,3.36)
    for(const dz of [-1.64,1.64]){
      box(g,white,x,.955,z+dz,.085,1.91,.085)
      box(g,white,x+side*.56,.045,z+dz,1.12,.075,.075)
      box(g,white,x+side*.56,.97,z+dz,.06,2.17,.06).rotation.z=side*Math.atan2(1.12,1.86)
    }
  }
}

export function stadium(length, width) {
  const group = new THREE.Group()
  const r = width / 2, s = (length - width) / 2
  const shape = new THREE.Shape()
  shape.absarc(0, -s, r, PI, TAU)
  shape.absarc(0, s, r, 0, PI)
  shape.closePath()
  const geo = new THREE.ShapeGeometry(shape, 48)
  const { uv, position } = geo.attributes
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, position.getX(i) / width + .5, position.getY(i) / length + .5)
  }
  // Keep all four corners of the grass apron inside the inner lane on either field.
  const clear = r - .55 - 8 * 1.22 - .45
  const w = Math.min(32, clear * .855)
  const l = Math.min(52.5, s + Math.sqrt(clear ** 2 - (w + 1.2) ** 2) - 1.2)
  surface(group, geo, width, length, 1536, c => track(c, r, s, w, l))
  footballGoals(group, l)
  practiceGoals(group,w,l)
  batchFrames(group)
  return group
}

function basketball(c) {
  rect(c, '#66a49a', -8.5, -15.5, 17, 31)
  rect(c, '#469485', -7.5, -14, 15, 28)
  ends(c, () => {
    rect(c, '#bd5552', -2.45, -14, 4.9, 5.8)
    c.strokeRect(-2.45, -14, 4.9, 5.8)
    arc(c, 0, -8.2, 1.8, 0, PI)
    c.setLineDash([.34, .28])
    arc(c, 0, -8.2, 1.8, PI, TAU)
    c.setLineDash([])
    const a = Math.acos(6.6 / 6.75)
    const end = -12.425 + 6.75 * Math.sin(a)
    line(c, -6.6, -14, -6.6, end)
    line(c, 6.6, -14, 6.6, end)
    arc(c, 0, -12.425, 6.75, a, PI - a)
    arc(c, 0, -12.425, 1.3, 0, PI)
    for (const x of [-2.45, 2.45]) {
      for (const z of [-12.25, -11.35, -10.05, -9.15]) {
        line(c, x, z, x * 1.09, z)
      }
    }
  })
  c.strokeRect(-7.5, -14, 15, 28)
  arc(c, 0, 0, 1.8)
  c.fillStyle = '#388d93'
  c.fill()
  line(c, -7.5, 0, 7.5, 0)
}

function hoops(g) {
  const vertices = []
  for (const sign of [-1, 1]) {
    // Green forwards-canted stanchion, padded foot and clear backboard
    // with the two white rectangles visible in the courtside footage.
    const steel='#42804c', pad='#248659'
    box(g, steel, 0, .19, sign * 14.78, 1.08, .38, 1.29)
    box(g, pad, 0, 1.26, sign * 14.44, .39, 1.92, .38)
    box(g, steel, 0, 2.52, sign * 14.44, .24, .71, .24)
    box(g, steel, 0, 3.08, sign * 14.08, .21, .2, .99).rotation.x=sign*.62
    box(g, steel, 0, 3.35, sign * 13.22, .21, .2, .92)
    for(const s of [-1,1]){
      box(g, steel, s*.141, 1.47, sign*14.82,.055,2.35,.055).rotation.x=-sign*.31
      for(const [w,h,y,d] of [[1.80,1.05,3.425,12.8],[.59,.45,3.275,12.77]]){
        box(g,white,0,y+s*h/2,sign*d,w+.042,.042,.047)
        box(g,white,s*w/2,y,sign*d,.042,h,.047)
      }
    }
    const pane=addSolid(g,new THREE.PlaneGeometry(1.8,1.05),'#abdbd7',0,3.425,sign*12.8)
    Object.assign(pane.material,{transparent:true,opacity:.25,depthWrite:false,side:THREE.DoubleSide})
    const z = sign * 12.425
    box(g, '#df4119', 0, 3.05, sign * 12.67, .17, .09, .13)
    addSolid(g, new THREE.TorusGeometry(.225, .032, 6, 20), '#ee4515', 0, 3.05, z).rotation.x = PI / 2
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12
      vertices.push(.225 * Math.cos(a), 3.04, z + .225 * Math.sin(a),
                    .14 * Math.cos(a), 2.66, z + .14 * Math.sin(a))
    }
  }
  net(g, vertices, '#e65136')
}

function tennis(c) {
  rect(c, '#42a394', -8.5, -15.5, 17, 31)
  rect(c, '#3884b3', -5.485, -11.885, 10.97, 23.77)
  c.strokeRect(-5.485, -11.885, 10.97, 23.77)
  c.strokeRect(-4.115, -11.885, 8.23, 23.77)
  c.strokeRect(-4.115, -6.4, 8.23, 12.8)
  line(c, 0, -6.4, 0, 6.4)
  ends(c, () => line(c, 0, -11.885, 0, -11.68))
}

function tennisNet(g) {
  const vertices = []
  for (let i = -45; i <= 45; i++) {
    const x = 6.4 * i / 45
    vertices.push(x, .05, 0, x, .91 + .16 * Math.abs(i / 45), 0)
  }
  for (const sign of [-1, 1]) {
    box(g, '#294755', 6.4 * sign, .55, 0, .12, 1.1, .12)
    box(g, white, 3.2 * sign, .99, 0, 6.4, .08, .06).rotation.z = sign * .025
    for (let i = 1; i <= 6; i++) {
      vertices.push(0, .91 * i / 7, 0, 6.4 * sign, 1.07 * i / 7, 0)
    }
  }
  net(g, vertices, '#2f4b55')
}

export function court(kind) {
  if (!courtModels.has(kind)) {
    if (!['basketball', 'tennis'].includes(kind)) throw new TypeError('Unknown court type: ' + kind)
    const group = new THREE.Group()
    const isTennis = kind === 'tennis'
    surface(group, new THREE.PlaneGeometry(17, 31), 17, 31, 768, isTennis ? tennis : basketball)
    if (isTennis) tennisNet(group)
    else hoops(group)
    batchFrames(group)
    courtModels.set(kind, group)
  }
  return courtModels.get(kind).clone()
}
