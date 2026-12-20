// Run the game on production furniture, terrain and collision geometry.
// Stub canvas painting only. No respawn or synthetic elevation changes.
import assert from 'node:assert/strict'
import {Scene,PerspectiveCamera,Vector3} from 'three'
import {X,Z,rad} from '../src/places.js'
import {onMap,root,submit} from '../src/shapes.js'
import {landscape} from '../src/terrain.js'
import {buildings} from '../src/buildings.js'
import {landmarks} from '../src/landmarks.js'
import {createWalkWorld} from '../src/walk-world.js'
import {lunchRoute,diningPoint} from '../src/lunch-route.js'
import {locate} from '../src/school-floors.js'
import {createLunch,lunchSeconds} from '../src/lunch.js'
import {WALK_SPEED,RUN_SPEED} from '../src/walk-speeds.js'

const nop=()=>{}
const ctx=new Proxy({createLinearGradient:()=>({addColorStop:nop})},{get:(o,k)=>o[k]??nop})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
landscape();buildings();landmarks();submit()
const world=createWalkWorld(root)
const hall=onMap(356,1421,-77)
const scene=new Scene(),camera=new PerspectiveCamera(68,1.61,.07,1300)
scene.add(root)
const saved=globalThis.performance
let t=0,frames=0,bits=0,input
Object.defineProperty(globalThis,'performance',{value:{now:()=>t},configurable:true})
const game=createLunch({scene,request:nop,random:()=>{const n=bits&1;bits>>=1;return n?.9:.1}})
const {route}=lunchRoute(),stages=new Set(),times=[]
let feet
function begin(){
 const spawn=game.start()
 assert.equal(scene.children.length,3)
 feet=world.spawn(X(spawn.u),Z(spawn.v),spawn.y)
 assert(feet,'entry blocked')
 const location=locate(feet)
 assert.equal(location.wing.id,'ming')
 assert.equal(location.j,1)
 assert(location.z<location.wing.start,'spawned in the corridor')
 assert(location.wing.rooms.some(r=>r.number===202&&Math.abs(r.cx-location.x)<r.size/2))
 input={yaw:spawn.yaw,grounded:true}
 camera.rotation.set(spawn.pitch*rad,spawn.yaw*rad,0,'YXZ')
}
function state(ms=0){
 t+=ms
 Object.assign(input,{x:feet.x,z:feet.z,feet:feet.y})
 camera.position.set(feet.x,feet.y+1.64,feet.z)
 const s=game.update(camera,input,t,world.floor)
 stages.add(s.stage)
 return s
}
function go(q,speed,dt=1/60){
 let left=Math.hypot(feet.x-q.x,feet.z-q.z)
 while(left>.001){
  const v=locate(feet)?(speed===RUN_SPEED?5.7:2.85):speed
  const step=Math.min(v*dt,left),frac=step/left,prev=feet.y
  world.step(feet,(q.x-feet.x)*frac,(q.z-feet.z)*frac,step/v,false)
  assert(feet.grounded&&Math.abs(feet.y-prev)<.82,'path not grounded')
  const distance=Math.hypot(feet.x-q.x,feet.z-q.z)
  assert(Math.abs(distance-left+step)<.005,'blocked at '+JSON.stringify(feet))
  left=distance
  const s=state(step/v*1000)
  assert(!s.invalid,'ordinary movement rejected')
  frames++
 }
 assert(Math.abs(feet.y-q.y)<.17,'wrong floor '+feet.y+' vs '+q.y)
}
function walk(x,z,speed){go(new Vector3(x,1.19,z).applyMatrix4(hall),speed)}
function race(speed,dt){
 assert.equal(state().seconds,150)
 assert.equal(state().title,'铭志楼 202')
 assert(!game.act(),'collected in class')
 assert(!scene.getObjectByName('远航楼 · 手持餐盘').visible)
 for(const [j,r] of route.entries()){
  go(r.point,speed,dt)
  assert.equal(state().progress,j+1,'guide at '+r.title+' now prompts '+state().title)
 }
 assert.equal(state().title,'11 号窗 · 白米饭')
 assert(scene.getObjectByName('远航楼 · 手持餐盘').visible)
 walk(0,-13.54,speed)
}
function act(progress){
 const s=state()
 assert.equal(s.progress,route.length+progress)
 assert(s.canAct,s.detail)
 assert(game.act())
 assert(!game.act(),'same animation counted twice')
}
const dishes=new Set()
for(let seed=0;seed<32;seed++){
 bits=seed
 begin()
 const speed=seed%2?WALK_SPEED:RUN_SPEED
 race(speed,[1/60,.12,.11,1/30][seed%4])
 let x=0
 for(let i=0;i<3;i++){
  const s=state(),n=parseInt(s.title)
  dishes.add(s.title.split(' · ')[1])
  x=(n-11)*3.74
  walk(x,-13.54,speed)
  act(i)
 }
 const side=Math.sign(x)
 walk(side*2.64,-13.54,speed);walk(side*2.64,-11.42,speed)
 act(3)
 for(let i=4;i<7;i++){
  assert(!state(210).canAct,'bite cooldown ignored')
  assert(state(215).canAct)
  act(i)
 }
 const result=state(450)
 assert(result.done&&result.success&&result.progress===result.total)
 assert(result.elapsedMs>15000&&result.elapsedMs<lunchSeconds*1000)
 assert.equal(result.score,1000+Math.floor((lunchSeconds*1000-result.elapsedMs)/20))
 times.push(result.elapsedMs)
 game.stop()
 assert(!game.act()&&scene.children.length===1)
}
assert.equal(dishes.size,5)
assert.deepEqual([...stages],['classroom','stairs','courts','canteen','serve','eat','finish'])
assert(Math.max(...times)>Math.min(...times)*1.7)
begin()
state()
Object.assign(feet,diningPoint(0,-13.54))
const cheated=state(50000)
assert(cheated.invalid&&cheated.done&&!cheated.success&&!cheated.canAct&&cheated.score===0,'teleport')
begin()
race(WALK_SPEED)
assert(state().canAct)
feet.y+=3.5
assert(!state().canAct,'floor separation missing')
feet.y-=3.5
act(0)
const lost=state(lunchSeconds*1000+1)
assert(lost.done&&!lost.success&&!lost.canAct&&lost.seconds===0&&lost.score===0)
assert(!game.act())
begin()
assert(state().progress===0&&state().score===0)
game.stop()
Object.defineProperty(globalThis,'performance',{value:saved,configurable:true})
console.log('Lunch: 32 orders completed, 5 dishes,',frames,'grounded frames,',Math.min(...times),'-',Math.max(...times),'ms, teleport, cooldown, timeout and restart OK')

