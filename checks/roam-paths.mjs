import {WALK_SPEED,RUN_SPEED} from '../src/walk-speeds.js'
// node checks/roam-paths.mjs [long narrow road ...]
// Use the production campus and controller. Only canvas paint is stubbed.
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {root,submit,onMap} from '../src/shapes.js'
import {landscape} from '../src/terrain.js'
import {buildings} from '../src/buildings.js'
import {landmarks} from '../src/landmarks.js'
import {createWalkWorld} from '../src/walk-world.js'
import {unit,X,Z,rad} from '../src/places.js'
import {localHill,BASE,RISE,stairs,crossing,shortcut,stairLink,bends,roadLevels,approach,elevation,fieldLaneLift,UPPER_RAISE,UPPER_LEVEL} from '../src/hill.js'
import {gymStations,gymDoor} from '../src/gym-route.js'
import {gymMap,lowerLevel,middle} from '../src/gym-access.js'
import {passagePath,courtyard,bridge,walkTop} from '../src/qixin-walk.js'
import {fromQixin} from '../src/residence-layout.js'
import {groundFrame} from '../src/deck.js'
import {APRON} from '../src/sports-levels.js'

const nop=()=>{}
const context=new Proxy({createLinearGradient:()=>({addColorStop:nop})},{get:(o,k)=>o[k]??nop})
globalThis.document={createElement:()=>({getContext:()=>context})}
landscape()
buildings()
landmarks()
submit()
root.updateMatrixWorld(true)
const world=createWalkWorld(root)
const point=(u,v,y)=>new Vector3(X(u),y,Z(v))
const atQixin=(x,z,y)=>point(...fromQixin(x,z),y)
const atField=(x,y)=>new Vector3(x,y,-70).applyMatrix4(groundFrame)

// The broad stair has a centre divider and an upper planting strip.
// Walk both lanes across the zebra crossing and past the last riser.
const [[u,v],[U,V]]=stairs
const angle=Math.atan2(V-v,U-u),c=Math.cos(angle),s=Math.sin(angle)
const length=unit*Math.hypot(U-u,V-v)
function longLane(offset){
 const at=(d,y)=>new Vector3(X(u)+d*c-offset*s,y,Z(v)+d*s+offset*c)
 const path=[at(-.35,BASE+.27)]
 for(let i=1;i<6;i++)path.push(at(length*crossing.lo*i/6+.45,BASE+.27+i*(RISE/2+.21)/6))
 path.push(at(length*crossing.centre,roadLevels[2]))
 for(let i=0;i<6;i++)path.push(at(length*(crossing.hi+(1-crossing.hi)*i/6)+.45,BASE+RISE/2+.48+i*(RISE/2-.21)/6))
 path.push(at(length+.75,BASE+RISE+.27))
 return path
}

// Continue through the turning pad and keep to one side of the road markings.
const junction=point(327.5,700.305,walkTop)
const lane=(u,v,y,{nx,nz})=>point(u+.72*nx/unit,v+.72*nz/unit,y)
const road=[
 point(287.5,694,11.56),point(312,700.675,13.64),junction,point(341,698.85,15.09),
 point(...bends[0],roadLevels[0]),point(...bends[1],roadLevels[1]),
 lane(...bends[2],roadLevels[2],gymStations[0]),
 ...gymStations.map(p=>lane(p.u,p.v,p.y,p))
]
const half=5.65/(2*unit)
const left=[237+half*Math.sin(-20*rad),674.8-half*Math.cos(-20*rad)]
const right=[u-(.6*c-6.5*s)/unit,v-(.6*s+6.5*c)/unit]
// Full-height junction at the family wall, along the teaching wing,
// through the blue-rail bend, then around the end of the running track.
const atTop=p=>point(...localHill(...p),BASE+RISE+fieldLaneLift(p[1])+.11)
const lobby=onMap(465,455,40)
function rearFlight(x){
 const at=(d,y)=>new Vector3(x,y,-d).applyMatrix4(lobby)
 return [at(-13,.093),at(-7,.84),at(9.7,.84),at(15.5,(.84+UPPER_RAISE+.104)/2),
  at(22,UPPER_RAISE+.104),at(24.4,UPPER_RAISE+.093)]
}
const high=p=>point(...localHill(...p),UPPER_LEVEL+.093)
const sideLane=p=>{
 const q=localHill(...p)
 return point(...q,elevation(...q)+.093)
}
const corner=Array.from({length:11},(_,i)=>[-116+12*Math.sin(i*Math.PI/20),223+12*Math.cos(i*Math.PI/20)])
const park=([x,z,h=.052])=>point(x,z,8.9+h)
const routes={
 pavilion:[[531,1274],[523,1256],[523,1242],[526,1226],[527,1221],[529,1209,.52],
  [531,1197],[532,1192],[535,1181],[547,1165],[559,1150]].map(park),
 westGrove:[[495,1216],[482,1210],[480,1191],[485,1163],[501,1153],[516,1161],[521,1177],[535,1181]].map(park),
 eastGrove:[[584,1169],[587,1194],[579,1212],[568,1227],[551,1232],[541,1224]].map(park),
 rearLeft:rearFlight(-2.1),rearRight:rearFlight(2.1),
 rearCourt:[...rearFlight(0),...[[-7,237],[-23,220],[-38,183],[-44,150],[-48,115],[-64,99],[-40,94],[-32,94],[-32,76],[-32,40]].map(high)],
 rearGarden:[[-7,237],[14,215],[48,193],[68,172],[102,94],[102,72]].map(high),
 rearEast:[[-7,237],[6,266],[32,292],[39,301],[47,307],[61,315],[81,324],[72,345],[56,374]].map(sideLane),
 summit:[[-143,235],...corner,[-104,204],[-106.85,192],[-108.8,185],[-110.1,174],[-110.35,163],
  [-110.35,150],[-109.8,133],[-108.6,117],[-107,97],[-107,91],[-109,88],[-111,85],
  [-114,82.65],[-118,80.2],[-126,77],[-143,67],[-150,61],[-157,50],[-167,26],
  [-176,1],[-181,-25],[-191,-29],[-196,-33],[-199,-39],[-199,-105]].map(atTop),
 topLink:[[-104,223],[-104,234],[-98,245],[-95,258],[-90,276],[-82,291],[-92,292],[-128,294],[-137,301]].map(atTop),
 gymParking:[point(...localHill(-338,238),32.22),point(...localHill(-313,238),32.22),
  point(...localHill(-296,238),32.55)],
 gymUpper:[point(...gymMap(gymDoor.x,-gymDoor.depth),gymDoor.level),
  point(...gymMap(gymDoor.x,-19.35),gymDoor.level),point(...gymMap(gymDoor.x,-17.22),gymDoor.level+.64)],
 long:longLane(3.4),longLeft:longLane(-4),longEdge:longLane(-5),
 narrow:shortcut.map((a,i)=>point(...a,stairLink(i===2?1:0,i===0?0:1,true))),
 road,
 gym:[point(...middle(left,right),BASE+.295),point(...gymMap(9,20.1),lowerLevel)],
 gallery:[atQixin(4.3,44,courtyard),...passagePath.map(p=>point(...p)),junction],
 side:[atQixin(8.2,8.96,courtyard),atQixin(8.2,14.65,bridge),atQixin(8.2,16.2,bridge)],
 arts:approach.map(a=>point(...a,elevation(...a)+.079)),
 garden:[point(531,1324,APRON),point(531,1280,9.07)],
 ming:[point(639,1324,APRON),point(639,1280,9.07)],
 field:[atField(-57.85,3.47),atField(-53.05,3.47+7*(APRON-3.47)/15),atField(-42,APRON)]
}

// A route is a sequence of target coordinates, never a sequence of teleports.
// Each run gets one spawn and supplies only horizontal displacement thereafter.
const dt=1/60
function location({x,y,z}){
 return 'guide ('+(x/unit+432).toFixed(2)+', '+(z/unit+1025).toFixed(2)+'), y='+y.toFixed(3)
}
function walk(path,speed){
 const start=path[0],p=world.spawn(start.x,start.z,start.y)
 assert(p,'Spawn failed at '+location(start))
 const gap=target=>Math.hypot(p.x-target.x,p.z-target.z)
 function checkLevel(target){
  assert(gap(target)<.16&&Math.abs(p.y-target.y)<.27,'Expected '+location(target)+', reached '+location(p))
 }
 checkLevel(start)
 let frames=0
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z
  const count=Math.ceil(Math.hypot(dx,dz)/(speed*dt))
  for(let j=1;j<=count;j++){
   const last=p.y
   world.step(p,dx/count,dz/count,dt,false)
   frames++
   if(!p.grounded)assert.fail('Lost contact with the floor at '+location(p))
   const drift=Math.hypot(p.x-a.x-dx*j/count,p.z-a.z-dz*j/count)
   if(!(drift<.16&&Math.abs(p.y-last)<.36&&p.y>=Math.min(a.y,b.y)-.32&&p.y<=Math.max(a.y,b.y)+.32))
    assert.fail('Segment '+i+', frame '+frames+', '+location(p)+', drift='+drift.toFixed(3)+', previous y='+last.toFixed(3))
  }
  checkLevel(b)
 }
 for(let i=0;i<20;i++)world.step(p,0,0,dt,false)
 assert(p.grounded,'Not grounded at '+location(p))
 checkLevel(path.at(-1))
 return frames
}
const selected=process.argv.slice(2),failures=[]
let runs=0,frames=0
for(const name of selected.length?selected:Object.keys(routes)){
 const path=routes[name]
 assert(Array.isArray(path),'Unknown route '+name)
 const before=failures.length
 for(const speed of [WALK_SPEED,RUN_SPEED])for(const reverse of [false,true]){
  try{
   frames+=walk(reverse?[...path].reverse():path,speed)
   runs++
  }catch(error){
   const detail=name+' '+(reverse?'down':'up')+' at '+speed+' m/s: '+error.message
   console.error(detail)
   failures.push(detail)
  }
 }
 if(before===failures.length)console.log(name,'OK, both directions at',WALK_SPEED,'and',RUN_SPEED,'m/s')
}
assert.equal(failures.length,0,'Free walk failures (see coordinates above)')
console.log(runs,'free walks passed,',frames,'moving frames at 60 Hz')
