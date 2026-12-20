import assert from 'node:assert/strict'
import {roomIds,roomKind} from '../src/interiors.js'
import {root,submit} from '../src/shapes.js'
import {landscape} from '../src/terrain.js'
import {buildings} from '../src/buildings.js'
import {landmarks} from '../src/landmarks.js'
import {createWalkWorld} from '../src/walk-world.js'
import {wings,cardAt,locate} from '../src/school-floors.js'
import {Vector3} from 'three'
const nop=()=>{}
const ctx=new Proxy({createLinearGradient:()=>({addColorStop:nop})},{get:(o,k)=>o[k]??nop})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
landscape(); buildings(); landmarks(); submit()
const world=createWalkWorld(root)
const xyz=(g,x,y,z)=>new Vector3(x,y,z).applyMatrix4(g)

let frames=0,visited=0
const errors=[]
const approx=(p)=>[p.x,p.y,p.z].map(x=>x.toFixed(2)).join(',')
function check(wing){
 const {id,g,inv,x,y0,pitch,start,front,turn,door,avi,n,rooms,w}=wing
 const dorm=roomKind(id)==='寝室',lane=start+1.18
 const loc=(x,z,y=y0)=>xyz(g,x,y,z)
 const here=p=>approx(new Vector3().copy(p).applyMatrix4(inv))
 let p
 function spawn(s){
  p=world.spawn(s.x,s.z,world.floor(s.x,s.z,s.y+.36))
  if(!p)throw Error('blocked spawn '+here(s))
 }
 function go(target,speed=3.8){
  const dx=target.x-p.x,dz=target.z-p.z
  const steps=Math.ceil(60*Math.hypot(dx,dz)/speed)
  for(let i=0;i<steps;i++){
   world.step(p,dx/steps,dz/steps,1/60)
   frames++
   if(world.blocked(p.x,p.z,p.y+.322,p.y+1.775))throw Error('penetration '+here(p))
  }
  if(Math.hypot(p.x-target.x,p.z-target.z)>.04)throw Error('blocked toward '+here(target)+' at '+here(p))
 }
 const entrance=avi?[loc(w/2+3.2,0),loc(w/2-1.33,0),loc(w/2-1.33,lane)]:[loc(door,front+(wing.approach||3.05),y0+(id==='dorm6'?3.4:0)),loc(door,lane)]
 try{
  spawn(entrance[0]);for(const e of entrance.slice(1))go(e)
  go(loc(x-1.05,lane))
 }catch(e){errors.push([id,w.toFixed(1),'entrance',e.message]);spawn(loc(x-1.05,lane))}
 const landing=(j)=>assert(Math.abs(p.y-(y0+g.elements[13]+pitch*j))<.04,'wrong floor '+here(p))
 for(let j=0;j<n;j++){
  const y=y0+j*pitch
  landing(j)
  for(const room of rooms.filter(r=>r.j===j)){
   const at=(x,z)=>xyz(room.matrix,x,0,z)
   const dx=room.doorX[0]
   const path=dorm?[at(0,3.43),at(0,-.63),at(-.54,-.63),at(-.54,-2.78),at(-1.05,-2.78),at(-1.05,-6.81),at(-1.05,-2.78),at(.83,-2.78),at(.83,-5.03),at(1.10,-5.38)]:
    [at(3.45,4.19),at(-1.696,4.19),at(-1.696,-3.24),at(-1.696,4.19),at(1.696,4.19),at(1.696,-4.17),at(3.5,-4.17)]
   try{
    go(loc(dx,lane,y));for(const target of path)go(target)
    if(dorm)assert.equal(cardAt(locate(p),p)===room,true,'card not in reach')
    if(dorm)for(const target of path.slice(0,-1).reverse())go(target)
    go(loc(room.doorX.at(-1),lane,y))
    landing(j);visited++
   }catch(e){
    if(errors.filter(a=>a[0]===id).length<5)errors.push([id,w.toFixed(1),j+1,room.cx.toFixed(1),e.message])
    spawn(loc(x-1.05,lane,y))
   }
  }
  if(j<n-1){
   go(loc(x-1.05,lane));go(loc(x-1.05,turn-.85));go(loc(x+1.05,turn-.85));go(loc(x+1.05,lane))
  }
 }
 for(let j=n-1;j>0;j--){
  go(loc(x+1.05,lane));go(loc(x+1.05,turn-.85));go(loc(x-1.05,turn-.85));go(loc(x-1.05,lane))
  landing(j-1)
 }
 for(const e of [...entrance].reverse())go(e)
}
// Each red end tower has a solid front facing the courtyard. Walk in
// from the adjoining gallery and test all classrooms in the loop below.
const yuanzhi=wings.filter(wing=>wing.id==='yuanzhi')
assert.equal(yuanzhi.length,2)
for(const [i,wing] of yuanzhi.entries()){
 const {x,g,y0,front,half,w,rooms,n,pitch,turn}=wing
 const side=i?1:-1
 assert(Math.abs(x-side*(w/2-2.1))<.01,'stair must be inside the 4.2 m projecting end tower')
 assert(half<2.1&&half>=1.65)
 for(let j=0;j<n;j++){
  const row=rooms.filter(r=>r.j===j)
  assert.equal(row.length,i?2:6,'retain every classroom')
  assert(row.every(r=>Math.abs(r.cx-x)>=r.size/2+half),'classroom overlaps stairwell')
  assert(row.some(r=>Math.abs(r.cx+2*side)<r.size/2),'former central stair must become teaching space')
  const wall=xyz(g,x,y0+j*pitch,front+.38)
  assert(world.blocked(wall.x,wall.z,wall.y+.5,wall.y+1.8),'red tower front must be solid')
  if(j<n-1){
   const mid=xyz(g,x,y0+(j+.5)*pitch,turn-.85)
   assert(Math.abs(world.floor(mid.x,mid.z,mid.y+.2)-mid.y)<.02,'missing half landing in tower')
  }
 }
}
for(const wing of wings){
 if(wing.id==='art')continue
 try{check(wing)}catch(e){errors.push([wing.id,wing.w.toFixed(1),'stairs',e.message])}
}
assert.equal(new Set(wings.map(w=>w.id)).size,roomIds.length+1)
console.log({wings:wings.length,visited,frames,errors:errors.length})
if(errors.length){console.log(errors.filter((e,i)=>errors.findIndex(a=>a[0]===e[0]&&a[2]===e[2])===i).slice(0,26));process.exitCode=1}

// Sprint and double-jump straight at the mesh. A waist-high railing alone
// could be cleared between the first jump and the apex of the flip.
let balconyChecks=0
for(const wing of wings){
 if(roomKind(wing.id)!=='寝室')continue
 for(const room of wing.rooms){
  if(room.j!==1&&room.j!==wing.n-1)continue
  const label=wing.id+' '+(room.j+1)+'F, x='+room.cx.toFixed(2)
  const start=xyz(room.matrix,-1.09,0,-6.44)
  const p=world.spawn(start.x,start.z,start.y)
  assert(p,'balcony start obstructed at '+label)
  const direction=new Vector3(0,0,-1).transformDirection(room.matrix)
  const origin=xyz(room.matrix,-1.09,0,-6.55)
  const speed=5.7/60
  let flipped=false
  for(let i=0;i<65;i++){
   world.step(p,direction.x*speed,direction.z*speed,1/60,i===0||i===16)
   if(p.jumps===2)flipped=true
   assert(Math.hypot(p.x-origin.x,p.z-origin.z)<room.size*.241&&p.y>start.y-.1,
    'escaped through balcony mesh at '+label+', frame '+i)
  }
  assert(flipped&&p.grounded,'double jump did not finish at '+label)
  assert(world.cameraDistance(start.x,start.y+1.5,start.z,direction.x,0,direction.z)<room.size*.241+.15,
   'third-person camera crossed balcony mesh at '+label)
  balconyChecks++
 }
}
assert(balconyChecks>0)
console.log({balconyChecks})


