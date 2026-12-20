// node checks/roam-arch.mjs
// The Fenghua cross wing must remain occupied above the through passage.
import {WALK_SPEED,RUN_SPEED} from '../src/walk-speeds.js'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {root,submit,onMap} from '../src/shapes.js'
import {court} from '../src/residence-layout.js'
import {landscape} from '../src/terrain.js'
import {buildings} from '../src/buildings.js'
import {landmarks} from '../src/landmarks.js'
import {createWalkWorld} from '../src/walk-world.js'

const nop=()=>{}
const ctx=new Proxy({createLinearGradient:()=>({addColorStop:nop})},{get:(o,k)=>o[k]??nop})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
landscape()
buildings()
landmarks()
submit()
const world=createWalkWorld(root)
const site=onMap(...court)
const at=(x,z,y=0)=>new Vector3(x,y,z).applyMatrix4(site)
const height=at(0,0).y
for(const x of [-3.9,0,3.9]){
 const p=at(x,-44)
 assert(!world.blocked(p.x,p.z,height+.18,height+2.81),'Blocked under the Fenghua cross wing')
 assert(world.blocked(p.x,p.z,height+3,height+4),'Missing floor above the opening')
 const eye=at(x,-33,1.64),look=at(x,-57,1.64)
 const ray=new Raycaster(eye,look.sub(eye).normalize(),0,24)
 assert.equal(ray.intersectObject(root,true).length,0,'Panel left across the passage')
}
for(const x of [-5,5]){
 const p=at(x,-44)
 assert(world.blocked(p.x,p.z,height+.2,height+2.15),'Missing side support')
}
let runs=0
for(const x of [-1,0,1])for(const speed of [WALK_SPEED,RUN_SPEED])for(const hz of [25,60])for(const reverse of [false,true]){
 // The aviation dormitory entrance opens sideways. Stay on its approach
 // until the turn to the three entrance steps.
 const route=[at(x,-14,.06),at(x,-55,.095),at(.65,-60.85,.095),at(.65,-72.75,.095),at(-2.05,-72.75,.486)]
 if(reverse)route.reverse()
 const start=route[0],p=world.spawn(start.x,start.z,start.y)
 assert(p,'Blocked at route start')
 for(let i=1;i<route.length;i++){
  const a=route[i-1],b=route[i],dx=b.x-a.x,dz=b.z-a.z
  const frames=Math.ceil(Math.hypot(dx,dz)*hz/speed)
  for(let j=1;j<=frames;j++){
   world.step(p,dx/frames,dz/frames,1/hz)
   assert(p.grounded,'Lost ground contact')
   assert(Math.hypot(p.x-a.x-dx*j/frames,p.z-a.z-dz*j/frames)<.015,'Blocked by wall, planting or glazing')
   if(i!==(reverse?1:route.length-1))assert(p.y>=height+.055&&p.y<height+.102,'Missing paving')
  }
  assert(Math.abs(p.y-b.y)<.015,'Unexpected level at landing')
 }
 runs++
}
console.log(runs,'walks from the Fenghua court through the cross wing to the aviation dorm entrance and back OK')

// Check the geometry actually used for collisions. The entrance opening is
// clear between the projecting semicircles and each shutter stops the walker.
for(const x of [-4,0,4]){
 const p=at(x,57,.06),q=at(x,35,.06),body=world.spawn(p.x,p.z,p.y)
 for(let i=0;i<110;i++)world.step(body,(q.x-p.x)/110,(q.z-p.z)/110,1/60)
 assert(Math.hypot(body.x-q.x,body.z-q.z)<.04,'Narrowed avenue at '+x)
}
for(const s of [-1,1]){
 const shutter=at(s*9.34,41.25),board=at(s*8.19,47.73)
 const name=s===1?'静以修身':'俭以养德'
 for(const [suffix,z] of [['',45.4],['展板',47.73]]){
   const panel=root.getObjectByName(name+suffix)
   const local=site.clone().invert().multiply(panel.matrixWorld)
   assert(Math.abs(local.elements[14]-z)<.001&&s*local.elements[8]<-.999,'Wrong facade '+name+suffix)
 }
 const oldBoard=at(s*13.38,52.46)
 assert(!world.blocked(oldBoard.x,oldBoard.z,height+.35,height+1.7),'Old poster blocks front pavement')
 for(const p of [shutter,board])assert(world.blocked(p.x,p.z,height+.4,height+1.72))
}
const frames=root.children.filter(o=>o.name==='风华苑 · 弧梯三角斜柱')
assert.equal(frames.length,4)
let climbs=0
for(const frame of frames){
 const pt=(x,y,z)=>new Vector3(x,y,z).applyMatrix4(frame.matrixWorld)
 for(const s of [-1,1]){
  for(const t of [.02,.2,.44,.65,.94]){
   const p=pt(s*11.2*(1-t),16.12*t,7.4-5.2*t)
   // A custom mesh has surface collisions. Probe the external face, not
   // the empty interior of its closed shell.
   const normal=new Vector3(0,0,1).transformDirection(frame.matrixWorld)
   const ray=new Raycaster(p.clone().addScaledVector(normal,1.4),normal.negate(),0,2.8)
   const hits=ray.intersectObject(frame)
   assert(hits.length>=2,'Break in the diagonal')
   const face=hits[0].point
   assert(world.blocked(face.x,face.z,p.y-.12,p.y+.12),'Missing contact on sloped face')
  }
 }
 for(const speed of [WALK_SPEED,RUN_SPEED])for(const reverse of [false,true]){
  const route=[pt(-7.6,.06,1.37),pt(7.6,3.4,1.37),pt(7.6,3.4,3.63),pt(-7.6,6.8,3.63)]
  if(reverse)route.reverse()
  const p=world.spawn(route[0].x,route[0].z,route[0].y)
  assert(p,'No landing')
  for(const b of route.slice(1)){
   const x=b.x-p.x,z=b.z-p.z,n=Math.ceil(Math.hypot(x,z)*60/speed)
   for(let i=0;i<n;i++){
    world.step(p,x/n,z/n,1/60)
    assert(p.grounded,'Step lost contact')
   }
   assert(Math.hypot(p.x-b.x,p.y-b.y,p.z-b.z)<.09,'Unexpected stair landing '+JSON.stringify([p,b]))
  }
  climbs++
 }
}
console.log(climbs,'two-flight walks, 8 raking columns, entrance shutters and display cases OK')
