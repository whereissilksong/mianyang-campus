// node checks/back-gate.mjs
// Use production triangles and the normal walk solver, including guard shack,
// gate hardware, grade transitions and the path alongside the residence.
import assert from 'node:assert/strict'
import {root,submit} from '../src/shapes.js'
import {landscape} from '../src/terrain.js'
import {buildings} from '../src/buildings.js'
import {landmarks} from '../src/landmarks.js'
import {createWalkWorld} from '../src/walk-world.js'
import {WALK_SPEED,RUN_SPEED} from '../src/walk-speeds.js'
import {walkStarts} from '../src/walk-starts.js'
import {unit,X,Z} from '../src/places.js'
import {BASE,bankHeight} from '../src/hill.js'
import {fromGate,gateRise,crestD,crestX} from '../src/back-slope.js'
import {fromCourt} from '../src/residence-layout.js'

const nop=()=>{},gradient=()=>({addColorStop:nop})
const context=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??nop})
globalThis.document={createElement:()=>({getContext:()=>context})}
landscape();buildings();landmarks();submit()
root.updateMatrixWorld(true)
const world=createWalkWorld(root)
const at=(u,v,h)=>[X(u),Z(v),h]
function road(d,x=0){
 const z=crestX*Math.max(0,(d-26)/(crestD-26))
 return at(...fromGate(x+z,d),BASE+gateRise(d))
}
const spawn=walkStarts.find(p=>p.id==='northgate')
const player=world.spawn(X(spawn.u),Z(spawn.v),spawn.y)
assert(player&&Math.abs(player.y-spawn.y)<.035,'Bad rear gate start')
const height=gateRise(crestD)-gateRise(0)
assert(height>4.8&&height<6.3,'Entrance slope no longer significant')
let probes=0,least=Infinity,maxError=0
for(let j=-10;j<=10;j++){
 let previous=-Infinity
 for(let k=0;k<=550;k++){
  const d=-4.35+k*(crestD+4.35)/550
  const [x,z,y]=road(d,j*.255)
  const h=world.floor(x,z,y+.21)
  maxError=Math.max(maxError,Math.abs(h-y))
  least=Math.min(least,h-bankHeight(432+x/unit,1025+z/unit))
  assert(Math.abs(h-y)<.035&&h>=previous-.018,'Road grade mismatch '+[d,j,y,h,previous])
  assert(!world.blocked(x,z,h+.32,h+1.78),'Blocked lane '+[d,j])
  previous=h;probes++
 }
}
assert(least>.001,'Terrain exposed in road')
console.log('Gate to crest',height.toFixed(2),'m rise over',crestD.toFixed(2),'m;',probes,'samples, minimum clearance',least.toFixed(3),'m, max error',maxError.toFixed(3),'m')
const routes=[-2.27,0,2.27].map(x=>[-12,-4.4,2,6,10,26,39,45,crestD].map(d=>road(d,x)))
routes.push([road(29.4),road(29.4,3.4),at(...fromCourt(-78.7,-133),BASE+.095),at(...fromCourt(-77.7,-121),BASE+.095)])
routes.push([road(crestD),at(237,674.8,BASE+.32)])
let runs=0,frames=0
for(const path of routes)for(const reverse of [false,true])for(const speed of [WALK_SPEED,RUN_SPEED]){
 const route=reverse?[...path].reverse():path
 const p=world.spawn(...route[0]);assert(p,'Spawn failed '+route[0])
 for(let i=1;i<route.length;i++){
  const [x,z]=route[i-1],[xx,zz,y]=route[i],dx=xx-x,dz=zz-z
  const n=Math.ceil(Math.hypot(dx,dz)*60/speed)
  for(let k=1;k<=n;k++){
   const last=p.y
   world.step(p,dx/n,dz/n,1/60)
   const drift=Math.hypot(p.x-x-dx*k/n,p.z-z-dz*k/n)
   assert(p.grounded&&drift<.07&&Math.abs(last-p.y)<.21,'Bad transition '+[runs,i,k,p.x,p.z,p.y,drift])
   frames++
  }
  assert(Math.abs(p.y-y)<.056,'Endpoint height '+[runs,i,p.y,y])
 }
 runs++
}
console.log(runs,'two-way walks through rear gate and up side path,',frames,'frames')
