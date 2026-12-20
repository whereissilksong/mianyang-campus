// node checks/study-zones.mjs --write regenerates the small shared map when
// the walkable geometry changes. Tests normally compare without writing.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {Vector3} from 'three'
import {root,submit,anchor,onMap} from '../src/shapes.js'
import {landscape} from '../src/terrain.js'
import {buildings} from '../src/buildings.js'
import {landmarks} from '../src/landmarks.js'
import {createWalkWorld} from '../src/walk-world.js'
import {wings,bridges} from '../src/school-floors.js'
import {roomKind} from '../src/interiors.js'
import {X,Z,unit,rad} from '../src/places.js'
import {localHill} from '../src/hill.js'
import {speakerStarts} from '../src/rostrum.js'
import {walkStarts} from '../src/walk-starts.js'
import {treeSeats,studyZone,zones} from '../src/study-zones.js'

// Record the centre lines of the routes painted into the garden and hill
// textures. These paths are not separate meshes in the walk solver.
const nop=()=>{},gradient=()=>({addColorStop:nop})
const painted=[]
function context(){
 let points=[]
 return new Proxy({
  createLinearGradient:gradient,createRadialGradient:gradient,
  beginPath(){points=[]},
  moveTo(x,y){points=[[x,y]]},
  lineTo(x,y){points.push([x,y])},
  stroke(){
   if(points.length<2)return
   const color=this.strokeStyle
   if(color==='#b4a793'||color==='#707981'){
    painted.push([color==='#707981'?'road':'path',this.lineWidth*unit/2,...points.map(p=>localHill(...p))])
   }else if(color==='#ede4cf'&&points.length>12){
    const samples=points.filter((_,i)=>i%4===0||i===points.length-1)
    painted.push(['garden',this.lineWidth*unit/2,...samples])
   }else if(color==='#a2a9a8')painted.push(['south',this.lineWidth*unit/2,...points])
  }
 },{get:(o,k)=>o[k]??nop})
}
globalThis.document={createElement:()=>({getContext:context})}
landscape();buildings();landmarks();submit()
const world=createWalkWorld(root)
const xyz=(g,x,y,z)=>new Vector3(x,y,z).applyMatrix4(g)

// One plan per wing, reused for every storey. Preserve recesses in the dorms
// and the two storeys with no rooms directly below the senior skybridge.
const plans=[...wings,...bridges].map(wing=>{
 const {id,g,w,front,n,pitch,y0,start,half,x,wall,door,drop,approach,side,bridge}=wing
 const [cx,base,cz]=g.elements.slice(12,15)
 const dorm=roomKind(id)==='寝室'
 const rooms=wing.rooms.filter(r=>r.j===(bridge?2:0)).map(r=>[r.cx,r.size,r.facade])
 return {id,cx,cz,base:base+y0,angle:wing.angle,w,front,n,pitch,start,half,x,wall,
  ...(dorm?{dorm}:{}),...(drop?{door,drop,run:approach-1.3}:{}),...(side?{side}:{}),...(bridge?{bridge}:{}),rooms:id==='art'?[]:rooms}
})

// Keep both edges of the rendered path, including the skew side of a junction.
// Collapse collinear edges together, with at most 3 cm deviation in 3D.
const strips=[]
function simplify(line){
 if(line.length<=2)return line
 let max=.03,index=-1
 const a=line[0],b=line.at(-1),d=b.map((v,i)=>v-a[i])
 const length=d.reduce((sum,v)=>sum+v*v,0)
 for(let i=1;i<line.length-1;i++){
  const p=line[i],t=length?d.reduce((sum,v,j)=>sum+v*(p[j]-a[j]),0)/length:0
  const error=Math.hypot(...d.map((v,j)=>p[j]-a[j]-v*t))
  if(error>max){max=error;index=i}
 }
 return index<0?[a,b]:[...simplify(line.slice(0,index+1)).slice(0,-1),...simplify(line.slice(index))]
}
root.traverse(o=>{
 const name=o.name
 if(!['mainAvenue','pedestrianWalk','residentialWalk','residentialRoad','switchbackRoad','远航楼 · 六艺苑侧道','远航楼 · 毓才路沿街铺地'].includes(name))return
 const {attributes:{position:p},index}=o.geometry
 const pt=i=>new Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).toArray()
 if(name==='switchbackRoad'){
  // Arbitrary triangulated bends, including the gym entrance and road apron.
  const vertices=Array.from({length:p.count},(_,i)=>pt(i))
  strips.push(['bend',vertices,Array.from(index.array)])
 }else if(name.startsWith('residential')){
  let line=[]
  const emit=()=>{if(line.length>1)strips.push([name==='residentialRoad'?'road':'path',...simplify(line)])}
  for(let i=0;i<p.count;){
   const a=pt(i),b=pt(i+1),c=pt(i+2)
   const pair=i+5<p.count&&pt(i+3).every((val,j)=>val===c[j])&&pt(i+4).every((val,j)=>val===b[j])
   const first=[...a,...b],second=[...c,...(pair?pt(i+5):c)]
   if(!line.length||line.at(-1).some((val,j)=>val!==first[j])){emit();line=[first]}
   line.push(second)
   i+=pair?6:3
  }
  emit()
 }else{
  const line=[],cols=(o.geometry.parameters?.widthSegments??10)+1
  if(name==='远航楼 · 毓才路沿街铺地'){
   for(let i=0;i<cols;i++)line.push([...pt(i),...pt(i+p.count-cols)])
  }else for(let i=0;i<p.count;i+=cols)line.push([...pt(i),...pt(i+cols-1)])
  strips.push(['path',...simplify(line)])
 }
})
assert.equal(painted.filter(([k])=>k==='road').length,5)
assert.equal(painted.filter(([k])=>k==='garden').length,7)
const file=new URL('../src/study-layout.js',import.meta.url)
const format=(key,list,digits)=>'export const '+key+'=[\n'+list.map(row=>' '+JSON.stringify(row,(_,v)=>typeof v==='number'?+v.toFixed(digits):v)).join(',\n')+'\n]\n'
const snapshot='// Generated from campus meshes by node checks/study-zones.mjs --write\n'+
 format('plans',plans,6)+format('painted',painted,3)+format('strips',strips,3)
if(process.argv.includes('--write'))writeFileSync(file,snapshot)
else assert(readFileSync(file,'utf8').replace(/\r\n/g,'\n')===snapshot,'study layout out of date, run node checks/study-zones.mjs --write')
console.log({plans:plans.length,painted:painted.length,strips:strips.length,bytes:Buffer.byteLength(snapshot)})

let count=0,failures=[]
const totals={}
function check(p,expected,hint){
 const actual=p&&studyZone(p).id
 totals[expected]=(totals[expected]??0)+1
 if(actual!==expected)failures.push({hint,expected,actual,p:p&&[p.x,p.y,p.z].map(n=>n.toFixed(2))})
 count++
}
function spawnAt(q,expected,hint){
 const p=world.spawn(q.x,q.z,q.y)
 check(p,expected,hint)
 if(p)check({x:Math.round(p.x*32)/32,y:Math.round(p.y*32)/32,z:Math.round(p.z*32)/32},expected,hint+' rounded')
}
for(const b of [...wings,...bridges]){
 const {id,g,y0,n,pitch,x,half,start,turn}=b
 for(const room of b.rooms){
  const {matrix,model,number}=room,label=id+'-'+number
  const dorm=roomKind(id)==='寝室'
  const at=(x,z)=>xyz(matrix,x,0,z)
  spawnAt(at(model.x,model.z),dorm?'dorm':'classroom',label)
  if(dorm){
   spawnAt(at(1.1,-5.38),'toilet',label+' shower')
   spawnAt(at(-1.05,-6.81),'dorm',label+' balcony')
  }
 }
 if(!b.bridge){
  for(let j=0;j<n;j++){
   const y=y0+pitch*j,label=id+'-'+j
   spawnAt(xyz(g,x-half/2,y,start+1.17),'gallery',label+' hall')
   if(j<n-1)for(const s of [-1,1]){
    spawnAt(xyz(g,x+s*half/2,y+pitch*(.5+s*.25),(start+turn)/2),'stairs',label+' stairs')
    spawnAt(xyz(g,x+s*half/2,y+pitch*.5,turn-.85),'stairs',label+' turn')
   }
  }
 }
}
for(const [id,expected] of Object.entries({gate:'path',garage:'garage',track1:'field',track2:'field',dome:'dome',ship:'path',courts:'path',northgate:'road',gym:'road',gymroad:'road',slope:'road',pavilion:'path',ming:'path',passage:'path'})){
 const {u,v,y}=walkStarts.find(s=>s.id===id)
 spawnAt(new Vector3(X(u),y,Z(v)),expected,id)
}
for(const {u,v,y,id} of Object.values(speakerStarts))spawnAt(new Vector3(X(u),y,Z(v)),'stage',id)
spawnAt(xyz(onMap(529,1209,10),0,.52,0),'pavilion','pavilion center')
spawnAt(xyz(onMap(356,1421,-77),0,1.19,13),'dining','dining room')

import {WALK_SPEED} from '../src/walk-speeds.js'
import {stairs,crossing,BASE,RISE,flights,stairLink} from '../src/hill.js'
import {groundFrame} from '../src/deck.js'
const first=anchor(52,0,0,90,onMap(526,1714,13,5.8))
const second=anchor(45.5,0,0,90,onMap(449,181,-104))
for(const [i,f] of [first,second].entries()){
 spawnAt(xyz(f,0,6.99,-7.55),'stand','concourse '+i)
 spawnAt(xyz(f,i?15:13,5.19,-1.56),'stairs','aisle '+i)
}
spawnAt(xyz(groundFrame,-54.8,4.3,-70),'stairs','field stair')
spawnAt(xyz(onMap(465,455,40),0,2.772,-15.5),'stairs','senior rear stair')
spawnAt(xyz(onMap(356,1421,-77),23.6,1.82,0),'stairs','dining stair')
const [[u,v],[U,V]]=stairs
const bearing=Math.atan2(V-v,U-u),length=Math.hypot(U-u,V-v)*unit
const path=anchor(X(u),BASE,Z(v),bearing/rad)
spawnAt(xyz(path,length*crossing.lo/2+.45,.27+(RISE/2+.21)/2,3.4),'stairs','long stair')
spawnAt(xyz(path,length*crossing.centre,RISE/2+.5,3.4),'road','midway zebra crossing')
for(const [i,f] of flights.entries()){
 const t=.48
 spawnAt(new Vector3(X(f.x+t*(f.u-f.x)),stairLink(i,t,true),Z(f.z+t*(f.v-f.z))),'stairs','shortcut '+i)
}

// Each landing is reached from a ground spawn by ordinary double jumps.
// The test uses the same foot dynamics and velocity cap as free walking.
for(const tree of treeSeats){
 const g=onMap(tree.u,tree.v,tree.angle)
 const start=xyz(g,4.3,0,0)
 const p=world.spawn(start.x,start.z,start.y)
 assert(p,'tree approach blocked')
 assert.notEqual(studyZone(p).id,'tree')
 for(const limb of tree.limbs){
  const q=xyz(anchor(0,0,0,limb.bearing,g),1.95,limb.top,0)
  const dx=q.x-p.x,dz=q.z-p.z,n=Math.ceil(Math.hypot(dx,dz)*60/WALK_SPEED)
  for(let i=0;i<76;i++){
   const moving=i>=21&&i<21+n
   world.step(p,moving?dx/n:0,moving?dz/n:0,1/60,i===0||i===18)
   if(!p.grounded)assert.notEqual(studyZone(p).id,'tree')
  }
  assert(p.grounded&&Math.abs(p.y-q.y)<.02&&Math.hypot(p.x-q.x,p.z-q.z)<.7,'branch landing missed')
  check(p,'tree','branch '+tree.u)
  spawnAt(q,'tree','branch target '+tree.u)
  assert.equal(studyZone(p).multiplier,20)
  assert.notEqual(studyZone({...p,y:tree.ground}).id,'tree')
 }
}
for(const zone of zones)if(zone.id!=='campus')assert(totals[zone.id],zone.id+' has no walkable sample')
for(const [id,m] of Object.entries({classroom:1,dorm:1.2,path:1.5,stairs:-.5,road:-1,tree:20})){
 assert.equal(zones.find(z=>z.id===id).multiplier,m,id)
}
assert.equal(failures.length,0,JSON.stringify(failures.slice(0,10)))
console.log('PASS',count,'zone checks,',treeSeats.length,'walkable trees,',zones.length,'regions')
