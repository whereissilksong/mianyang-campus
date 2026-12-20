// node checks/roam-hui.mjs
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {root,submit,anchor} from '../src/shapes.js'
import {X,Z} from '../src/places.js'
import {landscape} from '../src/terrain.js'
import {buildings} from '../src/buildings.js'
import {landmarks} from '../src/landmarks.js'
import {office,huiStair,ridgePaving,portal} from '../src/academic-layout.js'
import {createWalkWorld} from '../src/walk-world.js'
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
const toWorld=([u,v,a])=>{
 const m=anchor(X(u),0,Z(v),a)
 return (x,z)=>new Vector3(x,0,z).applyMatrix4(m)
}
const local=toWorld(office),ming=toWorld(portal)
const {head,foot,steps,inner,outer,half,doorZ}=huiStair
assert(foot-head>18,'通慧楼长阶长度')
let solids=0,runs=0
function checkFill({x,z},y){
 for(let h=.1;h<y-.1;h+=.3){
  assert(world.blocked(x,z,h,h+.04),'悬空基础 '+JSON.stringify({x,z,h}))
  solids++
 }
}
world.setLeaves(false)
for(let j=0;j<steps;j++){
 const z=head+(j+.5)*(foot-head)/steps
 const top=ridgePaving-(j+1)*(ridgePaving-APRON)/(steps+1)
 for(const x of [0,inner+.35,(inner+outer)/2,outer-.35,outer+.7,half-.48]){
  for(const s of [-1,1])checkFill(local(s*x,z),top)
 }
}
for(let j=0;j<10;j++)checkFill(ming(0,14+(j+.5)*.353277),10.49-j*.15)
world.setLeaves(true)
function run(x,z0,z1,y0,y1,speed){
 const a=local(x,z0),b=local(x,z1),p=world.spawn(a.x,a.z,y0)
 assert(p,'通慧楼起点受阻 '+JSON.stringify({x,z0,y0}))
 const dt=1/60,n=Math.ceil(Math.abs(z1-z0)/speed/dt)
 for(let j=0;j<n;j++){
  const last=p.y
  world.step(p,(b.x-a.x)/n,(b.z-a.z)/n,dt)
  assert(p.grounded&&Math.abs(p.y-last)<.18,'台阶断层 '+JSON.stringify({x,z0,j,last,p}))
 }
 assert(Math.hypot(p.x-b.x,p.z-b.z)<.02&&Math.abs(p.y-y1)<.05,'行走受阻 '+JSON.stringify({x,z0,z1,p,b}))
 runs++
}
for(const s of [-1,1]){
 // Forecourt and two closed roll-up doors. Both doors have a usable apron.
 const on=local(s*half,doorZ),off=local(s*(half+1),doorZ)
 assert(world.blocked(on.x,on.z,APRON+.2,APRON+1.7),'卷帘门未封闭')
 assert(world.spawn(off.x,off.z,APRON),'杂物间门前受阻')
 for(const speed of [WALK_SPEED,RUN_SPEED]){
  for(const lane of [inner+.5,4.5,outer-.5]){
   run(s*lane,43,14,APRON,ridgePaving,speed)
   run(s*lane,14,43,ridgePaving,APRON,speed)
  }
  run(s*(half+1.6),foot+2,doorZ,APRON,APRON,speed)
  run(s*(half+1.6),doorZ,foot+2,APRON,APRON,speed)
 }
}
console.log('通慧楼两列台阶、两侧杂物间',runs,'次双向通行，通慧楼及铭志楼',solids,'处实体基础检查通过')
