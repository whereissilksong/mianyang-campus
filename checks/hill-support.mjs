// node checks/hill-support.mjs
// Measure the production meshes, including the actual triangulated hillside.
import assert from 'node:assert/strict'
import {Matrix4,Vector3,Raycaster} from 'three'
import {landscape} from '../src/terrain.js'
import {buildings} from '../src/buildings.js'
import {landmarks} from '../src/landmarks.js'
import {root,submit,onMap} from '../src/shapes.js'
import {X,Z,unit} from '../src/places.js'
import {BASE,RISE,legs,bends,localHill,bankHeight,roadLevels,UPPER_RAISE,UPPER_LEVEL,FAMILY_DROP} from '../src/hill.js'
import {gymStations} from '../src/gym-route.js'
import {createWalkWorld} from '../src/walk-world.js'
import {WALK_SPEED,RUN_SPEED} from '../src/walk-speeds.js'
const noop=()=>{}
const context=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop})
globalThis.document={createElement:()=>({getContext:()=>context})}
landscape()
buildings()
landmarks()
submit()
root.updateMatrixWorld(true)
const world=createWalkWorld(root)
const point=(u,v,y)=>new Vector3(X(u),y,Z(v))
const down=new Vector3(0,-1,0)
const cast=new Raycaster(new Vector3(),down)
const road=root.getObjectByName('switchbackRoad')
assert(road&&root.getObjectByName('switchbackBase'))
let probes=0
function sample(x,z,y){
 cast.ray.origin.set(x,60,z)
 const hits=cast.intersectObject(road)
 assert(hits.length&&hits.every(hit=>Math.abs(hit.point.y-y)<.0001),'Open asphalt seam '+[x,z,y])
 probes++
}
// The mitre used to have a thin triangular cutout between the two strips.
for(const [dx,dz] of [[-5.136,-1.424],[-4.688,-1.296]]){
 sample(X(bends[1][0])+dx,Z(bends[1][1])+dz,roadLevels[1])
}
for(const [i,{theta,length,lo,hi}] of legs.entries()){
 const a=point(...bends[i],0),c=Math.cos(theta),s=Math.sin(theta)
 for(const end of [false,true])for(const e of [-.001,.001]){
  const d=(end?length-hi:lo)+e
  const t=Math.max(0,Math.min(1,(d-lo)/(length-hi-lo)))
  const h=roadLevels[i]+t*(roadLevels[i+1]-roadLevels[i])
  for(let j=-18;j<=18;j++)sample(a.x+d*c-j*.2*s,a.z+d*s+j*.2*c,h)
 }
}
for(const station of [gymStations[0],gymStations.at(-1)]){
 const {u,v,nx,nz,y}=station
 for(let j=-16;j<=16;j++)sample(X(u)+nx*j*.2+nz*.0002*(station===gymStations[0]?1:-1),
  Z(v)+nz*j*.2-nx*.0002*(station===gymStations[0]?1:-1),y)
}
console.log(probes,'asphalt probes across the turns and grade transitions OK')

// Group the actual tread bodies by footprint and location. Check the bottom
// of each box at both ends and across its entire width against the terrain.
const counts={wide:0,narrow:0,arts:0,fenghua:0,xiang:0,rear:0}
const mat=new Matrix4()
let lowest=Infinity
for(const o of root.children){
 if(!o.isInstancedMesh||o.userData.layer!=='body'||o.geometry.type!=='BoxGeometry')continue
 for(let i=0;i<o.count;i++){
  o.getMatrixAt(i,mat)
  const m=mat.elements,w=Math.hypot(m[0],m[2]),d=Math.hypot(m[8],m[10])
  const u=m[12]/unit+432,v=m[14]/unit+1025
  const is=(n,k)=>Math.abs(n-k)<.0002
  const key=is(d,13)&&w<.5&&v>490&&v<690?'wide':
   is(d,2.48)&&w<.46&&v>530&&v<710?'narrow':
   is(w,14)&&is(d,2.25*unit)&&is(u,462)?'arts':
   is(w,15)&&is(d,1.2434)&&is(u,439)?'fenghua':
   is(w,21.7)&&is(d,.35)&&v>420&&v<490?'xiang':
   is(w,9.56)&&is(d,.33)&&v>415&&v<448?'rear':null
  if(!key)continue
  counts[key]++
  for(let a=0;a<=12;a++)for(let b=0;b<=2;b++){
   const [x,z]=key==='wide'||key==='narrow'?[b/2-.5,a/12-.5]:[a/12-.5,b/2-.5]
   const p=new Vector3(x,-.5,z).applyMatrix4(mat)
   const ground=bankHeight(p.x/unit+432,p.z/unit+1025)
   lowest=Math.min(lowest,ground-p.y)
   assert(p.y<ground-.005,'Exposed underside '+[key,u,v,p.y,ground])
  }
 }
}
assert.deepEqual(counts,{wide:192,narrow:144,arts:16,fenghua:10,xiang:5,rear:24})
console.log(counts,'tread foundations reach the soil, min. burial',lowest.toFixed(3),'m')
for(const [u,v,h] of [[439,1106,BASE+.09],[462,1288,8.979]]){
 for(const side of [-5,-2,2,5])for(const dz of [-.08,.08]){
  const y=world.floor(X(u)+side,Z(v)+dz,h+.24)
  assert(Math.abs(y-h)<.025,'Lip on upper landing '+[u,v,side,dz,y,h])
 }
}
const front=onMap(465,455,40),shop=onMap(648,514,108)
const at=(frame,x,z,y=.093)=>new Vector3(x,y,z).applyMatrix4(frame)
const family=(a,b)=>point(...localHill(a,b),UPPER_LEVEL-FAMILY_DROP+.093)
const routes=[
 [at(front,0,16),at(front,0,0,.84),at(front,0,-25,UPPER_RAISE+.093)],
 [at(shop,-16,7.4),at(shop,0,7.4),at(shop,16,7.4)],
 [at(shop,0,11.4),at(shop,0,7.2)],
 [family(-163,92),family(-143,96),family(-126,99),family(-126,125)]
]
for(const path of routes)for(const reverse of [false,true])for(const speed of [WALK_SPEED,RUN_SPEED]){
 const pts=reverse?[...path].reverse():path,[start]=pts
 const p=world.spawn(start.x,start.z,start.y)
 assert(p,'Bad entrance '+start.toArray())
 for(let k=1;k<pts.length;k++){
  const a=pts[k-1],b=pts[k],dx=b.x-a.x,dz=b.z-a.z
  const n=Math.ceil(Math.hypot(dx,dz)*60/speed)
  for(let i=1;i<=n;i++){
   world.step(p,dx/n,dz/n,1/60)
   assert(p.grounded&&Math.hypot(p.x-a.x-dx*i/n,p.z-a.z-dz*i/n)<.06,
    'Obstruction or ungrounded step '+[p.x,p.z,p.y])
  }
 }
}
console.log('Level stair exits and 16 walks through Xiang, shop and family housing OK')
