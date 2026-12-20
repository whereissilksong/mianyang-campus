import {handheld} from './render-budget.js'
import * as T from 'three'

// Local frame of the first athletics field. The layout is illustrative, in metres.
import {GARAGE_FLOOR,GARAGE_CLEAR,APRON} from './sports-levels.js'
const fieldY=GARAGE_FLOOR+GARAGE_CLEAR, floorY=-GARAGE_CLEAR, exitY=GARAGE_FLOOR
const head=APRON-fieldY
const colors = ['#217cba', '#119889', '#dd8730', '#7963b6']
const white = '#f4f8fc', yellow = '#ffbd25', dark = '#233449'
const pi = Math.PI

// A few shared primitives keep the cars and structural details inexpensive.
function primitives(group) {
  const batches = new Map()
  const pose = new T.Object3D()
  function box(c, x, y, z, w, h, d, yaw = 0, type = 'solid') {
    if (!batches.has(type)) batches.set(type, [])
    pose.position.set(x, y, z)
    pose.rotation.set(type === 'wheel' ? pi / 2 : 0, yaw, 0, 'YXZ')
    pose.scale.set(w, h, d)
    pose.updateMatrix()
    batches.get(type).push([pose.matrix.clone(), c])
  }
  function flush() {
    for (const [type, items] of batches) {
      const geo = type === 'wheel' ? new T.CylinderGeometry(.5, .5, 1, 10) : new T.BoxGeometry()
      if (type === 'glass' || type === 'body') {
        const pos = geo.attributes.position
        for (let i = 0; i < pos.count; i++) {
          if ((pos.getY(i) > 0) === (type === 'glass')) {
            pos.setX(i, pos.getX(i) * (type === 'glass' ? .65 : .94))
            pos.setZ(i, pos.getZ(i) * (type === 'glass' ? .82 : .95))
          }
        }
        geo.computeVertexNormals()
      }
      const mat = type === 'light' ? new T.MeshBasicMaterial() : new T.MeshLambertMaterial()
      const mesh = new T.InstancedMesh(geo, mat, items.length)
      const tint = new T.Color()
      items.forEach(([m,c],i) => {
        mesh.setMatrixAt(i, m)
        mesh.setColorAt(i, tint.set(c))
      })
      group.add(mesh)
    }
  }
  return { box, flush }
}

function decal(group, width, height, w, h, draw, x, y, z, yaw, flat = false, slope = 0) {
  const canvas = document.createElement('canvas')
  const scale = handheld && Math.max(width,height)>2048 ? .5 : 1
  canvas.width = Math.round(width*scale)
  canvas.height = Math.round(height*scale)
  const c = canvas.getContext('2d')
  c.scale(canvas.width / w, canvas.height / h)
  c.translate(w / 2, h / 2)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  draw(c)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const mesh = new T.Mesh(new T.PlaneGeometry(w,h), new T.MeshBasicMaterial({ map }))
  mesh.position.set(x, y, z)
  mesh.rotation.set(flat ? -pi / 2 : 0, yaw, slope, 'ZYX')
  group.add(mesh)
}

function stripe(c, color, x, y, w, h) {
  c.fillStyle = color
  c.fillRect(x - w / 2, y - h / 2, w, h)
}

function arrow(c, x, z, a) {
  c.save()
  c.translate(x,z)
  c.rotate(a)
  c.fillStyle = white
  c.beginPath()
  for (const [u,v] of [[-2,-.18],[.45,-.18],[.45,-.84],[2,0],[.45,.84],[.45,.18],[-2,.18]]) c.lineTo(u,v)
  c.fill()
  c.restore()
}

function car(box, x, z, dir, i) {
  const paint = ['#f4f5f2','#3e627f','#d8493e','#93a9af','#254487','#fff9e9','#317579','#293748','#fcb944','#dadbd3']
  const color = paint[(i * 13 + Math.floor(i / 4)) % paint.length]
  const tall = i % 3 === 0, h = tall ? .67 : .54
  const length = tall ? 4.47 : 4.25
  const yaw = -dir * pi / 2
  const piece = (c,u,y,v,w,dy,d,type) => box(c, x + u * Math.cos(yaw) + v * Math.sin(yaw), floorY + y,
    z - u * Math.sin(yaw) + v * Math.cos(yaw), w,dy,d,yaw,type)
  piece(color,0,.64,0,length,.8,1.82,'body')
  piece('#2d465b',-.15,1.02 + h / 2,0,2.86,h,1.75,'glass')
  piece(color,-.15,1.03 + h,0,1.9,.09,1.47)
  piece(color,-.23,1.02 + h / 2,0,.11,h,1.65)
  piece(dark,length / 2,.55,0,.045,.23,.81)
  for (const s of [-1,1]) {
    piece('#ffe9af',length / 2 - .03,.78,s * .62,.08,.19,.43,'light')
    piece('#dc3431',.03 - length / 2,.78,s * .62,.08,.19,.44)
    piece(color,.98,1.1,s * .95,.23,.12,.18)
    for (const t of [-1,1]) {
      piece('#202834',s * 1.37,.34,t * .84,.66,.21,.66,'wheel')
      piece('#b8c6d0',s * 1.37,.34,t * .955,.4,.035,.4,'wheel')
    }
  }
}

function parking(c,box) {
  stripe(c,'#556779',0,0,68,108)
  let index = 0
  function bay(x,z,dir,zone,number) {
    const a = dir * pi / 2
    c.save()
    c.translate(x,z)
    c.rotate(a)
    stripe(c,'#8496a0',0,0,5.18,2.55)
    stripe(c,colors[zone],1.98,0,1.13,2.5)
    c.strokeStyle = white
    c.lineWidth = .105
    c.strokeRect(-2.55,-1.275,5.1,2.55)
    c.fillStyle = white
    c.font = 'bold .62px Arial'
    c.rotate(-pi / 2)
    c.fillText('ABCD'[zone] + String(number).padStart(2,'0'),0,1.99)
    c.rotate(pi / 2)
    for (const side of [-.64,.64]) stripe(c, yellow,-1.96,side,.14,.58)
    index++
    if ((index * 47 + (index % 7) * 17) % 101 < 36) {
      stripe(c,'#596974',-.03,0,4.6,2.06)
      car(box,x,z,dir,index)
    }
    c.restore()
  }
  for (let j = 0; j < 4; j++) {
    const center = (j - 1.5) * 16.5
    for (let k = 0; k < 30; k++) {
      const z = (k - 14.5) * 2.55
      bay(center - 5.625,z,0,j,k + 1)
      bay(center + 5.625,z,2,j,k + 31)
      stripe(c,yellow,center,z,.116,1.2)
    }
    for (const side of [-1,1]) {
      for (let k = 0; k < 6; k++) {
        bay(center + (k - 2.5) * 2.55,side * 50.22,-side,j,k + (side < 0 ? 61 : 67))
      }
      for (const z of [-32,-16,0,16,32]) arrow(c,center + 1.48 * side,z,-side * pi / 2)
      for (let z = -30; z <= 30; z += 15) {
        const x = center + side * 2.52
        box(dark,x,-.54,z,.42,.21,2.52)
        box('#fffbd9',x,-.53,z,.29,.28,2.27,0,'light')
      }
    }
  }
  for (const z of [-43,43]) {
    for (const x of [-16.5,0,16.5]) {
      arrow(c,x,z + 2,0)
      arrow(c,x,z - 2,pi)
    }
    for (let x = -33; x < 33; x += 3) stripe(c,yellow,x,z,1.5,.14)
  }
}

function structure(group) {
  const { box, flush } = primitives(group)
  decal(group,2048,3252,68,108,c => parking(c,box),0,floorY,0,0,true)
  function wall(x,z,w,d) {
    box('#cbd6da',x,(floorY+head)/2,z,w,GARAGE_CLEAR+head,d)
    const dx = x ? -Math.sign(x) : 0, dz = x ? 0 : -Math.sign(z)
    box('#2470a1',x+dx*.05,-2.28,z+dz*.05,w,.62,d)
    box(dark,x+dx*.06,-4.27,z+dz*.06,w,.63,d)
    box(yellow,x+dx*.09,-3.92,z+dz*.09,w,.12,d)
  }
  for (const s of [-1,1]) wall(0,s * 53.78,68,.44)
  wall(33.78,0,.44,107.12)
  wall(-33.78,-7.53,.44,92.06)
  wall(-33.78,50.53,.44,6.06)
  for (let j = -1; j <= 1; j++) {
    for (let k = -5; k <= 5; k++) {
      const x = j * 16.5, z = k * 7.65
      box('#e1e6e6',x,(floorY+head)/2,z,.65,GARAGE_CLEAR+head,.65)
      box(colors[j+1],x,-1.4,z,.68,1.52,.68)
      box(dark,x,-3.88,z,.82,1.44,.82)
      for (let i = 0; i < 3; i++) box(yellow,x,-4.35+i*.46,z,.85,.25,.85)
    }
  }
  flush()
}

function retainingWalls(group, x, length, top, bottom) {
  const { box,flush } = primitives(group)
  for (const s of [-1,1]) {
    const z = 43 + s * 4.33
    box('#b6c5ce',x,(top+bottom-.17)/2,z,length,top-bottom-.17,.34)
    box(dark,x,top-.097,z,length,.18,.36)
    for (let i = .68; i < length; i += 1.3) box(yellow,x-length/2+i,top-.095,z,.63,.19,.38)
  }
  flush()
}

function entrance(group) {
  const { box, flush } = primitives(group)
  const slope = Math.atan2(exitY - .13,45)
  const length = Math.hypot(45,exitY - .13)
  decal(group,1536,320,length,9,c => {
    stripe(c,'#606f7c',0,0,length,9)
    for (let x = -22; x < 22.5; x += .7) stripe(c,'#71828f',x,0,.097,8.55)
    for (const s of [-1,1]) {
      stripe(c,white,0,3.87 * s,length,.14)
      stripe(c,yellow,0,.105 * s,length,.115)
      for (const x of [-16,-3,11]) arrow(c,x,s * 2,s < 0 ? pi : 0)
    }
  },-56.5,(exitY+.13)/2,43,0,true,slope)
  for (const s of [-1,1]) {
    const z = 43 + 4.31 * s
    box('#205380',-77.1,2.21,z,.84,4.16,.5)
    box(white,-77.1,1.12,z,.9,1.29,.55)
    for (let i = 0; i < 3; i++) box(yellow,-77.1,.65+i*.42,z,.93,.22,.56)
    const signZ = 43 + s * 5.86
    box('#405569',-78,1.62,signZ,.2,3.1,.2)
    box('#1458b4',-78,3.15,signZ,.23,2.09,2.09)
    for (const side of [-1,1]) {
      decal(group,256,256,2.12,2.12,c => {
        stripe(c,white,0,0,2.12,2.12)
        stripe(c,'#125bbf',0,0,1.94,1.94)
        c.fillStyle = white
        c.font = 'bold 1.83px Arial'
        c.fillText('P',0,.09)
      },-78 + side*.13,3.15,signZ,side*pi/2)
    }
  }
  box('#134b8e',-77.1,4.78,43,3.48,1.36,9.81)
  box('#fff5ce',-77.1,4.08,43,3.32,.13,8,0,'light')
  for (const side of [-1,1]) {
    decal(group,1024,144,9.8,1.36,c => {
      stripe(c,'#124687',0,0,9.8,1.36)
      c.font = 'bold .8px "Microsoft YaHei",sans-serif'
      c.fillStyle = white
      c.fillText(side < 0 ? '出口  ↑' : '入口  ↑',-2.27,0)
      stripe(c,'#089070',2.32,0,4.5,1.14)
      c.fillStyle = white
      c.fillText(side < 0 ? '↓  入口' : '↓  出口',2.27,0)
    },-77.1+side*1.75,4.78,43,side*pi/2)
  }
  decal(group,1024,360,9.8,3.48,c => {
    stripe(c,white,0,0,9.8,3.48)
    stripe(c,'#1457aa',0,0,9.53,3.2)
    c.fillStyle = white
    c.font = 'bold 1.3px "Microsoft YaHei",sans-serif'
    c.fillText('P   地下车库',0,0)
  },-77.1,5.48,43,-pi/2,true)
  flush()
}

export function garage() {
  const group = new T.Group(), interior = new T.Group()
  group.name = 'garage'
  interior.name = 'garageInterior'
  interior.position.y = fieldY
  structure(interior)
  // The running surface is single-sided. Give the underground aisle its
  // own soffit and short entrance tunnel, hidden only in the cutaway.
  const roof=new T.Group()
  roof.name='garageRoof'
  const {box,flush}=primitives(roof)
  box('#c9d2d9',0,.18,0,68,.36,108)
  box('#c9d2d9',-39.35,.18,43,10.8,.36,9)
  for(let i=-6;i<=6;i++){
    const z=i*7.65
    box('#b5c1c7',0,-.15,z,67.6,.30,.41)
  }
  for(let i=-1;i<=1;i++)box('#adbfc8',i*16.5,-.16,0,.56,.32,107.6)
  for(const x of [-24.75,-8.25,8.25,24.75])for(let i=-2;i<=2;i++)
    box('#48596b',x,-.21,i*15,.126,.42,.116)
  flush()
  interior.add(roof)
  retainingWalls(interior,-39.5,11,head-.15,floorY)
  group.add(interior)
  retainingWalls(group,-62,34,.5,exitY)
  entrance(group)
  return group
}
