import * as T from 'three'
import {bends,legs,flights,roadLegs,cross,roadHalf,roadLevels,roadProfile,roadGrade,RISE,BASE} from './hill.js'
import {X,Z,rad} from './places.js'
import {box,root,anchor,texture} from './shapes.js'
import {shadeTree,flower,tyreBend,warning,lamp} from './hill-verges.js'
import {markings} from './hill-markings.js'
import {gymRoad} from './gym-road.js'

// The lower approach turns once, at the foot of the narrow stairs,
// and then continues straight through the crossing towards the gym.
export function switchbacks(){
 const ink=markings()
 const pos=[],uv=[],indices=[],footings=[]
 function vertex(p){
  pos.push(...p);uv.push(p[0]/7,p[2]/7)
 }
 function panel(a,b,c,d){
  const i=pos.length/3
  for(const p of d?[a,b,c,d]:[a,b,c])vertex(p)
  indices.push(i,i+1,i+2)
  if(d)indices.push(i+2,i+3,i)
 }
 // Use the road vertices themselves for the retaining faces. A tilted
 // rectangular beam ends short of an adjoining horizontal one on a grade.
 function support(a,b){
  const down=([x,y,z])=>[x,y-4.8,z]
  footings.push(...a,...b,...down(a),...down(a),...b,...down(b))
 }
 const w=roadHalf,R=4.8,arcRadius=4.6
 const [[cu,cv],[du,dv]]=cross
 const axis=Math.atan2(cv-dv,cu-du)
 const crossPoint=(d,t=0)=>[X(du)+t*Math.cos(axis)-d*Math.sin(axis),roadLevels[2],Z(dv)+t*Math.sin(axis)+d*Math.cos(axis)]
 function beam(a,b,color,y,h,w){
  const dx=b[0]-a[0],dz=b[2]-a[2],span=Math.hypot(dx,dz)
  const g=anchor(a[0],a[1],a[2],Math.atan2(dz,dx)/rad)
  box(g,color,span/2,y,0,span,h,w)
 }
 for(const j of roadLegs){
  const {theta,length,start,end,lo,hi}=legs[j]
  const x=X(bends[j][0]),z=Z(bends[j][1]),bottom=roadLevels[j]
  const g=anchor(x,bottom,z,theta/rad)
  const pt=(t,s,h)=>[x+t*Math.cos(theta)-s*Math.sin(theta),bottom+h,z+t*Math.sin(theta)+s*Math.cos(theta)]
  const a=lo,b=length-hi,rise=roadLevels[j+1]-bottom
  const stations=roadProfile[j]
  for(let i=1;i<stations.length;i++){
   const p=stations[i-1],q=stations[i]
   panel(pt(p.d,-w,p.h),pt(p.d,w,p.h),pt(q.d,w,q.h),pt(q.d,-w,q.h))
   for(const s of [-w,w])support(pt(p.d,s,p.h),pt(q.d,s,q.h))
   const at=(d,s)=>pt(d,s,p.h+(q.h-p.h)*(d-p.d)/(q.d-p.d))
   if(j===1){
    ink.stroke(at,p.d,q.d,-.065,.065,'#e2ca8c')
    for(const d of [a+2,a+9.3])ink.comb(at,p.d,q.d,d)
   }else{
    ink.dashed(at,p.d,q.d)
    ink.comb(at,p.d,q.d,b-8.1)
    ink.comb(at,p.d,q.d,a+3)
   }
  }
  // No turning disc on the through road. Widen the last level section from
  // 7.30 to 8.12 m, matching the centre, bearing and width of the cross street.
  if(j===1){
   panel(pt(b,-w,rise),pt(b,w,rise),crossPoint(4.06),crossPoint(-4.06))
   for(const side of [-1,1]){
    const join=(from,to,shade,y,h,d)=>beam(pt(b,side*from,rise),crossPoint(side*to),shade,y,h,d)
    support(pt(b,side*w,rise),crossPoint(side*4.06))
    join(w-.145,4.05,'#eee1c7',.036,.366,.31)
    join(w-.155,4.05,'#715843',1.032,.101,.12)
    join(w-.155,4.05,'#80634b',.61,.064,.074)
    join(w-.56,3.82,'#f3efdf',.006,.024,.104)
    beam(crossPoint(side*3.82),crossPoint(side*3.86,4.7),'#f9f6e9',.018,.06,.17)
    const p=pt(b,side*(w-.155),rise),q=crossPoint(side*4.05)
    for(const t of [.5,1]){
     const base=anchor(p[0]+(q[0]-p[0])*t,q[1],p[2]+(q[2]-p[2])*t,axis/rad)
     box(base,'#795f48',0,.585,0,.11,.956,.11)
    }
   }
  }
  // Retaining structure under the wearing course. Kerb and rails follow the
  // same grade changes rather than projecting across the corner.
  if(j===1)ink.stroke((d,s)=>pt(d,s,rise),b,length,-.065,.065,'#e2ca8c')
  // Tree trunks and flowerbeds sit outside the white edge lines.
  for(const side of [-1,1]){
   for(let t=a+2,k=0;t<b-1;t+=6.25,k++){
    const h=RISE*roadGrade(j,t/length)+BASE+.5-bottom
    if(j===1&&side===-1&&k===3)warning(g,t,h,side*4.43,true)
    else if(k%5===2&&side===1)lamp(g,t,h,side*4.43)
    else shadeTree(g,t,h,side*4.92,k,1.42)
   }
   for(let t=a+.45,k=0;t<b;t+=1,k++){
    const h=RISE*roadGrade(j,t/length)+BASE+.5-bottom
    flower(g,t,h+.14,side*4.19,k)
   }
  }
  for(const side of [-1,1]){
   function edge(u,v,h,dh){
    if(v-u<.035)return
    const ang=Math.atan2(dh,v-u)/rad,L=Math.hypot(v-u,dh)
    const beam=(color,y,depth,width,d)=>box(g,color,(u+v)/2,h+dh/2+y,side*d,L+.024,depth,width,0,'body',ang)
    beam('#eee1c7',.036,.366,.31,w-.145)
    beam('#f3efdf',.006,.024,.104,w-.56)
    const uphill=j===1&&side===1
    beam('#aaa08d',uphill?.06:-.93,uphill?3.44:2.18,1.43,w+.71)
    if(uphill)beam('#63904a',1.87,.5,1.24,w+.66)
    if(j===1)return
    beam('#d1d2c7',1.032,.075,.089,w-.155)
    beam('#d1d2c7',.61,.064,.074,w-.155)
    const count=Math.ceil((v-u)/3.2)
    for(let k=0;k<=count;k++)box(g,'#d3d5c7',u+(v-u)*k/count,h+.585+dh*k/count,side*(w-.155),.11,.956,.11)
   }
   edge(Math.max(5.08,start*w*side),a,0,0)
   for(let i=1;i<stations.length;i++){
    const p=stations[i-1],q=stations[i]
    edge(p.d,q.d,p.h,q.h-p.h)
   }
   if(j!==1)edge(b,length-Math.max(5.08,end*w*side),rise,0)
  }
 }
 for(const [i,[u,v]] of bends.entries()){
  if(i===2)continue
  const x=X(u),z=Z(v),h=roadLevels[i]
  const g=anchor(x,h,z)
  function guard(left,right){
   const count=Math.ceil((right-left)*arcRadius/1.32),step=(right-left)/count
   const midR=arcRadius*Math.cos(step/2),span=2*arcRadius*Math.sin(step/2)
   for(let n=0;n<count;n++){
    const mid=left+(n+.5)*step
    const f=anchor(midR*Math.cos(mid),0,midR*Math.sin(mid),mid/rad+90,g)
    box(f,'#eee1c7',0,.092,0,span+.04,.203,.286)
    for(const y of [.61,1.033])box(f,'#715843',0,y,0,span+.03,.087,.105)
   }
   for(let n=0;n<=count;n++){
    const a=left+n*step
    box(g,'#725846',arcRadius*Math.cos(a),.548,arcRadius*Math.sin(a),.097,1.06,.097,a/rad)
   }
  }
  if(i===1){
   const f=flights[0],heading=Math.atan2(f.v-f.z,f.u-f.x)
   const at=(a,t,s=0)=>[x+t*Math.cos(a)-s*Math.sin(a),h,z+t*Math.sin(a)+s*Math.cos(a)]
   const end=legs[0].theta+Math.PI-Math.asin(w/R)
   guard(-1.25,end)
   tyreBend(g,-1.09,end-.014,arcRadius-.19)
   // Return the rail to both stair cheeks, keeping the centre clear.
   for(const [a,b] of [
    [at(-1.25,arcRadius),at(heading,f.start,1.185)],
    [at(legs[1].theta,5.08,w-.155),at(heading,f.start,-1.185)],
    [at(end,arcRadius),at(legs[0].theta,-5.08,w-.155)]
   ]){
    beam(a,b,'#b1aa96',-1.78,3.62,.205)
    beam(a,b,'#eee1c7',.115,.18,.235)
    for(const y of [.61,1.033])beam(a,b,'#715843',y,.087,.105)
   }
  }
  else{
   // The incoming straight touches the west quadrant. Close both
   // circular shoulders, leaving the inlet and uphill lane unobstructed.
   const angle=legs[0].theta
   for(const side of [-1,1]){
    const start=side*.86+angle,end=side*.75*Math.PI
    guard(Math.min(start,end),Math.max(start,end))
    const arc=(a)=>[x+arcRadius*Math.cos(a),h,z+arcRadius*Math.sin(a)]
    const west=[X(341),h,Z(side<0?691.9:705.8)-side*.115]
    const east=[x+5.08*Math.cos(angle)-side*(w-.155)*Math.sin(angle),h,z+5.08*Math.sin(angle)+side*(w-.155)*Math.cos(angle)]
    for(const [a,b] of [[west,arc(end)],[arc(start),east]]){
     beam(a,b,'#eee1c7',.092,.203,.286)
     for(const y of [.61,1.033])beam(a,b,'#715843',y,.087,.105)
     box(g,'#725846',(a[0]+b[0])/2-x,.548,(a[2]+b[2])/2-z,.097,1.06,.097)
    }
   }
  }
  // One polygon covers the entire level turn, from the exact end sections
  // of the gradients to the circular shoulder. The two inner edges meet
  // at a single mitre instead of independently clipping two strips.
  const out=legs[i],incoming=legs[0],alpha=Math.asin(w/R)
  const point=(a,t,s=0)=>[x+t*Math.cos(a)-s*Math.sin(a),h,z+t*Math.sin(a)+s*Math.cos(a)]
  const left=out.theta+alpha,right=incoming.theta+(i?Math.PI:2*Math.PI)-alpha
  const pad=[point(out.theta,out.lo,-w),point(out.theta,out.lo,w),point(left,R)]
  // Keep the 96-side west arc shared with the approach from the back gate.
  const da=Math.PI/48
  for(let k=Math.floor(left/da)+1;k*da<right;k++)pad.push(point(k*da,R))
  pad.push(point(right,R))
  if(i)pad.push(point(incoming.theta,-incoming.hi,w))
  const base=pos.length/3
  for(const p of pad)vertex(p)
  const contour=pad.map(([x,,z])=>new T.Vector2(x,z))
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(contour,[]))indices.push(base+a,base+c,base+b)
  for(let j=1;j<pad.length-i;j++)support(pad[j],pad[(j+1)%pad.length])
 }
 // Use one asphalt mesh from the lower turn, through the zebra crossing,
 // past the gym and up the hill. Its UVs remain in the same world frame.
 const length=Math.hypot(X(cu)-X(du),Z(cv)-Z(dv))
 panel(crossPoint(-4.06),crossPoint(4.06),crossPoint(4.06,length),crossPoint(-4.06,length))
 for(const s of [-4.06,4.06])support(crossPoint(s),crossPoint(s,length))
 gymRoad(panel,ink)
 ink.finish()
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 const map=roadTexture()
 const deck=new T.Mesh(geo,new T.MeshLambertMaterial({map,side:T.DoubleSide}))
 deck.name='switchbackRoad'
 deck.receiveShadow=true
 root.add(deck)
 const fill=new T.BufferGeometry()
 fill.setAttribute('position',new T.Float32BufferAttribute(footings,3))
 fill.computeVertexNormals()
 const wall=new T.Mesh(fill,new T.MeshLambertMaterial({color:'#b1aa96',side:T.DoubleSide}))
 wall.name='switchbackBase'
 wall.receiveShadow=true
 root.add(wall)
}

let asphalt
export function roadTexture(){
 if(asphalt)return asphalt
 const map=texture(384,384,c=>{
  c.fillStyle='#94999f';c.fillRect(0,0,384,384)
  let seed=37
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<48000;i++){
   c.fillStyle=i%2?'#37424d24':'#faf9eb26';c.fillRect(rnd()*384,rnd()*384,1.4,1.4)
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 asphalt=map
 return map
}
