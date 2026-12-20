// node checks/roam-library.mjs
// Test both directions with the same source meshes and collision solver as
// the live walker, including the non-parallel library and stand grids.
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {root,submit,anchor} from '../src/shapes.js'
import {X,Z} from '../src/places.js'
import {landscape} from '../src/terrain.js'
import {buildings} from '../src/buildings.js'
import {landmarks} from '../src/landmarks.js'
import {office,ridgePaving} from '../src/academic-layout.js'
import {groundFrame} from '../src/deck.js'
import {courtLanding} from '../src/academic.js'
import {createWalkWorld} from '../src/walk-world.js'
import {walkStarts} from '../src/walk-starts.js'
import {WALK_SPEED,RUN_SPEED} from '../src/walk-speeds.js'
import {APRON} from '../src/sports-levels.js'

const nop=()=>{},gradient=()=>({addColorStop:nop})
const context=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??nop})
globalThis.document={createElement:()=>({getContext:()=>context})}
landscape()
buildings()
landmarks()
submit()
const world=createWalkWorld(root)
const guide=anchor(X(office[0]),0,Z(office[1]),office[2])
const patio=(x,z)=>new Vector3(x,ridgePaving,z).applyMatrix4(guide)
const {side,foot,lower,back,top,narrow,wide,widen,libraryTop}=courtLanding
const field=(x,y,lane=narrow/2)=>new Vector3(x,y,side-lane).applyMatrix4(groundFrame)
const middle=(ridgePaving+APRON)/2
const here=walkStarts.find(p=>p.id==='yuanzhi')
const spawn=new Vector3(X(here.u),here.y,Z(here.v))
assert(Math.abs(here.y-ridgePaving)<.01,'远志楼漫游出生高度')
function follow(route,speed){
 const start=route[0],p=world.spawn(start.x,start.z,start.y)
 assert(p,'起点受阻 '+JSON.stringify(start))
 for(let i=1;i<route.length;i++){
  const a=route[i-1],b=route[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)
  const n=Math.ceil(len/speed*60)
  for(let j=0;j<n;j++){
   const prev=p.y
   world.step(p,dx/n,dz/n,len/n/speed)
   assert(p.grounded&&Math.abs(p.y-prev)<.24,'台阶断层 '+JSON.stringify(p))
   if(a.y===b.y)assert(Math.abs(p.y-a.y)<.054,'平面高差 '+JSON.stringify(p))
  }
  assert(Math.hypot(b.x-p.x,b.z-p.z)<.02&&Math.abs(b.y-p.y)<.036,
    '路段 '+i+' 通行受阻 '+JSON.stringify({a,b,p}))
 }
}
let runs=0
// Turn left at the half landing. This opening used to be a retaining
// wall. Test both sides of the new flight as well as its centre line.
for(const x of [lower+.57,(lower+widen)/2,widen-.57]){
 const route=[field(foot-2,APRON),field(x,middle),field(x,middle,wide-.4),
   field(x,ridgePaving,libraryTop+.5),patio(66,11.92),patio(61,12.52)]
 for(const speed of [WALK_SPEED,RUN_SPEED]){
  follow(route,speed)
  follow(route.slice().reverse(),speed)
  runs+=2
 }
}
for(const lane of [1.25,narrow/2,narrow-1.25]){
 const approach=[field(foot-7,APRON,lane),field(foot-.4,APRON,lane),
  field(lower+.5,middle,lane),field(back-.5,middle,lane),
  field(top+.4,ridgePaving,lane),field(top+5,ridgePaving,lane)]
 for(const route of [
  [...approach,patio(84,-17.3),spawn,patio(135,-17.3)],
  [...approach,patio(78,-6),patio(78,9.5),patio(70.15,9.66),patio(69.5,12.7),patio(64,12.7)],
  // Continue along the open path behind the stand.
  [...approach,patio(89,-1),patio(140,-1)]
 ]){
  for(const speed of [WALK_SPEED,RUN_SPEED]){
   follow(route,speed)
   follow(route.slice().reverse(),speed)
   runs+=2
  }
 }
}
console.log('逸夫楼、远志楼、看台路段双向通行',runs,'次，操场、平台、庭院标高',APRON,middle,ridgePaving)
