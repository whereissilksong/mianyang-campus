// node checks/solid-steps.mjs
// Probe the same collision solids as free walking, at several transverse
// offsets, from courtyard level to the underside of each finished tread.
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {root,submit,onMap} from '../src/shapes.js'
import {floor,fromQixin} from '../src/residence-layout.js'
import {X,Z} from '../src/places.js'
import {bridge,courtyard,walkTop} from '../src/qixin-walk.js'
import {landscape} from '../src/terrain.js'
import {buildings} from '../src/buildings.js'
import {landmarks} from '../src/landmarks.js'
import {createWalkWorld} from '../src/walk-world.js'

const nop=()=>{},gradient=()=>({addColorStop:nop})
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??nop})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
landscape();buildings();landmarks();submit()
root.updateMatrixWorld(true)
const world=createWalkWorld(root)
const frames=root.children.filter(o=>o.name==='风华苑 · 弧梯三角斜柱')
assert.equal(frames.length,4)
let samples=0
function solid(p,depth,where){
 const count=Math.ceil(depth/.15)
 for(let i=0;i<count;i++){
  const y=p.y+depth*(i+.5)/count
  assert(world.blocked(p.x,p.z,y-.009,y+.009),where+' unsupported at '+[p.x,y,p.z])
  samples++
 }
}
for(const frame of frames)for(let k=0;k<2;k++)for(let j=0;j<20;j++){
 const x=(k?-1:1)*(j-9.5)*.65,top=k*floor+(j+1)*floor/20
 for(const dz of [-.73,0,.73]){
  const p=new Vector3(x,.06,(k?3.63:1.37)+dz).applyMatrix4(frame.matrixWorld)
  solid(p,top-.06,'Fenghua '+k+'/'+j)
 }
}
const middle=bridge+(walkTop-bridge)*.6
for(const [x,z,dx,dz,lo,hi,n] of [
 [4.3,42.2,0,-3.3,courtyard,courtyard+1.7,10],
 [4.3,37.5,0,-3.3,courtyard+1.7,bridge,10],
 [8.2,9.3,0,5,courtyard,bridge,20],
 [37.3,16.2,1.14,0,bridge,middle,3],
 [41.1,16.2,.76,0,middle,walkTop,2]
])for(let i=0;i<n;i++)for(const offset of [-1,0,1]){
 const t=(i+.5)/n
 const [u,v]=fromQixin(x+dx*t+(dz?offset:0),z+dz*t+(dx?offset:0))
 solid(new Vector3(X(u),courtyard,Z(v)),lo+(hi-lo)*(i+1)/n-courtyard,'Qixin '+x+'/'+i)
}
const canteen=onMap(356,1421,-77)
for(let i=0;i<8;i++)for(const x of [-11,-6,0,6,11]){
 solid(new Vector3(x,-.4,27.99+i*.41).applyMatrix4(canteen),1.56-i*.16,'Yuanhang '+i)
}
const shop=onMap(648,514,108)
for(let bay=0;bay<6;bay++){
 const point=new Vector3((bay-2.5)*43/6,0,5.98).applyMatrix4(shop)
 solid(point,2.92,'shop shutter '+bay)
}
console.log('Fenghua, Qixin, Yuanhang: 213 treads, 6 hill shop shutters,',samples,'solid samples')
