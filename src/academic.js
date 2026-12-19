import * as T from 'three'
import {unit, X, Z} from './places.js'
import {box, round, shape, anchor, texture, plane, root} from './shapes.js'
import {academicLayout as plan, portal, office, elbow, ridgeBase, ridgePaving, huiStair} from './academic-layout.js'
import {groundFrame} from './deck.js'
import {APRON} from './sports-levels.js'
const brick='#bb4933',red='#cb593c',dark='#943b2d',ivory='#fff4df',concrete='#bcbab1',stone='#dabfaa',metal='#b9ced2',glass='#285871',blue='#2780ae'
const at=([u,v,a],base=ridgeBase)=>anchor(X(u),base,Z(v),a)
const h=3.56
const blocks=(id,fn)=>plan[id].parts.forEach(([u,v,w,d,a,n],i)=>fn(at([u,v,a],plan[id].base),w*unit,d*unit,n,i))
function solid(g,geo,c,x,y,z){
 const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:c}))
 m.position.set(x,y,z);m.applyMatrix4(g);m.castShadow=m.receiveShadow=true;root.add(m)
 return m
}
function characters(g,text,x,y,z,w,height,vertical=false){
 const map=texture(vertical?256:1024,vertical?1024:256,(c,W,H)=>{
  c.textAlign='center';c.textBaseline='middle';c.font='bold 212px KaiTi,STKaiti,serif'
  c.shadowColor='#532513';c.shadowOffsetY=8;c.shadowOffsetX=4;c.shadowBlur=4;c.fillStyle='#ffda7d'
  Array.from(text).forEach((t,i)=>c.fillText(t,W*(vertical?.5:(i+.5)/text.length),H*(vertical?(i+.5)/text.length:.51)))
 })
 plane(g,map,x,y,z,w,height)
}
function grid(g,x,y,z,w,height,n=3,m=1,c=glass,frame=ivory){
 box(g,c,x,y,z,w,height,.12,0,'windows')
 for(let i=0;i<=n;i++)box(g,frame,x+w*(i/n-.5),y,z+.09,.072,height+.1,.09)
 for(let j=0;j<=m;j++)box(g,frame,x,y+height*(j/m-.5),z+.1,w+.1,.08,.095)
}
function roof(g,w,d,y,z=0,lip=.64){
 box(g,concrete,0,y,z,w,.24,d)
 for(const s of [-1,1]){
  box(g,brick,0,y+lip/2,z+s*(d/2-.11),w,lip,.22)
  box(g,brick,s*(w/2-.11),y+lip/2,z,.22,lip,d)
  box(g,ivory,0,y+lip,z+s*(d/2-.11),w+.13,.12,.35)
  box(g,ivory,s*(w/2-.11),y+lip,z,.35,.12,d)
 }
}
function base(g,w,d,y,front=0){
 box(g,'#c8bdaf',0,-3.38,0,w+.9,6.96,d+.88)
 box(g,brick,0,y/2,-front/2,w,y,d-front)
 roof(g,w,d,y)
}
// Allow for end walls, projecting stair towers and adjoining wings before
// dividing the remaining facade into bays. Both offsets follow the wing's +X.
function bays(w,pitch,[left,right]=[0,0]){
 const span=w-left-right
 const count=span<2?0:Math.max(1,Math.round(span/pitch))
 return {count,step:count?span/count:0,first:left-w/2}
}
function back(g,w,d,n,fh=h,insets){
 const b=anchor(0,0,0,180,g)
 const {count,step,first}=bays(w,4.5,insets)
 for(let j=0;j<n;j++){
  box(b,ivory,0,j*fh+.23,d/2,w,.15,.16)
  for(let k=0;k<count;k++){
   const x=-(first+(k+.5)*step),width=step*.73
   box(b,ivory,x,j*fh+1.93,d/2+.07,width+.2,1.96,.16)
   box(b,'#508096',x,j*fh+1.93,d/2+.18,width,1.78,.12,0,'windows')
   box(b,metal,x,j*fh+1.94,d/2+.29,.11,1.8,.12)
  }
 }
}
function railing(g,x,y,z,w,c=blue){
 for(const dy of [.1,.85,1.04])box(g,c,x,y+dy,z,w,.083,.09)
 const N=Math.ceil(w/.28)
 for(let i=0;i<=N;i++)box(g,c,x+w*(i/N-.5),y+.52,z,.047,1,.066)
}
// All steps have a bearing down to subgrade. y and bottom are in the same
// frame, so the visible tread height does not depend on the foundation.
function fill(g,color,x,y,z,w,d,bottom=-.32){
 box(g,color,x,(y+bottom)/2,z,w,y-bottom,d)
}
function terrace(g,w,d,cover){
 fill(g,stone,0,.075,d/2,w,d,-ridgeBase-.32)
 // Keep the broad porch but land the steps on the garden approach.
 const step=3.53277/cover,width=13.4
 for(let j=0;j<cover;j++){
  const y=.12-(j+.5)*.15
  fill(g,'#e3c9b4',0,y+.05,d+(j+.5)*step,width,step,-ridgeBase-.32)
  box(g,'#fff0d8',0,y+.06,d+(j+1)*step-.028,width,.042,.056)
 }
}
function ming(){
 // The entry stair towers cover different lengths on either side of the bend.
 const front=[null,[1.9,6.1],[.55,1.9],[6.5,4.55],[3.3,.55]]
 const rear=[undefined,[0,1],undefined,[.4,0]]
 blocks('ming',(g,w,d,n,i)=>{
  if(!i||i===5)return
  const {count:N,step:b,first}=bays(w,3.7,front[i])
  base(g,w,d,n*h,2.14)
  back(g,w,d,n,h,rear[i])
  for(let j=0;j<n;j++){
   const y=j*h,z=d/2
   box(g,ivory,0,y+.06,z-1.15,w,.21,2.55)
   box(g,red,0,y+.28,z,w,.55,.28)
   // The open blue balustrade sits in front of recessed classroom windows.
   if(j)railing(g,0,y+.52,z,w)
   for(let k=0;k<N;k++){
    const x=first+(k+.5)*b
    grid(g,x,y+1.91,z-2.03,b*.76,1.96,2,1,j%2?'#467488':'#39617c')
    box(g,ivory,x,y+3.01,z,b-.18,.16,.25)
   }
  }
  for(let k=0;k<=N;k++)box(g,red,first+k*b,n*h/2,d/2-.14,.38,n*h,.62)
  for(const s of [-1,1]){
   box(g,brick,s*(w/2-.19),n*h/2,0,.43,n*h,d)
   if(i===2)for(let j=1;j<n;j++)box(g,ivory,s*w/2,j*h,0,.16,.16,d)
  }
 })
 const g=at(portal)
 // Full-depth opening through an extruded wall, with the stair landing visible inside.
 const face=new T.Shape()
 face.moveTo(-6.3,-3.7);face.lineTo(6.3,-3.7);face.lineTo(6.3,3.7);face.lineTo(-6.3,3.7);face.closePath()
 const hole=new T.Path();hole.absarc(0,0,2.64,0,Math.PI*2,true);face.holes.push(hole)
 solid(g,new T.ExtrudeGeometry(face,{depth:.53,bevelEnabled:false,curveSegments:48}),red,0,10.67,8.2)
 box(g,brick,0,10.7,-3,21,21.4,13)
 box(g,'#c9b7a5',0,-1,0,21,2.3,19)
 for(let j=0;j<6;j++){
  const y=j*h
  grid(g,0,y+1.59,3.62,10.5,3.04,8,2,'#254f60')
  box(g,ivory,0,y+.01,5.61,12.72,.25,4.08)
  if(j)railing(g,0,y+.11,7.57,12.3)
  if(j===3||j>3)box(g,brick,0,y+.18,7.65,12.48,.66,.33)
  for(const s of [-1,1]){
   const x=s*8.39
   box(g,brick,s*10.42,y+1.79,4.5,.35,h,7.28)
   box(g,ivory,x,y,6,4.1,.27,5.25)
   box(g,red,x,y+.05,8.63,4.1,.18,.18)
   if(j)railing(g,x,y+.15,8.5,4.03,'#76b2d6')
   box(g,ivory,s*6.49,y+.1,8.46,.45,.21,4.67)
   box(g,ivory,s*3.03,y+1.75,5.5,.5,h,.53)
  }
 }
 for(const s of [-1,1]){
  box(g,brick,s*6.49,11.66,3.1,.4,23.48,15.2)
  for(let j=0;j<6;j++)box(g,ivory,s*6.49,j*h+.08,10.73,.42,.18,.12)
  round(g,'#f5eee0',s*3.04,1.96,10,.36,3.81)
  const stair=anchor(s*12.9,0,4,s*5,g)
  base(stair,6.5,14,18.03)
  for(let j=0;j<5;j++)grid(stair,0,j*h+1.9,7.08,4.2,2.42,4)
 }
 roof(g,21,17.4,h*6,0,.81)
 box(g,brick,0,22.29,-4.04,9.8,2.58,6.2)
 box(g,concrete,0,23.66,-4.04,10.2,.2,6.47)
 box(g,red,0,17.91,8.28,12.56,1.32,.75)
 characters(g,'铭志楼',0,17.93,8.73,7.47,1.24)
 box(g,red,0,21.01,8.24,12.58,1.14,.76)
 box(g,'#94b9bc',0,3.78,9.27,12.69,.12,3.42)
 for(let i=-5;i<=5;i++)box(g,ivory,i*1.24,3.7,9.21,.1,.15,3.86)
 for(let i=0;i<4;i++)box(g,metal,0,3.82,7.6+i*1.11,12.8,.13,.12)
 terrace(g,36,14,10)
 const t=at([732,1271,77])
 box(t,brick,0,11.1,3.95,6.32,22.2,13.5)
 for(let j=0;j<6;j++){
  box(t,ivory,0,j*h,10.76,6.43,.14,.16)
  for(const x of [-1.1,1.1])grid(t,x,1.81+j*h,10.8,1.65,1.74,2)
 }
 roof(t,6.34,13.54,22.2,3.95)
}

// The flight in the first-field aerial is flush with the north end of the
// stand. Its axis follows the bleachers, three degrees off the library grid.
// Dimensions along field X. Both the foot and the apron use this same cut.
export const courtLanding={side:-64.5,back:61.31,top:68,widen:57,lower:54.5,foot:47.5,narrow:7.1,wide:10.6}
const fieldToOffice=at(office,0).invert().multiply(groundFrame)
function edge(x,d){
 const p=new T.Vector3(x,0,courtLanding.side-d).applyMatrix4(fieldToOffice)
 return [p.x,p.z]
}
const [lip,zLip]=edge(courtLanding.widen,courtLanding.wide)
const [toe,zToe]=edge(courtLanding.foot,courtLanding.wide)
const fraction=(16-zLip)/(zToe-zLip)
export const landingEnd=lip+fraction*(toe-lip)
function libraryTerrace(){
 const {side,back,top,widen,lower,foot,narrow,wide}=courtLanding
 const frame=at(office,0)
 // One continuous, level surface underneath the library, observatory and
 // both wings. Clip its inside edge to the staircase and the stand itself.
 const rim=[[-46.5,16],[landingEnd,16],edge(widen,wide),edge(widen,narrow),
  edge(top,narrow),edge(top,0),edge(back,0),edge(back,-90),
  [177,-14],[141,-49],[53,-49],[46,-32],[-46.5,-29]]
 const tile=texture(512,512,(c,w,h)=>{
  c.fillStyle='#e4dcd3';c.fillRect(0,0,w,h)
  c.strokeStyle='#c3b7ab';c.lineWidth=1.2
  for(let i=0;i<8;i++)for(let j=0;j<8;j++)c.strokeRect(i*64,j*64,64,64)
  c.fillStyle='#c4887e';c.fillRect(0,0,w,8);c.fillRect(0,0,8,h)
 })
 tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.setScalar(1/6.4)
 const geo=new T.ExtrudeGeometry(new T.Shape(rim.map(([x,z])=>new T.Vector2(x,-z))),{depth:ridgePaving+.4,bevelEnabled:false})
 geo.rotateX(-Math.PI/2);geo.translate(0,-.4,0)
 const slab=new T.Mesh(geo,[new T.MeshLambertMaterial({map:tile}),new T.MeshLambertMaterial({color:'#d8cbbb'})])
 slab.name='libraryCourtyard';slab.applyMatrix4(frame);slab.castShadow=slab.receiveShadow=true;root.add(slab)
 railing(frame,(landingEnd+65.8)/2,ridgePaving,15.9,landingEnd-65.8)
 // A narrow gap behind the stepped seats would otherwise lead down into
 // the service level. Fill it to the same height as the paved courtyard.
 box(groundFrame,'#ded2c1',back-.55,ridgePaving-.75,side+45,1.1,1.5,90)
 const [a,b]=edge(back,-90)
 const angle=Math.atan2(-14-b,177-a)*180/Math.PI
 railing(anchor((177+a)/2,0,(b-14)/2,angle,frame),0,ridgePaving,0,Math.hypot(177-a,b+14))
 // Shrubs run along the foot of the retaining wall and potted plants
 // follow the upper railing, clear of the walk around the library corner.
 const end=landingEnd-.8,w=end-64.5
 box(frame,'#e5d9c7',end-w/2,APRON+.19,18,w,.38,2.27)
 for(let i=0;i<5;i++){
  const x=end-(i+.5)*w/5
  shape(frame,'shrub',i%2?'#719640':'#638e41',x,APRON+.82,18,2.18,1.24,1.92,0,'leaves')
  if(!i||i===2){
   round(frame,'#b56449',x,ridgePaving+.28,15.07,.87,.56)
   shape(frame,'shrub','#779c3f',x,ridgePaving+1.04,15.07,1.18,1.26,1.16,0,'leaves')
  }
 }
 // The rear of the stand bounds the upper flight. The landing flares
 // toward the library before the second flight reaches the track apron.
 const g=anchor(0,0,side,90,groundFrame)
 const middle=(ridgePaving+APRON)/2
 function landing(a,b,width){
  fill(g,'#e1d7c8',-width/2,middle,-(a+b)/2,width,a-b)
 }
 function flight(a,b,width,high,low,tint){
  const n=15,run=(a-b)/n,rise=(high-low)/(n+1)
  for(let j=0;j<n;j++){
   const z=-a+(j+.5)*run,y=high-(j+1)*rise
   fill(g,tint,-width/2,y,z,width,run)
   box(g,'#efe9df',-width/2,y+.006,z+run/2-.033,width,.012,.066)
   for(const x of [-width+.115,-.115]){
    box(g,ivory,x,y+.1,z,.22,.22,run)
    box(g,blue,x,y+.66,z,.057,.93,.067)
   }
  }
  for(const x of [-width+.115,-.115])for(const y of [.28,1.1]){
   box(g,blue,x,(high+low)/2+y,-(a+b)/2,.084,.084,Math.hypot(a-b,high-low),0,'body',0,Math.atan2(high-low,a-b)*180/Math.PI)
  }
 }
 flight(top,back,narrow,ridgePaving,middle,'#b7b4b3')
 landing(back,widen,narrow)
 landing(widen,lower,wide)
 flight(lower,foot,wide,middle,APRON,'#dccbc0')
 function sideRail(x,a,b,y){
  railing(anchor(x,0,-(a+b)/2,90,g),0,y,0,a-b)
 }
 sideRail(-.115,back,lower,middle)
 sideRail(-narrow-.08,top,widen,ridgePaving)
 sideRail(.08,top,back,ridgePaving)
 sideRail(-wide-.08,widen,widen-(widen-foot)*fraction,ridgePaving)
 railing(g,-(narrow+wide)/2,ridgePaving,-widen-.08,wide-narrow)
}
function yuanZhi(){
 blocks('yuanzhi',(g,w,d,n,i)=>{
  if(i===2)return
  base(g,w,d,h*n,2.75)
  const {count:N,step:b,first}=bays(w,8.5,i?[5.65,4.2]:[4.2,5.2])
  back(g,w,d,n,h,i?[0,4.35]:[4.35,0])
  for(let j=0;j<n;j++){
   const y=j*h
   box(g,ivory,0,y+.01,5.59,w,.23,3.27)
   box(g,'#eeceb2',0,y+1.79,4.26,w,3.34,.19)
   // Keep the parapet continuous all the way to the observatory stair.
   if(j){
    box(g,red,0,y+.48,7.09,w,1.04,.36)
    box(g,ivory,0,y+1.07,7.17,w,.081,.41)
   }
   for(let k=0;k<N;k++){
    const x=first+(k+.5)*b
    grid(g,x-.24,y+1.87,4.41,b*.57,1.77,4,1,j%2?'#386476':'#37617a')
    box(g,dark,x+b*.33,y+1.31,4.56,1.27,2.49,.21)
    box(g,'#476575',x+b*.33,y+1.92,4.72,.74,.82,.12)
    box(g,brick,x-b*.447,y+1.76,4.7,.46,3.52,.78)
    if((k+j)%3===0)box(g,'#c63124',x-b*.36,y+1.87,4.53,.59,.9,.1)
    if(j)box(g,brick,x,y+.53,7.29,b*.68,1.13,.2)
    else box(g,red,x-b/2,1.73,6.72,.54,3.48,.54)
   }
  }
  const s=i?1:-1
  box(g,brick,s*(w*.5-2.1),10.9,0,4.2,21.96,14.97)
  if(i)characters(g,'远志楼',w*.5-2.13,14.86,7.56,2.99,11.21,true)
  const t=anchor(s*(w*.5-3.6),0,-2,0,g)
  box(t,brick,0,22.6,0,6.3,2.99,7.33)
  roof(t,6.32,7.32,24,0,.24)
  grid(t,0,22.49,3.81,3.92,1.51,3)
  for(const x of [-1.62,1.62])box(t,ivory,x,23.65,3.96,1.18,.09,.61)
 })
 const e=at(elbow)
 box(e,brick,0,10.7,1,9.54,21.6,16.55)
 const stair=anchor(0,0,6,0,e)
 for(const s of [-1,1])box(stair,red,s*3.68,10.87,2.09,2.86,21.77,5.3,s*27)
 box(stair,red,0,10.98,3.52,5.44,22,3.97)
 for(let j=0;j<6;j++){
  const y=j*h
  box(stair,ivory,0,y+.15,5.53,5.53,.19,.22)
  grid(stair,0,y+1.93,5.62,4.09,j?2.45:3.11,5,2,j?'#567588':'#214453')
  for(const s of [-1,1])box(stair,ivory,s*3.7,y+.15,4.95,2.7,.19,.24,s*28)
 }
 roof(e,9.7,16.6,21.66,1)
 // Observatory drum and metal hemisphere are separate from the polygonal stair core.
 const a=anchor(0,21.74,.85,0,e)
 round(a,brick,0,1.41,0,9.74,3.2)
 round(a,dark,0,2.4,0,9.8,.85)
 for(let k=0;k<24;k++){
  const seg=anchor(0,0,0,15*k,a)
  box(seg,k%2?'#374957':'#4c6172',0,2.41,4.87,1.19,.68,.11,0,'windows')
  box(seg,red,.62,2.41,4.84,.12,.93,.16)
 }
 round(a,ivory,0,3,0,9.92,.33)
 const r=4.52
 solid(a,new T.SphereGeometry(r,48,22,0,2*Math.PI,0,Math.PI/2),'#cbd9e3',0,3.14,0)
 for(let i=0;i<8;i++){
  const seg=anchor(0,0,0,i*22.5,a)
  solid(seg,new T.TorusGeometry(r,.035,4,36,Math.PI),'#91a4ae',0,3.14,0)
 }
 for(const s of [-1,1])solid(a,new T.TorusGeometry(4.54,.086,6,44,Math.PI),'#768892',0,3.14,s*.58)
 const fore=anchor(116,0,-8,0,at(office,ridgePaving))
 box(fore,ivory,0,.21,0,34,.42,11)
 box(fore,'#739d45',0,.49,0,33.65,.32,10.65,0,'leaves')
 for(let i=-2;i<=2;i++){
  const x=i*6.6,z=i%2?1.8:-1.8
  round(fore,'#85603c',x,2.7,z,.44,4.71)
  shape(fore,'crown',i%2?'#4b9350':'#73a342',x,5.6,z,7.34,7.17,7.73,0,'leaves')
  shape(fore,'shrub','#6a9841',x,1.72,-z,5.12,3.14,4.95,0,'leaves')
 }
}
function simpleLink(g,w,d,n,open=false,front,rear){
 base(g,w,d,n*h,open?1.6:0)
 back(g,w,d,n,h,rear)
 const {count,step,first}=bays(w,4.18,front)
 for(let i=0;i<n;i++){
  const y=i*h
  box(g,ivory,0,y+.08,d/2,w,.17,open?3.2:.26)
  for(let k=0;k<count;k++){
   grid(g,first+(k+.5)*step,y+1.91,d/2+(open?-1.51:.08),step*.8,2.05,3)
  }
  if(open&&i)railing(g,first+count*step/2,y+.21,d/2,count*step,'#aac9d8')
 }
}
function yifu(){
 blocks('yifu',(g,w,d,n,i)=>{
  if(i===3)return simpleLink(g,w,d,n)
  const H=n*3.72
  base(g,w,d,H);back(g,w,d,n,3.72,i===2?[1.38,0]:undefined)
  if(!i){
   box(g,'#134951',0,8.18,9.47,7.68,16.28,.35)
   grid(g,0,8.17,9.77,7.34,16.29,6,11,'#165562','#88a6a4')
   for(const s of [-1,1]){
    const t=anchor(5.69*s,0,6.17,0,g)
    box(t,red,0,8.07,0,3.87,16.17,8.98)
    const cap=new T.Shape()
    cap.moveTo(-1.94,0);cap.lineTo(1.94,0);cap.lineTo(1.94,1.43-s*1.26);cap.lineTo(-1.94,1.43+s*1.26);cap.closePath()
    solid(t,new T.ExtrudeGeometry(cap,{depth:9,bevelEnabled:false}),red,0,16.11,-4.5)
    box(t,ivory,0,17.57,0,4.84,.21,9.29,0,'body',-33*s)
    for(let j=0;j<5;j++)box(t,ivory,0,3.72*j+.25,4.53,3.88,.17,.12)
    if(s===1)characters(t,'逸夫楼',0,10.06,4.61,1.95,9.45,true)
    else grid(t,-1.15,8.1,4.57,1,13.33,1,9,'#1f5362')
   }
  }else{
   for(let j=0;j<4;j++){
    const y=j*3.72
    box(g,ivory,0,y+.23,d/2,w+.12,.19,.25)
    box(g,ivory,0,y+1.92,d/2+.12,w-1.36,2.44,.41)
    grid(g,0,y+1.92,d/2+.4,w-1.93,2.07,12,1,j%2?'#507990':'#366178')
    box(g,metal,0,y+2.41,d/2+.53,w-1.89,.093,.12)
   }
  }
 })
}

// Storage access faces out to the courts on both flanks. The shutter is
// inset in the retaining wall, below the high portion of the planted strip.
function storeroom(frame,side){
 const {half,doorZ}=huiStair
 const g=anchor(side*(half-.25),APRON,doorZ,-side*90,frame)
 box(g,'#6d757b',0,1.29,0,3.66,2.58,.07)
 for(let i=0;i<24;i++){
  const y=.124+i*.102
  box(g,'#a7b2b5',0,y,.047,3.5,.091,.053)
  box(g,'#cbd0ce',0,y+.031,.081,3.5,.022,.017)
 }
 for(const s of [-1,1]){
  box(g,'#535e65',s*1.79,1.28,.107,.105,2.56,.19)
  box(g,'#eee6d8',s*1.935,1.39,.149,.184,2.78,.275)
  box(g,'#687478',s*.81,.45,.107,.36,.054,.069)
 }
 box(g,'#626e74',0,.066,.078,3.52,.133,.087)
 box(g,'#788688',0,2.58,.14,3.69,.17,.238)
 box(g,'#ede5d7',0,2.78,.162,4.08,.23,.31)
 box(g,'#ad9b8c',0,2.94,.21,4.24,.09,.49)
}
function huiFlights(){
 const g=at(office,0)
 const {head,foot,half,steps,inner,outer}=huiStair
 const run=(foot-head)/steps,rise=(ridgePaving-APRON)/(steps+1)
 const slope=(ridgePaving-APRON)/(foot-head)
 // The full width below each tread, including all three growing beds,
 // bears on solid material. Reserve a recess only for each shutter face.
 for(let j=0;j<steps;j++){
  const z=head+(j+.5)*run,y=ridgePaving-(j+1)*rise
  fill(g,'#c6b9a9',0,y+.39,z,inner*2,run)
  box(g,'#71883a',0,y+.44,z,inner*2-.34,.15,run,0,'leaves')
  for(const s of [-1,1]){
   const x=s*(inner+outer)/2
   fill(g,'#ded1c2',x,y,z,outer-inner,run)
   box(g,'#f7eee2',x,y+.006,z+run/2-.034,outer-inner,.012,.068)
   const reveal=j>=3&&j<10?.29:0
   const w=half-outer-reveal
   fill(g,'#c6b9a9',s*(outer+w/2),y+.38,z,w,run)
   if(reveal)fill(g,'#c6b9a9',s*(half-reveal/2),y+.38,z,reveal,run,APRON+2.66)
   box(g,'#64813c',s*(outer+half)/2,y+.43,z,half-outer-.31,.14,run,0,'leaves')
  }
 }
 // Sloping coping covers the stepped retaining walls, with the shrubs
 // rooted in continuous beds instead of sitting on the outside edge.
 const pitch=Math.atan(slope)*180/Math.PI,length=Math.hypot(foot-head,ridgePaving-APRON)
 for(const s of [-1,1]){
  for(const dx of [inner-.084,outer+.084,half-.084]){
   box(g,'#ded5c8',s*dx,(APRON+ridgePaving)/2+.355,(head+foot)/2,.168,.21,length-.05,0,'body',0,pitch)
  }
  storeroom(g,s)
 }
 for(let j=0;j<18;j++){
  const z=head+(j+.5)*(foot-head)/18,y=ridgePaving-(z-head)*slope
  const color=j<4||j>=10&&j<15?'#714357':'#5f863c'
  shape(g,'shrub',color,0,y+.82,z,3.29,1.21,1.96,0,'leaves')
  for(const s of [-1,1]){
   shape(g,'shrub',j%3?'#558c42':'#699743',s*(outer+half)/2,y+.78,z,2.05,1.13,1.83,0,'leaves')
   if(j===5||j===12)shape(g,'shrub','#9e3d36',s*(outer+half)/2,y+1.23,z,1.33,.92,1.48,0,'leaves')
  }
 }
}
function hui(){
 // The courtyard links are right-angled. Their inner elevations are shorter
 // than their street elevations, especially beside the two stair towers.
 const front=[null,[0,.38],[.4,.18],[6.7,4.6],[5.2,9.4],[6.7,5.2]]
 const rear=[[7,7],[5.75,.4],[9.2,0],undefined,undefined,[8.8,6.25]]
 blocks('hui',(g,w,d,n,i)=>{
  if(i)return simpleLink(g,w,d,n,i<3,front[i],rear[i])
  base(g,w,d,19.13,1.38);back(g,w,d,5,3.74,rear[0])
  box(g,brick,0,17.24,6.44,25.2,4.66,1.74)
  box(g,ivory,0,17.9,7.34,25.22,.14,.21)
  characters(g,'通慧楼',0,16.47,7.43,10.47,1.9)
  for(let i=0;i<6;i++){
   const x=(i-2.5)*4.25
   for(let j=0;j<3;j++){
    const y=6.68+j*3.49
    box(g,ivory,x,y,5.87,4.16,2.47,.51)
    grid(g,x,y,6.25,3.68,2.03,4,1,j===2?'#376077':'#527794')
    box(g,ivory,x,y+.46,6.39,3.75,.083,.11)
    box(g,brick,x,y-1.48,6.38,4.25,.61,.32)
   }
  }
  for(let i=-3;i<=3;i++)box(g,red,i*4.25,10.24,6.58,.43,10.41,1.23)
  for(const s of [-1,1]){
   const stair=anchor(s*16.19,0,.22,0,g)
   box(stair,brick,0,10.4,0,7.09,20.81,17.64)
   box(stair,red,0,20.06,0,3.62,4.91,18.85)
   roof(stair,3.72,18.95,22.56,0,.27)
   for(let j=0;j<5;j++){
    grid(stair,0,1.8+3.57*j,8.93,3.62,2.59,3,2,'#3f7282')
    box(stair,ivory,0,.07+3.57*j,9.36,7.27,.17,.32)
    for(const x of [-2.87,2.87])box(stair,glass,x,1.06+j*3.57,9.36,.55,.91,.11)
   }
   for(const x of [-2.87,2.87])box(stair,red,x,10.04,9,.99,20.09,.63)
  }
  grid(g,0,2.25,5.77,23,4.33,15,2,'#204956')
  for(const s of [-1,1])for(const x of [6.64,9.36]){
   box(g,ivory,s*x,2.17,12.18,.62,4.56,.66)
   box(g,red,s*x,2.17,12.55,.29,4.44,.15)
  }
  box(g,ivory,0,4.56,9.63,21.83,.39,8.56)
  box(g,'#c8b6a9',0,4.85,9.63,21.48,.19,8.26)
  box(g,brick,0,5,13.77,21.57,.46,.25)
  for(let j=0;j<6;j++){
   const t=anchor((j-2.5)*3.2,0,8.31,45,g)
   solid(t,new T.ConeGeometry(2.11,1.28,4),'#9bbcc5',0,5.55,0)
  }
 })
 // Raised forecourt, retaining walls, centre planting and two stair flights.
 const g=at(office)
 // Recessed open passage between the two otherwise separate teaching blocks.
 for(let k=1;k<=4;k++){
   box(g,ivory,-36.48,3.51*k,-1.81,5.5,.19,3.8)
   if(k<4)railing(g,-36.5,3.51*k+.08,0,5.02,metal)
 }
 libraryTerrace()
 huiFlights()
 for(const s of [-1,1]){
  const w=(s>0?65.92:44.6)-huiStair.half
  const x0=huiStair.half
  box(g,'#c7bba6',s*(x0+w/2),-2.31,16.21,w,5.03,.49)
  box(g,ivory,s*(x0+w/2),.25,16.22,w,.22,.86)
  const bedZ=s>0?15.68:15.06
  box(g,'#76a444',s*(x0+w/2),.66,bedZ,w,1.29,1.69,0,'leaves')
  const groups=Math.round(w/6)
  for(let k=0;k<groups;k++){
   const x=s*(x0+(k+.5)*w/groups)
   if(!k||s>0&&k===groups-1){
    // Smaller trees frame the porch without entering its roof or the library.
    const tx=k?x:12.96*s
    round(g,'#755139',tx,1.52,13.38,.24,2.97)
    shape(g,'crown','#639b43',tx,3.52,13.38,3,3.86,3,0,'leaves')
   }else if(x<28.5){
    const scale=x>26?.8:1
    round(g,'#755139',x,1.99,13.23,.33,4.24)
    shape(g,'crown',k%2?'#659644':'#4c8e51',x,5.13,13.23,5.26*scale,5.74*scale,5.35*scale,0,'leaves')
   }
   for(let j=-2;j<=2;j++)shape(g,'shrub',j===0?'#fff6de':'#579a54',x+j*.58,j===0?1.56:1.16,bedZ-.03,1.39,1.12,1.24,0,'leaves')
  }
 }
 // Plant beds separate the raised retaining wall from the ball court paving.
 for(const [x,w] of [[39.3,50.6],[-28.5,29]]){
  box(g,'#e5d9c7',x,-4.72,18,w,.78,2.27)
  box(g,'#5c943f',x,-4.14,18,w-.25,.74,1.98,0,'leaves')
  for(let k=0;k<w/2;k++)shape(g,'shrub',k%3?'#799e40':'#83ad52',x-w/2+1.07+2*k,-3.71,18.01,2.18,1.12,1.62,0,'leaves')
 }
}
export function academic(){ming();hui();yifu();yuanZhi()}
