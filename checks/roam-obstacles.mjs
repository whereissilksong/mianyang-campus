// node checks/roam-obstacles.mjs
// Keep the rendered campus geometry and the production movement controller.
import {walkStarts} from '../src/walk-starts.js'
import {WALK_SPEED,RUN_SPEED} from '../src/walk-speeds.js'
import assert from 'node:assert/strict'
import {Matrix4,Vector3} from 'three'
import {root,submit,onMap} from '../src/shapes.js'
import {landscape} from '../src/terrain.js'
import {buildings} from '../src/buildings.js'
import {landmarks} from '../src/landmarks.js'
import {createWalkWorld} from '../src/walk-world.js'
import {boundary} from '../src/walls.js'
import {X,Z,rad} from '../src/places.js'
import {fromQixin} from '../src/residence-layout.js'
import {bridge,courtyard} from '../src/qixin-walk.js'
import {groundFrame,reliefEdge} from '../src/deck.js'
import {APRON,GARAGE_FLOOR} from '../src/sports-levels.js'

const nop=()=>{},gradient=()=>({addColorStop:nop})
const context=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??nop})
globalThis.document={createElement:()=>({getContext:()=>context})}
landscape()
buildings()
landmarks()
submit()
root.updateMatrixWorld(true)
const world=createWalkWorld(root)
const point=(frame,x,y,z)=>new Vector3(x,y,z).applyMatrix4(frame)
const field=(x,y,z)=>point(groundFrame,x,y,z)
const dt=1/60

function close(label,actual,expected,tolerance){
 assert(Math.abs(actual-expected)<tolerance,label+' expected '+expected+' m, got '+actual+' m')
}

// Keep pushing into the surface. Check progress too, so a failure to move
// before reaching the actual obstacle cannot count as a successful stop.
function walk(label,start,end,stopAt,checkHeight){
 const p=world.spawn(start.x,start.z,start.y)
 assert(p,label+' spawn failed')
 const delta=end.clone().sub(start)
 const length=Math.hypot(delta.x,delta.z),n=Math.ceil(length/(2.7*dt))
 for(let i=1;i<=n;i++){
  world.step(p,delta.x/n,delta.z/n,dt)
  assert(p.grounded,label+' lost contact at step '+i)
  if(checkHeight)checkHeight(p,i/n)
 }
 const dx=p.x-start.x,dz=p.z-start.z
 close(label+' forward',(dx*delta.x+dz*delta.z)/length,stopAt??length,stopAt==null ? .01 : .10)
 close(label+' lateral',(dx*delta.z-dz*delta.x)/length,0,.1)
 return p
}

const gate=onMap(253,1737,14)
walk('stone wall',point(gate,0,0,-4),point(gate,0,0,1),3.055)
walk('adjacent gate',point(gate,15.3,0,-4),point(gate,15.3,0,1))
const [[u,v],[U,V]]=boundary[0].slice(-2)
const fence=onMap((u+U)/2,(v+V)/2,Math.atan2(V-v,U-u)/rad)
walk('west fence',point(fence,0,0,-2.5),point(fence,0,0,2),1.99)
const gap=point(fence,.14,0,0)
assert(world.blocked(gap.x,gap.z,gap.y+1,gap.y+1.5),'west fence pickets let a body through')

const relief=field(reliefEdge.x,1,12)
assert(world.blocked(relief.x,relief.z,1.4,2.65),'relief wall has no solid face')
walk('relief guardrail',field(-44,APRON,12),field(-49,APRON,12),2.95)

// Cross the same horizontal span above and below the elevated gallery.
const gallery=(z,y)=>{
 const [u,v]=fromQixin(15.2,z)
 return new Vector3(X(u),y,Z(v))
}
walk('gallery rail',gallery(16.2,bridge),gallery(19.5,bridge),1.52)
walk('below gallery',gallery(16.2,courtyard),gallery(19.5,courtyard))

// Read the seeded tree's actual orientation and size from the scene.
const trees=root.children.find(o=>o.isInstancedMesh&&o.userData.layer==='leaves'&&o.geometry.type==='BoxGeometry')
const trunk=new Matrix4()
trees.getMatrixAt(0,trunk)
trunk.premultiply(trees.matrixWorld)
const base=point(trunk,0,-.5,0),axis=new Vector3().setFromMatrixColumn(trunk,0)
const halfWidth=axis.length()/2
axis.normalize()
const start=base.clone().addScaledVector(axis,-2),end=base.clone().addScaledVector(axis,1)
walk('tree trunk',start,end,2-halfWidth-.235)
world.setLeaves(false)
walk('hidden tree',start,end)
world.setLeaves(true)
assert(world.blocked(base.x,base.z,base.y+.4,base.y+1.6),'tree collision did not return')

// Walk down the cutout from outside the entrance. The lane descends from
// x=-79 to -34, then remains level directly beneath the playing surface.
const below=walk('garage',field(-81,0,43),field(0,GARAGE_FLOOR,43),null,(p,t)=>{
 const x=-81+81*t
 if(x> -79){
  const y=.13+(GARAGE_FLOOR-.13)*Math.min(1,(x+79)/45)
  close('ramp x='+x.toFixed(2),p.y,y,.025)
 }
})
const above=walk('running track',field(-22,APRON,43),field(0,APRON,43),null,p=>close('track',p.y,APRON,.025))
close('overlapping levels',Math.hypot(below.x-above.x,below.z-above.z),0,.01)
close('vertical separation',above.y-below.y,APRON-GARAGE_FLOOR,.025)
console.log('PASS: gate, fence, relief, gallery, foliage, garage ramp and stacked floors')

// Spawn on the real level. Progress is measured in the intended direction
// so sliding along a wall cannot be mistaken for a clear starting position.
assert.equal(walkStarts.length,26)
for(const spawn of walkStarts){
 const {id,u,v,y,yaw}=spawn
 const p=world.spawn(X(u),Z(v),y)
 assert(p,id+' must not start in a wall')
 close(id,p.y,y,.10)
 const dx=-Math.sin(yaw*rad),dz=-Math.cos(yaw*rad)
 for(let j=0;j<60;j++)world.step(p,dx*WALK_SPEED*dt,dz*WALK_SPEED*dt,dt)
 const distance=dx*(p.x-X(u))+dz*(p.z-Z(v))
 // The observatory preset faces a physical 1.3 m wide telescope.
 if(id==='dome')assert(p.grounded&&distance>1.6&&distance<3,id+' must approach and stop at the mount: '+distance)
 else assert(p.grounded&&distance>2.9,id+' first three metres')
}
// Test the actual jump, including a second mid-air key press, landing,
// substeps on slow frames, and collision with thin rails and landing geometry.
{
 const p=world.spawn(above.x,above.z,APRON)
 let high=0,flipped=false
 for(let i=0;i<90;i++){
  const before=p.vy
  world.step(p,0,0,dt,i===0||i===12||i===24)
  if(i===12)assert(p.jumps===2&&p.vy>before,'second impulse')
  if(i===24)assert(p.jumps===2&&p.vy<before,'no third impulse')
  flipped ||= p.flip===1
  high=Math.max(high,p.y-APRON)
 }
 assert(high>1.6&&high<1.78&&flipped,'Double jump height and flip')
 assert.equal(p.jumps,0);assert.equal(p.flip,0)
 let single=0
 for(let i=0;i<65;i++){world.step(p,0,0,dt,i===0);single=Math.max(single,p.y-APRON)}
 assert(single>.75&&single<.86,'Single jump height')
 assert(p.grounded);close('Jump landing',p.y,APRON,.02)
}
{
 const a=gallery(16.2,bridge),b=gallery(20,bridge)
 const p=world.spawn(a.x,a.z,bridge)
 for(let j=0;j<20;j++)world.step(p,(b.x-a.x)*.30,(b.z-a.z)*.30,.095,j===0)
 assert(Math.hypot(p.x-a.x,p.z-a.z)<1.7,'Sprint jump crossed blue rail')
 assert(p.grounded)
}
console.log('PASS:',walkStarts.length,'clear starts, single jumps, double jumps, sprint jumps and landings')

// Launch in twelve directions per start and curve towards nearby scenery.
// Vary the jump timing relative to walls and kerbs. A centre ray alone
// would miss landings on a low edge with only one side of the foot on it.
// At 12 m/s, the garage path with k=6 used to step off a bumper into a lamp.
let frames=0
for(const speed of [WALK_SPEED,RUN_SPEED])for(const start of walkStarts)for(let k=0;k<12;k++){
 const p=world.spawn(X(start.u),Z(start.v),start.y),stride=speed*dt
 for(let i=0;i<270;i++){
  const yaw=start.yaw*rad+k*Math.PI/6+Math.sin(i/50)*.26
  world.step(p,-Math.sin(yaw)*stride,-Math.cos(yaw)*stride,dt,i%105===20)
  assert(Number.isFinite(p.y)&&p.y> -2&&!world.blocked(p.x,p.z,p.y+.36,p.y+1.771),
   'Body overlap '+[start.id,speed,k,i,p.x,p.y,p.z])
  frames++
 }
}
console.log('PASS:',frames,'running and jumping frames without body overlaps')
