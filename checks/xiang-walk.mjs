import assert from 'node:assert/strict'
import {root,submit} from '../src/shapes.js'
import {landscape} from '../src/terrain.js'
import {buildings} from '../src/buildings.js'
import {landmarks} from '../src/landmarks.js'
import {createWalkWorld} from '../src/walk-world.js'
import {wings,bridges,locate,entrancePreset,roomPreset} from '../src/school-floors.js'
import {X,Z} from '../src/places.js'
import {Vector3} from 'three'
const nop=()=>{}
const ctx=new Proxy({createLinearGradient:()=>({addColorStop:nop})},{get:(o,k)=>o[k]??nop})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
landscape(); buildings(); landmarks(); submit()
const world=createWalkWorld(root)
const xyz=(g,x,y,z)=>new Vector3(x,y,z).applyMatrix4(g)
const hall=bridges.find(w=>w.id==='xiang').g
const inHall=hall.clone().invert()
const xw=wings.filter(w=>w.id==='xiang')
const fmt=p=>[p.x,p.y,p.z].map(x=>+x.toFixed(2))
const bridge=bridges.find(w=>w.id==='xiang')
assert.equal(bridge.rooms.length,6)
assert.equal(xw.length,2)
assert.equal(new Set([...xw,bridge].flatMap(w=>w.rooms.map(r=>r.number))).size,46)
const coords=p=>fmt(new Vector3().copy(p).applyMatrix4(inHall))
const start=entrancePreset('xiang')
const p=world.spawn(X(start.u),Z(start.v),start.y)
assert(p,'blocked at the foot of the hall steps')
let frames=0
const visited=new Set()
function walk(end,speed=4.8){
 const dx=end.x-p.x,dz=end.z-p.z,length=Math.hypot(dx,dz)
 const n=Math.ceil(length/(speed/60))
 for(let i=0;i<n;i++){
  world.step(p,dx/n,dz/n,1/60)
  frames++
  assert(p.grounded,'fell through '+coords(p))
  assert(!world.blocked(p.x,p.z,p.y+.325,p.y+1.775),'blocked '+coords(p))
 }
 assert(Math.hypot(p.x-end.x,p.y-end.y,p.z-end.z)<.02,'could not reach '+coords(end)+' from '+coords(p))
}
const platform=(x,z,j)=>xyz(hall,x,j?bridge.y0+j*bridge.pitch:.84,z)
const entry=(s,j)=>[platform(s*8.5,5.24,j),platform(s*11.76,5.24,j)]
const lane=(w,x,j,z=5.74)=>xyz(w.g,x,w.y0+j*w.pitch,z)
const inward=(w,j)=>lane(w,-w.side*(w.w/2-4.9),j)
const makeTurn=(w,j,sign=1)=>{
 const a=-1.05*sign,b=-a
 walk(lane(w,a,j))
 const y=w.y0+w.pitch*(j+.5*sign)
 walk(xyz(w.g,a,y,w.turn-.85))
 walk(xyz(w.g,b,y,w.turn-.85))
 walk(lane(w,b,j+sign))
}
const visit=(r)=>{
 visited.add(r.number)
 const at=(x,z)=>xyz(r.matrix,x,0,z)
 walk(at(3.45,4.19))
 assert.equal(locate(p)?.j,r.j)
 walk(at(-1.696,4.19))
 walk(at(-1.696,-3.24))
 walk(at(-1.696,4.19))
 walk(at(1.696,4.19))
 walk(at(1.696,-4.17))
 walk(at(3.5,-4.17))
}
const centre=platform(0,5.24,0)
const cross=(w,j,enter)=>{
 const path=[...entry(w.side,j),inward(w,j)]
 for(const q of enter?path:path.reverse())walk(q)
}
walk(centre)
for(const w of xw){
 const point=roomPreset('xiang',w.side<0?'left':'right')
 const location=locate({x:X(point.u),y:point.y,z:Z(point.v)})
 assert(location.wing===w&&location.j===1,'wrong classroom shortcut')
 cross(w,0,true)
 for(let j=0;j<w.n;j++){
  if(j)makeTurn(w,j-1)
  for(const r of w.rooms.filter(r=>r.j===j)){
   walk(lane(w,r.doorX[0],j))
   visit(r)
   walk(lane(w,r.doorX[1],j))
  }
  if(j<2)continue
  // Walk the full gallery to the opposite stairwell, then return for
  // the next floor. Enter each middle classroom through its rear door.
  cross(w,j,false)
  for(const r of bridge.rooms.filter(r=>r.j===j)){
   walk(platform(r.doorX[0],5.24,j))
   visit(r)
   walk(platform(r.doorX[1],5.24,j))
  }
  const other=xw.find(other=>other!==w)
  cross(other,j,true)
  walk(lane(other,-1.05,j))
  cross(other,j,false)
  cross(w,j,true)
 }
 for(let j=w.n-1;j>0;j--)makeTurn(w,j,-1)
 cross(w,0,false)
 walk(centre)
}
walk(xyz(hall,0,4.704,-22.5))
walk(centre)
assert.equal(visited.size,46)
console.log('Yuanxiang: both wings, 3 crossing galleries, rear stairs,',visited.size,'classrooms,',frames,'frames')
