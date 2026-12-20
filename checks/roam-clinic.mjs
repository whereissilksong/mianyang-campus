// node checks/roam-clinic.mjs
import assert from 'node:assert/strict'
import {landscape} from '../src/terrain.js'
import {buildings} from '../src/buildings.js'
import {landmarks} from '../src/landmarks.js'
import {root,submit} from '../src/shapes.js'
import {X,Z} from '../src/places.js'
import {elevation} from '../src/hill.js'
import {academicLayout,clinicGable,clinicLength,offset} from '../src/academic-layout.js'
import {createWalkWorld} from '../src/walk-world.js'
import {WALK_SPEED,RUN_SPEED} from '../src/walk-speeds.js'

const noop=()=>{},gradient=()=>({addColorStop:noop})
const context=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??noop})
globalThis.document={createElement:()=>({getContext:()=>context})}
landscape();buildings();landmarks();submit();root.updateMatrixWorld(true)
const world=createWalkWorld(root), local=(x,z)=>offset(clinicGable,x,z)
const at=([u,v])=>[X(u),Z(v),elevation(u,v)+.095]
const [u,v,w,,a]=academicLayout.ming.parts[2]
assert(Math.abs(a-clinicGable[2])<.001)
const [joinX,joinZ]=local(clinicLength,0)
assert(Math.abs(u-joinX-Math.cos(a*Math.PI/180)*w/2)<.001)
assert(Math.abs(v-joinZ-Math.sin(a*Math.PI/180)*w/2)<.001)
for(const x of [1,11,21]){
 assert.equal(world.spawn(...at(local(x,0))),null,'shop walls must stop pedestrians')
}

const route=[[538.5,980],local(-7.28,-10.24),local(-4.17,-7.34),
 local(-3.075,-5.1),local(-3.075,3.8),local(-2.17,5.975),local(0,6.875),
 local(18,6.875),local(20.9,9.415),local(22,10.925),local(28.4,18.525),
 [558,1108],[572,1120]]
function traverse(path,speed){
 const p=world.spawn(...at(path[0]))
 assert(p,'invalid starting point '+path[0])
 for(const point of path.slice(1)){
  const [x,z]=at(point),dx=x-p.x,dz=z-p.z
  const steps=Math.ceil(Math.hypot(dx,dz)*60/speed)
  for(let i=0;i<steps;i++){
   world.step(p,dx/steps,dz/steps,1/60)
   const guideX=432+p.x/.46,guideZ=1025+p.z/.46
   const height=elevation(guideX,guideZ)+.095
   assert(p.grounded&&Math.abs(p.y-height)<.03,
    'surface mismatch at '+[guideX,guideZ,p.y,height])
  }
  assert(Math.hypot(p.x-x,p.z-z)<.03,'obstruction near '+point)
 }
}
for(const speed of [WALK_SPEED,RUN_SPEED]){
 for(const path of [route,...[-5.2,-1,-3].map(x=>[local(x,-4.5),local(x,4.5)])]){
  traverse(path,speed)
  traverse([...path].reverse(),speed)
 }
 console.log('风华苑横路、小卖部、铭志楼坡道双向通过',speed,'m/s')
}
