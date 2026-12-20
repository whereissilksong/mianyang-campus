// node checks/roam-yuanhang.mjs
// Use the production terrain, buildings and collision index. Walk every
// entrance from 毓才路, cross the hall, descend from the two side doors,
// and probe the landing-to-road join across the full width of each run.
import assert from 'node:assert/strict'
import {root,onMap,submit} from '../src/shapes.js'
import {createWalkWorld} from '../src/walk-world.js'
import {landscape} from '../src/terrain.js'
import {buildings} from '../src/buildings.js'
import {landmarks} from '../src/landmarks.js'
import {elevation} from '../src/hill.js'
import {byId,X,Z,unit} from '../src/places.js'
import {Vector3,Matrix4} from 'three'
const nop=()=>{},gradient=()=>({addColorStop:nop})
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??nop})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
landscape();buildings();landmarks();submit()
const world=createWalkWorld(root),g=onMap(356,1421,-77),gi=g.clone().invert()
const to=(x,z,h=0)=>new Vector3(x,h,z).applyMatrix4(g)
const local=p=>new Vector3(p.x,p.y,p.z).applyMatrix4(gi)
const pt=p=>p.toArray().map(n=>+n.toFixed(3))
let count=0,samples=0,largest=0
function walk(points,startHeight){
 let a=to(...points[0])
 const p=world.spawn(a.x,a.z,startHeight===undefined?elevation(a.x/.46+432,a.z/.46+1025)+.1:a.y+startHeight)
 assert(p,'road start blocked '+points[0])
 for(const dest of points.slice(1)){
  const b=to(...dest),dx=b.x-a.x,dz=b.z-a.z,n=Math.ceil(Math.hypot(dx,dz)/.176)
  for(let i=0;i<n;i++){
   const from=p.y
   world.step(p,dx/n,dz/n,1/60)
   const dy=Math.abs(p.y-from)
   assert(p.grounded&&dy<=.2,'drop at '+pt(local(p)))
   assert(Math.hypot(p.x-a.x-dx*(i+1)/n,p.z-a.z-dz*(i+1)/n)<.02,'blocked at '+pt(local(p)))
   largest=Math.max(largest,dy)
   samples++
  }
  a=b
 }
 count++
}
for(const s of [-1,1]){
 const x=32*s
 walk([[x,37],[x,5.6],[0,5.6],[0,37]])
 walk([[0,37],[0,5.6],[x,5.6],[x,37]])
 walk([[x,37],[x,5.6],[-x,5.6],[-x,37]])
}
walk([[0,37],[0,-13.54],[0,37]])
for(const x of [-6.54,6.54])walk([[x,37],[x,-12.12],[x,37]])
for(const [x,half,z] of [[0,11.3,27.63],[-32,4.35,24.3],[32,4.35,24.3]]){
 for(let i=0;i<=20;i++){
  const u=x+half*(i/10-1)
  walk([[u,36],[u,z],[u,36]])
 }
}
// Each aisle runs past an entire dining area. The rear route changes
// direction near the counters because the towers stagger the service line.
for(const s of [-1,1]){
 const end=48.61*s,level=1.19+1.26*s
 walk([[32*s,37],[32*s,-6.4],[21*s,-6.4],[21*s,-12],[0,-12],[0,37]])
 walk([[32*s,37],[32*s,-6.4],[end,-6.4],[end,14.5],[end,5.6],[-end,5.6],[-end,-6.4],[-32*s,-6.4],[-32*s,37]])
 walk([[0,37],[0,5.6],[40.37*s,5.6],[40.37*s,10.16],[40.37*s,5.6],[32*s,5.6],[32*s,37]])
 for(let i=-24;i<=24;i++){
  const z=i*.5
  walk([[21*s,z],[26.2*s,z],[21*s,z]],1.19)
 }
 for(const z of [3.63,4.51,5.5,6.12])walk([[end,z],[-end,z]],level)
 for(const x of [32,35.09,40.37,43.01]){
  walk([[s*x,16.99],[s*x,-6.41],[s*x,16.99]],level)
 }
}
// The map's three rectangular picking footprints cover the side elevations
// and portal with matching dimensions on either side of the centre.
const picks=byId.ship.parts
for(const [i,x,z] of [[0,0,2.44],[1,-38.45,.43],[2,38.45,.43]]){
 const [u,v,w,d,a]=picks[i]
 const q=local(new Vector3(X(u),0,Z(v)))
 assert.equal(a,-77)
 assert(Math.hypot(q.x-x,q.z-z)<.01,'misaligned selection '+i)
 assert(w*unit>=(i?24.5:52.55)&&d*unit>=(i?42.8:48.8),'selection too small '+i)
}
assert.deepEqual(picks[1].slice(2),picks[2].slice(2))
// The arrows in the directory use this central aisle as their starting point.
const spawn=to(0,13.74,1.19)
assert(world.spawn(spawn.x,spawn.z,spawn.y),'dining room spawn')
// Check the layout directly from the table instances. Long edges must
// all face the entrance, and all tables must have physical collisions.
const tables=root.getObjectByName('远航楼 · 餐桌桌面'),m=new Matrix4()
assert.equal(tables.count,170)
for(let i=0;i<tables.count;i++){
 tables.getMatrixAt(i,m)
 const p=new Vector3().setFromMatrixPosition(m)
 assert(world.blocked(p.x,p.z,p.y-.10,p.y+.03),'missing table '+i)
 m.premultiply(gi)
 assert(Math.abs(m.elements[2])>.999,'table turned sideways '+i)
 const x=m.elements[12],z=m.elements[14]
 const level=1.19+(Math.abs(x)>25?Math.sign(x)*1.26:0)
 const target=to(x,z+.45,level)
 assert(Math.abs(world.floor(target.x,target.z,target.y+.3)-target.y)<.009,'floor under table '+i)
}
for(const s of [-1,1]){
 for(const x of [3.96,11.88,19.8,28.91,37.73,45.65]){
  const h=1.19+(x>25?s*1.26:0)
  for(const z of x>25?[-5.14,2.48,10.1]:[-9.6,-1.25,7.1]){
   const p=to(s*x,z,h)
   assert(world.blocked(p.x,p.z,p.y+1.8,p.y+2.35),'missing pillar '+[x,z])
  }
 }
}
// Check that the open routes do not depend on walking through glass,
// doorframes, decorated entrance columns or the server fronts.
for(const [x,z,h=1.19] of [[3.73,24.24],[-3.73,24.24],[2.84,18.14],[0,-14.59],[-32,-7.81,-.07],[32,-7.81,2.45]]){
 const q=to(x,z,h)
 assert(world.blocked(q.x,q.z,q.y+.34,q.y+1.7),'non-solid fixture '+[x,z])
}
console.log('Yuanhang:',tables.count,'door-facing tables,',count,'routes,',samples,'grounded samples, largest change',largest.toFixed(3),'m')
