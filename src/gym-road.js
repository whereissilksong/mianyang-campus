import * as T from 'three'
import {X,Z,rad} from './places.js'
import {anchor,box,root,shape} from './shapes.js'
import {gymStations,gymDoor,gymAngle,returnStation} from './gym-route.js'
import {shadeTree,flower,lamp} from './hill-verges.js'
import {localHill} from './hill.js'
import {gymLocal} from './gym-access.js'

// Infill the two pockets between the carriageway and the uphill wall, leaving
// the full gallery width unobstructed. The curve opens into a wider garden.
function galleryEdges(panel){
 const a=gymAngle*rad,c=Math.cos(a),s=Math.sin(a)
 const frame=anchor(X(207),0,Z(554),gymAngle)
 const section=p=>{
  const offset=(p.half+.23)/.46
  const [x,z]=gymLocal(p.u-p.nx*offset,p.v-p.nz*offset)
  return {x,z,y:p.y}
 }
 const near=gymStations.filter(p=>p.y<=gymDoor.level).map(section)
 const east=near.filter(p=>p.x>=gymDoor.x+6.2-.001&&p.x<20.2).reverse()
 const far=gymStations.filter(p=>p.y>=gymDoor.level).map(section)
 const west=far.filter(p=>p.x<=gymDoor.x-6.2+.001&&p.x>=-11&&p.z>=-22.65).reverse()
 const last=east.at(-1),next=near.slice().reverse().find(p=>p.x>20.2)
 function mix(p,q,t){
  return {x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t,y:p.y+(q.y-p.y)*t}
 }
 east.push(mix(last,next,(20.2-last.x)/(next.x-last.x)))
 const cap=west[0].y
 west.unshift({x:-20.2,z:-18.55,y:cap},{x:-16.7,z:-19,y:cap},{x:-13,z:-20.68,y:cap})
 const local=(p,t)=>{
  const height=Math.min(p.y,gymDoor.level)
  return [p.x,height+(p.y-height)*t,-15.60+(p.z+15.60)*t]
 }
 function pt(p,t,h=0){
  const [x,y,z]=local(p,t)
  return [X(207)+c*x-s*z,y+h,Z(554)+s*x+c*z]
 }
 for(const strip of [east,west]){
  for(let i=1;i<strip.length;i++){
   const p=strip[i-1],q=strip[i]
   for(const [lo,hi,shade] of [[0,.14,'#d6c8b0'],[.14,.19,'#f6ecd5'],[.19,.8,'#8fb565'],[.8,.85,'#f6ecd5'],[.85,1,'#dccbb1']]){
    panel(shade,pt(p,lo),pt(q,lo),pt(q,hi),pt(p,hi))
   }
   if(q.x<=-10.95)panel('#b5a68e',pt(p,1),pt(q,1),pt(q,1,-5),pt(p,1,-5))
   // Low clipped greenery stays below the road rail and clear of the doors.
   const count=Math.round((q.x-p.x)/1.15)
   for(let j=0;j<count;j++){
    const [x,y,z]=local(mix(p,q,(j+.5)/count),.5)
    if(x>10&&j%2===0){
     box(frame,'#e3dbcc',x,y+.23,z,.95,.48,.72)
     flower(frame,x,y+.32,z,j)
    }else shape(frame,'shrub',i%3===1?'#54944e':'#68a44b',x,y+.13,z,1,.66,1.04,0,'leaves')
   }
  }
  for(const p of [strip[0],strip.at(-1)]){
   panel('#b5a68e',pt(p,0),pt(p,1),pt(p,1,-5),pt(p,0,-5))
  }
 }
}

// A short parking apron extends straight past the bend. The Vlog shows
// parked cars beyond the left turn. The visible junction is reproduced,
// while the extent of the parking bays is estimated.
function parkingApron(pave,panel,edge){
 const height=32.22
 function at(l,c){
  const [u,v]=localHill(l,c)
  return [X(u),height,Z(v)]
 }
 const A=at(-312,228.27),B=at(-312,245),C=at(-347,245),D=at(-347,228.27)
 const join=returnStation-14
 const front=i=>edge(gymStations[i],-1)
 pave(A,B,C,D)
 for(let i=join;i<returnStation;i++)pave(front(i),front(i+1),A)
 pave(A,B,front(join))
 const side=(a,b)=>{
  const low=([x,y,z])=>[x,y-8,z]
  panel('#b2a18a',a,low(a),low(b),b)
 }
 for(const [a,b] of [[B,C],[C,D],[D,A],[A,front(returnStation)],[B,front(join)]])side(a,b)
 const g=anchor(D[0],height,D[2],-14)
 box(g,'#d0c3aa',8.05,.044,.04,16.2,.19,.23)
 box(g,'#d0c3aa',8.05,.044,7.61,16.15,.19,.23)
 box(g,'#c9b997',.24,.18,3.86,.54,.42,7.63)
 for(let i=0;i<7;i++)flower(g,.26,.28,.67+i,1+i)
 for(let i=0;i<3;i++){
  const x=3.14+i*5.46
  box(g,'#f9eee0',x+2.54,.007,1.34,.085,.016,2.48)
  const car=anchor(x,0,1.36,0,g)
  const c=['#ece8de','#466788','#d9e0e1'][i]
  box(car,c,0,.628,0,4.36,.76,1.81)
  box(car,'#38505c',0,1.202,0,2.69,.54,1.73)
  box(car,c,0,1.502,0,2.49,.093,1.76)
  for(const s of [-1,1]){
   box(car,'#f9f4cf',-2.2,.69,.54*s,.045,.19,.46)
   box(car,'#a12e25',2.19,.73,.56*s,.05,.2,.48)
   for(const t of [-1,1])shape(car,'cylinder','#414544',1.39*t,.34,.869*s,.64,.227,.64,0,'body',90)
  }
 }
 for(const d of [1.36,7.5,13.66])shadeTree(g,d,.06,7.63,Math.floor(d),1.22)
}

// Build the pavement, road markings and retaining edges from common sections.
// A section remains normal to the centreline through the hairpin.
export function gymRoad(pave,ink){
 const pos=[],paint=[],indices=[],color=new T.Color()
 const end=gymStations.at(-1).dist
 function panel(shade,a,b,c,d){
  const i=pos.length/3
  color.set(shade)
  for(const p of [a,b,c,d]){
   pos.push(...p)
   paint.push(color.r,color.g,color.b)
  }
  indices.push(i,i+1,i+2,i+2,i+3,i)
 }
 const loc=(p,w,h=0)=>[X(p.u)+p.nx*w,p.y+h,Z(p.v)+p.nz*w]
 const edge=(p,s,d=0,h=0)=>loc(p,(p.half+d)*s,h)
 parkingApron(pave,panel,edge)
 const previous=[-10,-10]
 for(let i=1;i<gymStations.length;i++){
  const a=gymStations[i-1],b=gymStations[i]
  const mouth=a.dist>end-3
  const lobby=a.y===gymDoor.level&&b.y===gymDoor.level
  pave(edge(a,-1),edge(a,1),edge(b,1),edge(b,-1))
  const at=(d,w)=>{
   const t=(d-a.dist)/(b.dist-a.dist),x=loc(a,w),y=loc(b,w)
   return x.map((v,k)=>v+(y[k]-v)*t)
  }
  if(a.dist<40)ink.stroke(at,a.dist,b.dist,-.065,.065,'#e3ca87')
  else ink.dashed(at,a.dist,b.dist,1)
  for(const start of [5.6,12.8,67,75])ink.comb(at,a.dist,b.dist,start)
  for(const s of [-1,1]){
   const A=(d,h)=>edge(a,s,d,h),B=(d,h)=>edge(b,s,d,h)
   if(s===-1&&i>returnStation-14&&i<=returnStation)continue
   // Vertical aprons and a limestone coping cover the edge of the cut.
   panel('#b4a28f',A(0,0),B(0,0),B(0,-18),A(0,-18))
   if(mouth||lobby&&s<0)continue
   panel('#f9f6e9',A(-.285,.016),A(-.115,.016),B(-.115,.016),B(-.285,.016))
   panel('#e7d7ba',A(0,0),A(0,.16),B(0,.16),B(0,0))
   panel('#eee1c7',A(0,.16),A(.23,.16),B(.23,.16),B(0,.16))
   panel('#bda78e',A(.23,.16),A(.23,-.42),B(.23,-.42),B(.23,.16))
   // Keep the sheltered doorway flush and open to the carriageway.
   const [x,y,z]=A(.115),[u,v,w]=B(.115)
   const run=Math.hypot(u-x,w-z),rise=v-y,heading=Math.atan2(w-z,u-x)/rad
   const g=anchor(x,y,z,heading)
   const beam=(shade,h,t)=>box(g,shade,run/2,rise/2+h,0,Math.hypot(run,rise)+.034,t,t,0,'body',Math.atan2(rise,run)/rad)
   // The downhill footage shows a tree-lined retaining wall opposite
   // the entrance, then a low bed between the two roads at the bend.
   if(s===1&&(a.dist<38||a.dist>end-73)){
    const ang=Math.atan2(rise,run)/rad
    const length=Math.hypot(run,rise)+.035
    box(g,'#b3a68e',run/2,rise/2-.84,.67,length,2.45,1.32,0,'body',ang)
    const n=Math.ceil(run/.93)
    for(let k=0;k<n;k++){
     const f=(k+.5)/n
     flower(g,run*f,rise*f+.28,.55,k+i)
    }
    if(i%3===1)shadeTree(g,.24,0,1.13,i,1.27)
    if(i%11===0)lamp(g,run*.49,rise*.49,1)
    continue
   }
   // The stepped red boundary wall immediately behind the verge protects
   // this side. Do not erect another guardrail in front of it.
   if(s===-1&&i>returnStation){
    const L=Math.hypot(run,rise),angle=Math.atan2(rise,run)/rad
    box(g,'#bbac96',run/2,rise/2-.4,-.68,L+.024,.96,1.42,0,'body',angle)
    if(i%4===0)flower(g,run/2,rise/2+.03,-.61,i)
    continue
   }
   beam('#775a43',1.05,.105)
   beam('#917456',.63,.065)
   const post=t=>box(g,'#80654c',run*t,.59+rise*t,0,.096,.92,.096)
   const j=s===1?0:1
   if(a.dist-previous[j]>1.82||run>2.6){
    const count=Math.ceil(run/2.58)
    for(let k=0;k<count;k++)post(k/count)
    previous[j]=a.dist+(b.dist-a.dist)*(count-1)/count
   }
   if(b.dist>end-6||s<0&&b.y===gymDoor.level&&a.y<b.y)post(1)
  }
 }
 const last=gymStations.at(-1)
 panel('#b4a28f',edge(last,-1),edge(last,1),edge(last,1,0,-1),edge(last,-1,0,-1))
 galleryEdges(panel)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(paint,3))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 const road=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 road.receiveShadow=true
 root.add(road)
}
