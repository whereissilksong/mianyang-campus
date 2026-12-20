// node checks/arts-walk.mjs
// One continuous trip from the promenade, through every room of 六艺苑
// and back. Use the real campus and collider index, including adjacent wings.
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {root,submit} from '../src/shapes.js'
import {landscape} from '../src/terrain.js'
import {buildings} from '../src/buildings.js'
import {landmarks} from '../src/landmarks.js'
import {createWalkWorld} from '../src/walk-world.js'
import {wings} from '../src/school-floors.js'

const nop=()=>{},gradient=()=>({addColorStop:nop})
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??nop})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
landscape();buildings();landmarks();submit()
const world=createWalkWorld(root),wing=wings.find(w=>w.id==='art')
assert(wing,'missing 六艺苑')
assert.equal(wing.n,4)
const {g,inv,x,y0,pitch,turn,rooms}=wing
const floors=Array.from({length:wing.n},(_,j)=>rooms.filter(r=>r.j===j).sort((a,b)=>a.cx-b.cx))
assert.deepEqual(floors.map(f=>f.length),[2,8,8,8],'rooms per floor')
const point=(x,z,j=0)=>new Vector3(x,y0+j*pitch,z).applyMatrix4(g)
const local=p=>new Vector3(p.x,p.y,p.z).applyMatrix4(inv)
const position=p=>local(p).toArray().map(x=>x.toFixed(3)).join(', ')
const entry=point(0,17.73),startHeight=world.floor(entry.x,entry.z,entry.y+.32)
const p=world.spawn(entry.x,entry.z,startHeight)
assert(p,'blocked outside entrance')
let frames=0,stairs=0,visited=0,maxStep=0,label='entry'
function walk(to,speed){
 const dx=to.x-p.x,dz=to.z-p.z,n=Math.ceil(60*Math.hypot(dx,dz)/speed)
 for(let i=0;i<n;i++){
  const y=p.y
  world.step(p,dx/n,dz/n,1/60)
  maxStep=Math.max(maxStep,Math.abs(p.y-y));frames++
  if(!p.grounded||Math.abs(p.y-y)>.321)assert.fail(label+' lost floor at '+position(p))
  if(world.blocked(p.x,p.z,p.y+.322,p.y+1.775))assert.fail(label+' penetration at '+position(p))
 }
 assert(Math.hypot(p.x-to.x,p.z-to.z)<.035,label+' blocked at '+position(p)+' toward '+position(to))
}
function landing(j){
 assert(Math.abs(local(p).y-(y0+j*pitch))<.041,label+' expected floor '+(j+1)+' at '+position(p))
}
function changeFloor(j,direction,speed){
 label=(j+1)+'F to '+(j+direction+1)+'F'
 const a=x-direction*1.05,b=x+direction*1.05
 walk(point(a,0),speed)
 walk(point(a,turn-.85),speed)
 walk(point(b,turn-.85),speed)
 walk(point(b,0),speed)
 landing(j+direction)
 stairs++
}
walk(point(0,0),2.85)
landing(0)
for(const [j,level] of floors.entries()){
 for(const room of level){
  label=(j+1)+'F '+room.kind+' at x='+room.cx.toFixed(3)
  const at=(z,x=0)=>new Vector3(x,0,z).applyMatrix4(room.matrix)
  const door=room.model.d/2
  const path=[point(j?room.cx:0,0,j),at(door+.675),at(door-.8)]
  if(room.kind==='metal'){
   // Visit each side of all three benches, then return to the same door.
   for(const lane of [-5.29,-1.8,1.8,5.29])path.push(at(3.6,lane),at(-3.59,lane),at(3.6,lane))
   const seats=room.model.bounds.filter(([,y,,w,h])=>y===.262&&h===.53&&w===.392)
   assert.equal(seats.length,30,'five stools per bench side')
   for(const [x,,z] of seats){
    const seat=at(z,x)
    assert(world.blocked(seat.x,seat.z,seat.y+.33,seat.y+.49),'stool collision missing')
   }
  }
  else path.push(at(0))
  for(const target of path)walk(target,2.85)
  landing(j)
  for(const target of path.slice(0,-1).reverse())walk(target,5.7)
  landing(j)
  visited++
 }
 if(j+1<wing.n)changeFloor(j,1,2.85)
}
for(let j=wing.n-1;j>0;j--)changeFloor(j,-1,5.7)
label='exit'
walk(point(0,0),5.7);walk(entry,5.7)
assert(Math.abs(p.y-startHeight)<.035,'did not return to the same elevation')
assert.equal(visited,rooms.length)
assert.equal(rooms.filter(r=>r.kind==='metal').length,3)
assert(rooms.filter(r=>r.j===2).every(r=>r.kind==='music'))
assert(rooms.find(r=>r.kind==='history').cx<0)
assert.equal(stairs,6)
console.log({building:'六艺苑',visited,stairs,frames,maxStep:+maxStep.toFixed(3)})
