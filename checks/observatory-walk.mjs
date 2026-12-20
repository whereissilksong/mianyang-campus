import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {anchor,root,submit} from '../src/shapes.js'
import {landscape} from '../src/terrain.js'
import {buildings} from '../src/buildings.js'
import {landmarks} from '../src/landmarks.js'
import {elbow,ridgeBase} from '../src/academic-layout.js'
import {towerEntry,towerTop} from '../src/observatory-tower.js'
import {X,Z} from '../src/places.js'
import {createWalkWorld} from '../src/walk-world.js'
import {WALK_SPEED,RUN_SPEED} from '../src/walk-speeds.js'

const nop=()=>{},gradient=()=>({addColorStop:nop})
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??nop})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
landscape();buildings();landmarks();submit()
const world=createWalkWorld(root)
const frame=anchor(0,0,.85,0,anchor(X(elbow[0]),ridgeBase,Z(elbow[1]),elbow[2]))
const inverse=frame.clone().invert()
const point=(x,z,y=.16)=>new Vector3(x,y,z).applyMatrix4(frame)
const spawn=s=>new Vector3(X(s.u),s.y,Z(s.v))
const toLocal=p=>new Vector3().copy(p).applyMatrix4(inverse).toArray().map(x=>+x.toFixed(3))
let frames=0,walks=0,max=0
function walk(points,speed){
 const a=points[0],p=world.spawn(a.x,a.z,a.y)
 assert(p,'spawn blocked '+toLocal(a))
 for(const target of points.slice(1)){
  const dx=target.x-p.x,dz=target.z-p.z,n=Math.ceil(Math.hypot(dx,dz)*60/speed)
  for(let j=0;j<n;j++){
   const y=p.y
   world.step(p,dx/n,dz/n,1/60)
   frames++;max=Math.max(max,Math.abs(y-p.y))
   assert(Math.abs(y-p.y)<.21,'drop '+toLocal(p))
   assert(p.grounded,'airborne '+toLocal(p))
   assert(!world.blocked(p.x,p.z,p.y+.322,p.y+1.775),'collision '+toLocal(p))
  }
  assert(Math.hypot(target.x-p.x,target.z-p.z)<.022&&Math.abs(p.y-target.y)<.044,
   'blocked near '+toLocal(p)+' toward '+toLocal(target))
 }
 walks++
}
for(const speed of [WALK_SPEED,RUN_SPEED]){
 for(const offset of [0,-.38,.38]){
  const x=2.94+offset,z1=1.2+offset,z2=3.01+offset
  const route=[spawn(towerEntry),point(offset,5.82),point(-x,5.82)]
  for(let i=0;i<6;i++){
   const y=.16+3.56*i,h=i===5?19.4:y+1.78,t=i===5?21.74:y+3.56
   route.push(point(-x,z1,y),point(x,z1,h),point(x,z2,h),point(i===5?-2.43:-x,z2,t))
  }
  route.push(spawn(towerTop),point(0,1.58,21.74))
  walk(route,speed);walk(route.reverse(),speed)
 }
}
console.log('Observatory: entry, 6 storeys, 12 returning flights, dome and eyepiece',{walks,frames,maxStep:+max.toFixed(3)})