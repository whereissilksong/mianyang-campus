import {gymDrive,doorProgress} from '../src/gym-drive.js'
import {gymStations,gymDoor} from '../src/gym-route.js'
import {APRON,SPORTS_BASE,GARAGE_FLOOR} from '../src/sports-levels.js'
import assert from 'node:assert/strict'
import {byId,places,unit,rad} from '../src/places.js'
import {boundary} from '../src/walls.js'
import {elevation,approach,stairs,bends,roadLegs,roadLevels,slopeWalk,cross,RISE,BASE,nearest,FAMILY_DROP,familyEdge,stairGrade,shortcut,stairLink,flights,roadGrade,legs,crossing} from '../src/hill.js'
import {angles,photos} from '../src/viewpoints.js'
const close=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' vs '+b)
assert.equal(places.length,57)
for(const p of places){
 assert([p.x,p.z,p.height,p.size].every(Number.isFinite),p.id)
 assert(angles[p.id]||p.id==='garage',p.id)
}
for(const id of Object.keys(photos))assert(byId[id])
for(const [name,path] of Object.entries({approach,stairs,lowerRoad:bends,shortcut})){
 let previous=-Infinity,count=0
 for(let j=1;j<path.length;j++)for(let i=0;i<=300;i++){
  const t=i/300,[x,v]=path[j].map((c,k)=>c*t+path[j-1][k]*(1-t))
  const h=elevation(x,v)
  assert(h>=previous-.000001,name+' downhill at '+[x,v])
  previous=h;count++
 }
 console.log(name,count,'samples to',previous.toFixed(2),'m')
}
close(elevation(529,1209)-elevation(575,1413),3.1)
close(elevation(531,1283),8.9)
close(elevation(531,1319),5.8)
for(const [x,y] of byId.staff.parts)close(elevation(449,181)-elevation(x,y),FAMILY_DROP)
assert.deepEqual(roadLegs,[0,1])
for(const [i,level] of [15.10,18.90,26.90].entries()){
 close(roadLevels[i],level)
 close(elevation(...bends[i])+.5,level)
}
for(const j of roadLegs){
 const leg=legs[j]
 assert(leg.length>leg.lo+leg.hi)
 if(roadLegs.includes(j-1))close(leg.lo,legs[j-1].hi)
 for(let k=0;k<=100;k++){
  const t=k/100,pt=bends[j].map((c,i)=>c+t*(bends[j+1][i]-c))
  const deck=BASE+roadGrade(j,t)*RISE+.5
  close(elevation(...pt)+.5,deck)
  if(t*leg.length<=leg.lo)close(deck,roadLevels[j])
  if((1-t)*leg.length<=leg.hi)close(deck,roadLevels[j+1])
 }
}
close(legs[1].end,0)
assert.equal(legs.length,2)
let walkHeight=-Infinity
const traverse=legs[0].length+flights[0].length+flights[1].length
for(let i=0;i<=2048;i++){
 const {u,v,y,onStairs}=slopeWalk(i/2048)
 assert(y>=walkHeight-.00001,'Slope walk descends')
 const line=onStairs?(i/2048<(legs[0].length+flights[0].length)/traverse?shortcut.slice(0,2):shortcut.slice(1)):bends.slice(0,2)
 close(nearest(u,v,...line)[1],0)
 walkHeight=y
}
close(slopeWalk(0).y,roadLevels[0])
close(slopeWalk(legs[0].length/traverse).y,stairLink(0,0,true))
close(slopeWalk(1-flights[1].length/traverse).y,stairLink(0,1,true))
close(walkHeight,stairLink(1,1,true))
for(let j=0;j<2;j++){
 for(const n of [0,1])close(stairLink(j,n),elevation(...shortcut[j+n]))
}
close(stairLink(0,1,true),stairLink(1,0,true))
close(stairLink(1,1,true),BASE+RISE+.093)
const hits=new Set()
for(const path of [...boundary,familyEdge])for(let i=1;i<path.length;i++){
 const a=path[i-1],b=path[i],steps=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1]))
 for(let j=0;j<=steps;j++){
  const x=a[0]+(b[0]-a[0])*j/steps,z=a[1]+(b[1]-a[1])*j/steps
  for(const p of places)for(const [u,v,w,d,r] of p.parts){
   const m=Math.cos(r*rad),s=Math.sin(r*rad)
   const dx=Math.abs((x-u)*m+(z-v)*s)-w/2,dz=Math.abs((z-v)*m-(x-u)*s)-d/2
   if(dx<1&&dz<1)hits.add(p.id+' at '+a+' to '+b)
  }
  for(const route of [bends,shortcut,stairs,approach])for(let k=1;k<route.length;k++)
   if(nearest(x,z,route[k-1],route[k])[1]<11)hits.add('path '+a+' to '+b)
 }
}
assert.deepEqual([...hits],[])
// Match the two triangles in each cell of the shared 300 x 406 ground mesh.
function ground(u,v){
 const du=2080/300,dv=2660/406
 const U=(u+608)/du,V=(v+305)/dv,x=U%1,y=V%1
 const h=(i,j)=>elevation((Math.floor(U)+i)*du-608,(Math.floor(V)+j)*dv-305,true)
 return x+y<=1?h(0,0)*(1-x-y)+h(1,0)*x+h(0,1)*y:h(1,1)*(x+y-1)+h(1,0)*(1-y)+h(0,1)*(1-x)
}
function examine(name,path,width,level){
 let min=Infinity,point,count=0
 for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)
  for(let i=0;i<=400;i++)for(let k=-4;k<=4;k++){
   const t=i/400,off=k*width/(8*unit*len)
   const x=a[0]+t*dx-off*dz,z=a[1]+t*dz+off*dx
   const gap=level(t,j,x,z)-ground(x,z)
   if(gap<min){min=gap;point=[x,z].map(n=>+n.toFixed(2))}
   count++
  }
 }
 console.log(name,count,'terrain clearance',min.toFixed(3),'m at',point)
 return min
}
const margins=[
 examine('lower switchback',bends,6.85,(f,j)=>BASE+roadGrade(j-1,f)*RISE+.5),
 examine('shortcut',shortcut,2.21,(f,j)=>stairLink(j-1,f,true)),
 examine('crossing',cross,7.65,()=>BASE+RISE/2+.5),
 examine('long stair',stairs,11.6,f=>{
  if(f>=crossing.lo&&f<=crossing.hi)return BASE+RISE/2+.48
  const l=Math.hypot(stairs[0][0]-stairs[1][0],stairs[0][1]-stairs[1][1])*unit
  const high=f>=crossing.hi,landing=high?.95:1.22
  const run=l*(high?1-crossing.hi:crossing.lo)/6,x=(high?f-crossing.hi:f)*l
  const i=Math.min(5,Math.floor(x/run)),j=Math.max(0,Math.ceil((x-run*i-landing)/((run-landing)/16)))
  return BASE+(high?RISE/2+.48:.27)+(i+j/16)*(RISE/2+(high?-.21:.21))/6
 }),
 examine('gardens',[[531,1319],[531,1283]],15.7,f=>5.936+Math.ceil(f*20)*.155),
 examine('Mingzhi steps',[[639,1319],[639,1283]],11.1,f=>5.936+Math.ceil(f*20)*.155),
 examine('arts',[[462,1324],[462,1288]],13.4,f=>6.577+Math.ceil(f*16)*.15),
 examine('residence',[[439,1133],[439,1106]],14.1,f=>8.953+Math.ceil(f*10)*.1725),
 examine('avenue',approach.slice(0,7),12.55,(t,j,x,z)=>elevation(x,z)+.079)
]
assert.ok(margins.every(x=>x>-.015),'Terrain is poking through a walk surface')
for(let u=330;u<=452;u+=2)close(ground(u,721),BASE)

close(APRON,SPORTS_BASE+.10)
close(GARAGE_FLOOR,-.8)
close(gymStations[0].u,cross[0][0])
close(gymStations[0].v,cross[0][1])
close(gymStations[0].y,BASE+RISE/2+.5)
close(gymDrive(doorProgress).y,gymDoor.level)
close(gymDrive(0).y,roadLevels[0])
close(gymDrive(1).y,gymStations.at(-1).y)
let prev=-Infinity
for(let i=0;i<=4096;i++){
 const {u,v,y}=gymDrive(i/4096)
 assert([u,v,y].every(Number.isFinite))
 assert(y>=prev-.00001,'Road descends at '+[u,v,y,prev])
 prev=y
}
let minGap=Infinity,sampleCount=0
for(let i=1;i<gymStations.length;i++){
 const a=gymStations[i-1],b=gymStations[i]
 for(let k=0;k<=20;k++)for(let n=-4;n<=4;n++){
  const t=k/20,s=n/4
  const axis=(p,key,normal)=>p[key]+p[normal]*s*p.half/unit
  const u=axis(a,'u','nx')*(1-t)+axis(b,'u','nx')*t
  const v=axis(a,'v','nz')*(1-t)+axis(b,'v','nz')*t
  minGap=Math.min(minGap,a.y*(1-t)+b.y*t-ground(u,v))
  sampleCount++
 }
}
assert(minGap>.04,'Gym road intersects terrain')
console.log('gym road',sampleCount,'samples, clearance',minGap.toFixed(3),'m, entrance',gymDrive(doorProgress).y)
