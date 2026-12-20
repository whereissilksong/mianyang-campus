// Run with node checks/roam-stands.mjs. Only the canvas paint is stubbed.
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {root,submit,anchor,onMap} from '../src/shapes.js'
import {landscape} from '../src/terrain.js'
import {buildings} from '../src/buildings.js'
import {landmarks} from '../src/landmarks.js'
import {createWalkWorld} from '../src/walk-world.js'
import {speakerStarts} from '../src/rostrum.js'
import {X,Z,rad} from '../src/places.js'
import {DECK} from '../src/deck.js'
import {ridgePaving} from '../src/academic-layout.js'
import {WALK_SPEED,RUN_SPEED} from '../src/walk-speeds.js'

const nop=()=>{}, gradient=()=>({addColorStop:nop})
const context=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??nop})
globalThis.document={createElement:()=>({getContext:()=>context})}
landscape()
buildings()
landmarks()
submit()
root.updateMatrixWorld(true)
const world=createWalkWorld(root)
const first=anchor(52,0,0,90,onMap(526,1714,13,DECK))
const upper=anchor(45.5,0,0,90,onMap(449,181,-104))
let count=0, failures=0
function route(name,frame,...points){
 const back=frame.clone().invert()
 const local=p=>new Vector3(p.x,p.y,p.z).applyMatrix4(back).toArray().map(c=>c.toFixed(2)).join(', ')
 const path=points.map(v=>new Vector3(...v).applyMatrix4(frame))
 for(const speed of [WALK_SPEED,RUN_SPEED])for(const reverse of [false,true]){
  const run=reverse?path.slice().reverse():path
  const start=run[0],p=world.spawn(start.x,start.z,start.y)
  try{
   assert(p,'Could not spawn')
   for(let i=0;i<run.length;i++){
    const a=run[i-1]||start,b=run[i],dx=b.x-a.x,dz=b.z-a.z
    const n=Math.ceil(Math.hypot(dx,dz)*60/speed)
    for(let j=1;j<=n;j++){
     const y=p.y
     world.step(p,dx/n,dz/n,1/60,false)
     assert(p.grounded&&Math.abs(p.y-y)<.36,'lost footing at '+local(p))
     assert(Math.hypot(p.x-a.x-j*dx/n,p.z-a.z-j*dz/n)<.12,'blocked at '+local(p)+' toward '+local(b))
    }
    assert(Math.abs(p.y-b.y)<.13,'wrong height at '+local(p)+' expected '+local(b))
   }
   count++
  }catch(error){
   console.error(name,speed,reverse?'reverse':'out',error.message)
   failures++
   return
  }
 }
}

// No jumps, intermediate respawns or forced elevations on these paths.
for(const side of [-1,1]){
 for(const x of [-51.6,-25.8,0]){
  const foot=x+side*6.85,h=ridgePaving-DECK
  route('teaching court '+x+' side '+side,first,[foot,h,-13],[foot,h,-10.4],[x,6.99,-10.4],[x,6.99,-7.6])
 }
 for(const head of [12.7,62.27]){
  const foot=side*(head-7.4),landing=side*(head+1),lane=side*(head===12.7?13:64)
  route('main approach '+side*head,first,[foot,.1,8],[foot,.1,5.48],[landing,3.39,5.48],
   [landing,3.39,3.53],[lane,3.39,3.53],[lane,6.99,-7.6])
 }
 const x=side*55.875, lane=side*15
 route('hill approach '+side,upper,[side*44,.14,13],[side*58.6,0,8.5],
  [side*58.6,0,-3.3],[x,.14,-3.3],[x,3.39,5.12],[lane,3.39,5.12],[lane,6.99,-7.6])
 for(let i=1;i<3;i++){
  const x=side*(13+i*51.5/3)
  route('main aisle '+x,first,[x,3.39,3.54],[x,6.99,-7.55])
 }
 for(let i=1;i<=4;i++){
  const x=side*(i===4?54.31:15+i*39.75/4)
  route('hill aisle '+x,upper,[x,3.39,3.54],[x,6.99,-7.55])
 }
}
route('full courtyard to track',first,[-32.65,ridgePaving-DECK,-13],[-32.65,ridgePaving-DECK,-10.4],
 [-25.8,6.99,-10.4],[-25.8,6.99,-7.6],[-13,6.99,-7.6],[-13,3.39,3.53],
 [-13.7,3.39,3.53],[-13.7,3.39,5.48],[-5.3,.1,5.48],[-5.3,.1,13])
// Reach either lectern from the front and rear. Walk all four combinations
// without jumping and check the crux at the two narrow sides of the stage.
for(const [id,frame] of [['stand1',first],['stand2',upper]]){
 const main=id==='stand1',front=main?3.53:5.12
 for(const s of [-1,1]){
  const x=s*2.09,aisle=s*(main?13:15)
  const speaker=[[x,4.83,-.41],[0,4.848,-.41],[0,4.848,.18]]
  route(id+' gallery to lectern '+s,frame,[aisle,3.39,front],[x,3.39,front],...speaker)
  route(id+' back to lectern '+s,frame,[aisle,6.99,-7.6],[x,6.99,-7.6],...speaker)
 }
 const mark=speakerStarts[id]
 const p=world.spawn(X(mark.u),Z(mark.v),mark.y)
 assert(p&&Math.abs(p.y-mark.y)<.035,id+' podium start')
 const forward=new Vector3(-Math.sin(mark.yaw*rad),0,-Math.cos(mark.yaw*rad))
 assert(forward.dot(new Vector3(0,0,1).transformDirection(frame))>.9999,id+' faces the field')
 for(let i=0;i<25;i++)world.step(p,forward.x*.19,forward.z*.19,1/60,false)
 const q=new Vector3(p.x,p.y,p.z).applyMatrix4(frame.clone().invert())
 assert(q.z>.48&&q.z<.84,id+' should stop at the lectern, z='+q.z)
}
assert.equal(root.children.filter(m=>m.name==='四川省绵阳中学校徽').length,2)
console.log(count+' stair trips passed, '+failures+' routes failed')
assert.equal(failures,0)
