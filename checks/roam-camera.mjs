// node checks/roam-camera.mjs
// Exercise the same scene meshes as the walking controller, without WebGL.
import assert from 'node:assert/strict'
import {Vector3,Raycaster,PerspectiveCamera} from 'three'
import {roamRenderer} from '../src/roam-render.js'
import {walkStarts} from '../src/walk-starts.js'
import {X,Z,rad} from '../src/places.js' 
import {root,submit,onMap} from '../src/shapes.js'
import {landscape} from '../src/terrain.js'
import {buildings} from '../src/buildings.js'
import {landmarks} from '../src/landmarks.js'
import {createWalkWorld} from '../src/walk-world.js'
import {groundFrame as field} from '../src/deck.js'
import {APRON,GARAGE_FLOOR,GARAGE_CLEAR} from '../src/sports-levels.js'

const nop=()=>{},gradient=()=>({addColorStop:nop})
const context=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??nop})
globalThis.document={createElement:()=>({getContext:()=>context})}
landscape()
buildings()
landmarks()
submit()
const world=createWalkWorld(root)
const pad=.18,chest=1.35,down=[0,-1,0],up=[0,1,0],forward=[0,0,1]
let checks=0
function check(label,frame,start,back,expected,limit=4.5,tolerance=.015){
 const p=new Vector3(...start).applyMatrix4(frame)
 const d=new Vector3(...back).transformDirection(frame)
 const length=world.cameraDistance(p.x,p.y,p.z,d.x,d.y,d.z,limit)
 assert(length>=0&&length<=limit,label+' invalid distance '+length)
 assert(Math.abs(length-expected)<tolerance,label+' expected '+expected+' m, got '+length+' m')
 checks++
}

const gate=onMap(253,1737,14)
check('gate wall',gate,[0,chest,-4],forward,4-.71-pad)
check('against wall',gate,[0,chest,-1.08],forward,1.08-.71-pad)
check('overlap at origin',gate,[0,chest,-.825],forward,0)
check('shorter arm',gate,[0,chest,-4],forward,2,2)
check('through gate opening',gate,[15.3,chest,-4],forward,4.5)

const top=[0,APRON+chest,43]
check('sky',field,top,up,4.5)
check('deck from above',field,top,down,chest-pad)
check('oblique pitch',field,top,[Math.sqrt(.75),-.5,0],2*(chest-pad))
// The centre line clears the top rail, but the near plane still grazes it.
check('thin rail edge',field,[-44,APRON+1.24,12],[-1,0,0],3.42-.039-pad)

const aisle=[0,GARAGE_FLOOR+chest,43]
check('garage floor below terrain cut',field,aisle,down,chest-pad)
check('clear aisle',field,aisle,[1,0,0],4.5)
check('garage ceiling',field,[7,aisle[1],43],up,GARAGE_CLEAR-chest-pad)
check('lower beam',field,aisle,up,GARAGE_CLEAR-chest-.32-pad)
const ramp=.13+(GARAGE_FLOOR-.13)*26/45
check('sloped ramp',field,[-53,ramp+chest,43],down,chest-pad)

// Compare a raw hillside triangle with Three's independent mesh intersection.
const hill=onMap(554,593),start=[0,chest,0]
const ray=new Raycaster(new Vector3(...start).applyMatrix4(hill),new Vector3(...down))
const ground=root.children.find(o=>o.userData.campusGround)
const hit=ray.intersectObject(ground,false)[0]
assert(hit,'Missing hillside')
check('hillside',hill,start,down,hit.distance-pad,4.5,.04)
console.log(checks,'camera sweeps passed across the gate, hillside, field and garage')

// Culling modifies draw buffers only. Rotate back towards the garage door,
// return to the aerial map and compare the full instance data byte for byte.
const saved=[],before=ground.geometry.index.array.slice()
root.traverse(o=>{
 if(o.isInstancedMesh)saved.push([o,o.count,o.instanceMatrix.array.slice(),o.instanceColor?.array.slice()])
})
const layer=root.children.find(o=>o.userData.layer==='leaves')
layer.visible=false
const render=roamRenderer(root),cam=new PerspectiveCamera(68,1.6,.07,1300)
for(const start of walkStarts){
 cam.position.set(X(start.u),start.y+1.64,Z(start.v))
 cam.rotation.set(start.pitch*rad,start.yaw*rad,0,'YXZ')
 render.update(cam)
 assert.equal(ground.visible,start.id!=='garage')
 assert(!layer.visible)
 assert(world.spawn(cam.position.x,cam.position.z,start.y))
}
cam.lookAt(new Vector3(-34,.8,43).applyMatrix4(field))
render.update(cam)
assert(ground.visible,'Campus hidden through garage doorway')
assert(!layer.visible)
cam.rotateY(Math.PI)
render.update(cam)
assert(!ground.visible)
render.restore()
assert(ground.visible&&!layer.visible)
assert.deepEqual(ground.geometry.index.array,before)
for(const [o,count,mat,color] of saved){
 assert.equal(o.count,count)
 assert.deepEqual(o.instanceMatrix.array,mat)
 assert.deepEqual(o.instanceColor?.array,color)
}
console.log('Garage visibility, '+walkStarts.length+' visible levels and complete map restoration OK')
