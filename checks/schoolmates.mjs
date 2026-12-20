import {walkStarts} from '../src/walk-starts.js'
import {X,Z,rad} from '../src/places.js'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Scene,Vector3} from 'three'
import {root,submit} from '../src/shapes.js'
import {landscape} from '../src/terrain.js'
import {buildings} from '../src/buildings.js'
import {landmarks} from '../src/landmarks.js'
import {createWalkWorld} from '../src/walk-world.js'
import {routines,studentBudget,createSchoolmates} from '../src/schoolmates.js'

const nop=()=>{}
const ctx=new Proxy({createLinearGradient:()=>({addColorStop:nop})},{get:(o,k)=>o[k]??nop})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
landscape();buildings();landmarks();submit()
const world=createWalkWorld(root)
assert.equal(routines.length,30)
assert.deepEqual([0,1,2,7,8,11,12,32,100].map(studentBudget),[10,10,10,5,4,1,0,0,0])

// Each complete lap or commute is driven by a single physical body. No
// mid-route respawns. Position and height must agree with the rendered path.
let samples=0,maxStep=0,maxError=0
for(const route of routines){
 const out={position:new Vector3()}
 route.sample(0,out)
 const start=out.position.clone()
 const p=world.spawn(start.x,start.z,start.y)
 assert(p,route.name+' blocked start')
 const frames=Math.ceil(route.period*30)
 const dt=route.period/frames
 samples+=frames
 let still=0
 for(let i=1;i<=frames;i++){
  route.sample(i*dt,out)
  const a=out.position,last=p.y
  const dx=a.x-p.x,dz=a.z-p.z
  const where=route.name+' at '+[a.x,a.y,a.z].map(v=>v.toFixed(3)).join(',')
  assert(Math.hypot(dx,dz)<dt*3.11,where+' teleport')
  world.step(p,dx,dz,dt,false)
  const height=world.floor(a.x,a.z,a.y+.45)
  assert(p.grounded&&Math.hypot(a.x-p.x,a.z-p.z)<.0001,where+' blocked')
  assert(Math.abs(p.y-height)<.002,where+' height '+height+' vs '+p.y)
  assert(Math.abs(p.y-last)<.25,where+' drop')
  assert(!world.blocked(a.x,a.z,p.y+.322,p.y+1.77),where+' intersection')
  maxStep=Math.max(maxStep,Math.abs(p.y-last))
  maxError=Math.max(maxError,Math.abs(p.y-a.y))
  if(!out.active)still++
 }
 assert(start.distanceTo(out.position)<.00001)
 if(!route.runner)assert(still>45)
}
console.log(routines.length,'routes,',samples,'frames, max step',+maxStep.toFixed(3),'m, floor correction',+maxError.toFixed(3),'m')

const scene=new Scene(),camera=new PerspectiveCamera(65,1.6,.07,1300)
let redraws=0
const npc=createSchoolmates(scene,()=>redraws++)
const visible=()=>scene.children.filter(o=>o.visible)
function update(now,count=1){
 const {x,y,z}=camera.position
 const n=npc.update(camera,{x,y,z,feet:y-1.64},now,count,world.floor)
 assert(n<=studentBudget(count))
 assert.equal(visible().length,n?1:0)
 if(n){
  const [batch]=visible()
  assert.equal(batch.name,'校园同学')
  assert(batch.isInstancedMesh&&batch.count>0&&batch.count<=n*52)
 }
 return n
}
function visit(id){
 const s=walkStarts.find(p=>p.id===id)
 camera.position.set(X(s.u),s.y+1.64,Z(s.v))
 camera.rotation.set(s.pitch*rad,s.yaw*rad,0,'YXZ')
}
try{
 for(const route of routines){
  const out={position:new Vector3()}
  route.sample(2,out)
  const target=out.position.clone();target.y+=.9
  camera.position.copy(target).add(new Vector3(0,.74,5))
  camera.lookAt(target)
  assert(update(2000)>0,route.name+' culled at close range')
  assert.equal(update(2000,12),0)
 }
 for(const [id,expected] of [['track1',10],['track2',5],['gate',6],['pavilion',2]]){
  visit(id)
  const series=Array.from({length:100},(_,i)=>update(2000*i))
  assert(series[0]>=expected,id+' missing schoolmates')
  console.log(id,'initial',series[0],'range',Math.min(...series),Math.max(...series))
 }
 visit('track1')
 assert.equal(update(2000),10)
 await new Promise(resolve=>setTimeout(resolve,100))
 assert(redraws>0)
 redraws=0
 assert.equal(update(2000,8),4)
 camera.rotation.set(Math.PI/2,0,0)
 assert.equal(update(1000),0)
 camera.position.set(200,200,0)
 assert.equal(update(10000),0)
 await new Promise(resolve=>setTimeout(resolve,100))
 assert.equal(redraws,0)
}finally{npc.clear()}
assert.equal(visible().length,0)
console.log('PASS: full physical routes, visibility, density, idle drawing and cleanup')
