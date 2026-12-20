import {studyTrees} from './study-trees.js'
import {gatePad,gateRise} from './back-slope.js'
import {pingpong} from './pingpong.js'
import {clinic} from './clinic.js'
import {residentialPaths} from './residential-paths.js'
import {upperPaths} from './upper-paths.js'
import {plaza} from './plaza.js'
import {garden} from './garden.js'
import {relief} from './relief.js'
import {promenade} from './promenade.js'
import {artsWing} from './art-floors.js'
import * as T from 'three'
import {unit, X, Z} from './places.js'
import {entranceLayout} from './entrance-layout.js'
import {fields} from './stands.js'
import {groundFrame} from './deck.js'
import {APRON} from './sports-levels.js'
import {courtLanding,landingEnd} from './academic.js'
import {huiStair} from './academic-layout.js'
import {walls} from './walls.js'
import {court} from './sports.js'
import {root,anchor,onMap,shape,box,round,sign,random,pick,tree,texture,plane} from './shapes.js'
const white='#fff8e7',red='#b33b2c',metal='#87999d'
function courts(){
 // The centre axis runs between both groups of courts, turning to line up
 // with the administration entrance where the longer stair reaches it.
 const group=anchor(X(681.5),APRON-.04,Z(1415.55),91.5)
 function one(frame){
   const obj=court('basketball')
   obj.applyMatrix4(frame);root.add(obj)
 }
 // Cut the high edge of the court slab around both flights. The office and
 // the basketball courts have different axes, so a rectangular podium would
 // extend under the library stairs and the flower beds by several metres.
 const office=anchor(X(735),0,Z(1425),100)
 const convert=(from,to)=>{
  const transform=to.clone().invert().multiply(from)
  return (x,z)=>{
   const p=new T.Vector3(x,0,z).applyMatrix4(transform)
   return [p.x,p.z]
  }
 }
 const local=convert(office,group),field=convert(groundFrame,group)
 const {side,foot,wide}=courtLanding
 const {half:h,foot:toe}=huiStair
 // Match the 96 segments of the 45 m radius semicircle in stadium().
 // The strip is part of this single slab, leaving no overlapping pavement
 // and keeping the garage section open beneath the athletics field.
 const arc=Array.from({length:97},(_,i)=>{
  const a=Math.PI*i/96
  return field(45*Math.cos(a),-37-45*Math.sin(a))
 })
 const outline=[
   [-41.05,92.9],[-41.05,-5.7],
   ...[[-34,21.6],[-28,19.22],[-14,19.22],[-14,16.455],[-h,16.455],[-h,toe],
     [h,toe],[h,16.455],[65.87,16.455],
     [65.87,16],[landingEnd,16]].map(([x,z])=>local(x,z)),
   field(foot,side-wide),field(foot,side),field(45,side),
   ...arc,field(-45,-76),[52.4,92.9]
 ]
 const stone=texture(512,512,(c,W,H)=>{
   c.fillStyle='#e6dac8';c.fillRect(0,0,W,H);c.strokeStyle='#d1c1ad';c.lineWidth=1.5
   for(let k=0;k<12;k++)for(let j=0;j<12;j++)c.strokeRect(j*W/12,k*H/12,W/12,H/12)
 })
 stone.wrapS=stone.wrapT=T.RepeatWrapping;stone.repeat.set(.09,.09)
 const edge=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
 const deck=new T.ExtrudeGeometry(edge,{depth:6.25,bevelEnabled:false})
 deck.rotateX(-Math.PI/2);deck.translate(0,-6.21,0)
 const slab=new T.Mesh(deck,[new T.MeshLambertMaterial({map:stone}),new T.MeshLambertMaterial({color:'#d1bfa8'})])
 slab.applyMatrix4(group);slab.receiveShadow=slab.castShadow=true;root.add(slab)
 // Guard only exposed edges. The gateway stair occupies x=-45, z=-75.5
 // through -64.5 in the first field frame, with both ends free of rails.
 function guard([a,b],[x,z]){
  const length=Math.hypot(x-a,z-b),count=Math.ceil(length/1.36)
  const frame=anchor(a,.04,b,Math.atan2(z-b,x-a)*180/Math.PI,group)
  box(frame,'#bc6a55',length/2,-.1,0,length,.31,.22)
  box(frame,white,length/2,.09,0,length,.13,.23)
  for(const h of [.57,1.09])box(frame,'#6d7979',length/2,h,0,length,.075,.083)
  for(let j=0;j<=count;j++)box(frame,'#788485',length*j/count,.6,0,.071,1,.075)
 }
 guard([4.8,92.78],[52.4,92.78])
 guard([52.4,92.78],field(-44.88,-75.91))
 guard(field(-44.88,-75.91),field(-44.88,-75.55))
 guard(field(-44.88,-64.45),field(-44.88,-37.05))

 function courtOnSlab(x,z,a,length=31,width=17){
  const frame=anchor(x,-.086,z,a,group)
  frame.scale(new T.Vector3(width/17,1,length/31))
  one(frame)
 }
 // The uphill row is shorter to keep both garden stair landings clear.
 for(let i=0;i<3;i++)courtOnSlab(-23.05,78.6-i*17,90,27.5)
 for(let i=0;i<4;i++)courtOnSlab(24.8,82.7-i*17,90)
 // Leave a pedestrian strip even where the curve nearly touches the courts.
 for(let i=0;i<2;i++)courtOnSlab(47.99,75.7-i*31,0,31,15.2)
 for(let i=0;i<4;i++){
  const g=anchor(-13-i*7.54,0,23,0,group)
  box(g,'#388783',0,-.13,0,7.58,.42,17)
  for(const x of [-3.05,-2.58,2.58,3.05])box(g,white,x,.11,0,.074,.042,13.46)
  for(const z of [-6.7,-5.94,-1.98,1.98,5.94,6.7])box(g,white,0,.11,z,6.16,.045,.073)
  for(const s of [-1,1]){
   box(g,white,0,.11,4.34*s,.074,.043,4.72)
   round(g,'#557f86',3.1*s,.84,0,.081,1.57)
  }
  box(g,white,0,1.6,0,6.24,.048,.053)
  for(let j=0;j<6;j++)box(g,'#547579',0,1.01+j*.1,0,6.24,.03,.036)
 }
 // Continue the paving to the exact toe of both flights. Its edges taper
 // to the tree-lined walk before reaching the adjacent badminton courts.
 const paving=[local(-h,toe),local(h,toe),[8.75,15],[8.75,92.9],[-8.75,92.9],[-8.75,15]]
 const stones=texture(512,512,(c,W,H)=>{
  c.fillStyle='#ddd3c8';c.fillRect(0,0,W,H)
  c.lineWidth=1.3;c.strokeStyle='#b9ada0'
  for(let i=0;i<6;i++)for(let j=0;j<6;j++)c.strokeRect(i*W/6,j*H/6,W/6,H/6)
 })
 stones.wrapS=stones.wrapT=T.RepeatWrapping;stones.repeat.setScalar(1/6)
 const path=new T.ExtrudeGeometry(new T.Shape(paving.map(([x,z])=>new T.Vector2(x,-z))),{depth:.043,bevelEnabled:false})
 path.rotateX(-Math.PI/2);path.translate(0,.037,0)
 const walk=new T.Mesh(path,new T.MeshLambertMaterial({map:stones}))
 walk.applyMatrix4(group);walk.receiveShadow=true;root.add(walk)
 for(let j=0;j<4;j++){
   const z=93.35+j*.90,y=.08-.108*(j+1)
   box(group,'#ddccba',0,(y-6.21)/2,z,9.3,y+6.21,.9)
   box(group,white,0,y+.014,z+.408,9.28,.028,.081)
 }
 for(const s of [-1,1])for(let i=0;i<8;i++){
   const z=21.5+9.5*i
   const t=anchor(7.3*s,0,z,0,group)
   box(t,'#efece0',0,.11,0,1.77,.16,1.77)
   box(t,'#80a946',0,.16,0,1.56,.12,1.56)
   round(t,'#806047',0,2.37,0,.24,4.54)
   round(t,'#eee8d7',0,.82,0,.27,1.36)
   shape(t,'crown',i%2?'#96b243':'#aed14d',0,5.02,0,4.65,5.34,4.71,0,'leaves')
   if(i%2===0) {
    round(t,metal,0,3.88,2.07,.13,7.68)
    shape(t,'ball','#f8edc1',0,7.67,2.07,1.12,.41,.57,0,'light')
   }
 }
 for(const [u,v] of [[475,313],[515,303]])one(onMap(u,v,-14))
}
function detail(f,geometry,color){
 const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({color,side:T.DoubleSide}))
 mesh.applyMatrix4(f)
 mesh.castShadow=mesh.receiveShadow=true
 root.add(mesh)
}
function pavilion(){
 const f=onMap(529,1209,10),wood='#8b362d'
 for(let i=0;i<3;i++)round(f,'#d3d0c5',0,i*.17+.09,0,10-i*.7,.18)
 // Six red pillars, open opposing entrances, lattice and an upswept tiled eave.
 const vertices=[],indices=[]
 for(let i=0;i<6;i++){
  const g=anchor(0,0,0,i*60,f)
  round(g,'#c7b7a0',1.75,.69,3.031,.64,.41)
  round(g,wood,1.75,2.475,3.031,.39,3.65)
  box(g,wood,0,3.95,3.031,3.6,.36,.31)
  box(g,wood,0,3.25,3.031,3.4,.1,.11)
  for(let k=-4;k<=4;k++){
   box(g,wood,k*.35,3.52,3.03,.055,.55,.08)
   box(g,wood,k*.35,3.52+(k%2)*.12,3.03,.41,.055,.08)
   if(i%3)box(g,wood,k*.35,.97,3.03,.09,.91,.1)
  }
  if(i%3){
   box(g,wood,0,1.45,3.03,3.5,.14,.18)
   box(g,'#a7553b',0,.87,2.83,3.3,.15,.48)
  }
  const phi=i*Math.PI/3
  for(let j=0;j<=8;j++)for(let k=0;k<=10;k++){
   const r=.08+j*.58,t=(k-5)/5,x=.5*r*t,z=.86603*r
   const y=4.22+2.8*(1-j/8)**2+.57*(j/8)**4*t**4
   const n=vertices.length/3
   vertices.push(x*Math.cos(phi)-z*Math.sin(phi),y,z*Math.cos(phi)+x*Math.sin(phi))
   if(k&&j)indices.push(n-12,n-11,n,n,n-1,n-12)
  }
  box(g,'#52606c',0,4.19,4.07,4.79,.16,.18)
  for(const s of [-1,1])box(g,'#52606c',s*1.79,4.44,4.07,1.39,.19,.2,0,'body',s*19)
 }
 const roof=new T.BufferGeometry()
 roof.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 roof.setIndex(indices);roof.computeVertexNormals()
 detail(f,roof,'#3e505f')
 shape(f,'ball','#475363',0,7.25,0,.6,.82,.6)

}
function glass(f,x,y,z,w,h,n,m,color='#39849b',frame='#d0d7d6'){
 box(f,color,x,y,z,w,h,.15,0,'windows')
 for(let i=0;i<=n;i++)box(f,frame,x+w*(i/n-.5),y,z+.102,.095,h,.1)
 for(let i=0;i<=m;i++)box(f,frame,x,y+h*(i/m-.5),z+.107,w,.097,.11)
}
function lettering(f,lines,x,y,z,w,h,color='#ffd179'){
 const map=texture(1536,384,(c,W,H)=>{
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=color
  for(const [str,top,sz,face] of lines){
   c.font='bold '+sz+'px '+(face||'KaiTi,STKaiti,serif')
   const stretch=Math.max(1,Math.min(2,4*h/w));c.setTransform(stretch,0,0,1,(1-stretch)*W/2,0)
   c.fillText(str,W/2,top,W*.93/stretch)
  }
 })
 plane(f,map,x,y,z,w,h)
}
function gateWing(f,x,X,z){
 const n=Math.ceil((X-x)/4),w=(X-x)/n
 box(f,'#b87360',(x+X)*.5,.42,z,X-x,.92,.53)
 for(let i=0;i<=n;i++){
  box(f,'#ae523c',x+i*w,1.39,z,.62,2.88,.62)
  box(f,'#f0e0cc',x+i*w,2.89,z,.78,.17,.78)
 }
 for(let j=0;j<2;j++)box(f,'#455563',(x+X)*.5,.95+j*1.26,z,X-x,.095,.12)
 for(let k=0;k<n*10;k++)box(f,'#455563',x+(k+.5)*w/10,1.63,z,.058,1.53,.07)
}
function door(f,x,z){
 glass(f,x,1.53,z,2.32,2.85,2,1,'#24566b','#d9e0e1')
 for(const s of [-1,1])box(f,metal,x+s*.17,1.44,z+.24,.04,.75,.08)
}
function retractable(f,x,z,n){
 for(let i=0;i<n;i++){
  box(f,'#53616a',x-i*.37,.82,z,.085,1.54,.22)
  for(const s of [-1,1])box(f,'#a4b0ba',x-i*.37,.86,z+.122,.064,1.18,.08,0,'body',s*18)
 }
 box(f,'#6e7d88',x-n*.37,.86,z,.47,1.7,.54)
 box(f,'#303941',x-n*.37,1.22,z+.29,.39,.5,.08)
}
function backGate(){
 const g=onMap(117,738,64)
 gateWing(g,-12,-3.85,0);gateWing(g,10,14,0)
 box(g,'#a94732',-3.85,1.98,0,1,4,1)
 box(g,'#ede0cb',-3.85,4,0,1.16,.2,1.18)
 // CNb8MTfP408MDU0I: flat guard booth, grating, steep asphalt and
 // the yellow hatch on the street. residentialPaths owns the road deck.
 box(g,'#c8bdae',0,-.37,1.2,28,.88,6.4)
 box(g,'#868e95',0,-.25,10.45,35,.76,12.1)
 for(const s of [-1,1]){
  box(g,'#dfd5c2',s*10.53,-.023,2.28,13.74,.292,4.24)
  box(g,'#dab25a',s*11.53,.13,3.42,11.72,.014,.45)
  for(let i=0;i<4;i++)box(g,'#fbf8ef',s*(7.2+3*i),.139,10.49,1.53,.018,.107)
 }
 // Across the road a second terrace is retained behind the central
 // divider. Leave the cross-hatched turning space clear at the entrance.
 box(g,'#c3bbab',0,-.08,16.98,37,.61,1.26)
 box(g,'#998e80',0,2.49,20.63,38,5.3,6.35)
 box(g,'#83a86b',0,5.16,21.1,38,.12,5.35)
 box(g,'#cbc0ad',0,5.19,18.3,38,.17,1.99)
 for(let i=-9;i<=9;i++){
  box(g,'#857b70',i*2,2.59,17.45,.056,5.05,.043)
  box(g,'#ccc9bb',i*2,5.72,17.72,.108,1.06,.108)
  shape(g,'shrub',i%2?'#608a54':'#497346',i*2,5.38,18.79,2.8,1.74+.46*(i%3),1.93,0,'leaves')
 }
 for(const y of [5.55,5.87,6.13])box(g,'#737a7a',0,y,17.72,36,.047,.054)
 for(const side of [-1,1]){
  for(const y of [.45,.73,1.01])box(g,'#475762',side*11.46,y,10.45,10.92,.047,.067)
  for(let i=0;i<=6;i++){
   const x=side*(6+1.82*i)
   box(g,'#3d5160',x,.632,10.45,.115,1.02,.115)
   box(g,'#51606b',x,.19,10.45,.275,.115,.416)
   box(g,'#e8ba51',x,.93,10.45,.126,.124,.126)
  }
 }
 // The metal screen descends in short sections beside the left wall.
 // Opposite it a white fence rises behind the guard booth and stops at
 // the entrance to the pedestrian path from the dormitories.
 const level=d=>gateRise(d)-gatePad
 for(const side of [-1,1]){
  const x=side*3.84
  const stops=side<0?[.5,2,4,6,8,26,36]:[5.38,6,8,26]
  for(let i=1;i<stops.length;i++){
   const a=stops[i-1],b=stops[i],y=level(a),h=level(b)-y
   const angle=Math.atan2(h,b-a)*180/Math.PI,len=Math.hypot(b-a,h)
   const beam=(c,dy,w,t)=>box(g,c,x,y+h/2+dy,-(a+b)/2,w,t,len+.025,0,'body',0,angle)
   beam('#afa693',-.46,.53,2.1)
   beam('#dcd2bf',.61,.56,.125)
   if(side<0){
    const count=Math.ceil((b-a)/2.3)
    for(let j=0;j<count;j++){
     const lo=a+(b-a)*j/count,hi=a+(b-a)*(j+1)/count
     const m=level((lo+hi)/2)
     box(g,j%2?'#a0a9a8':'#97a1a2',x,m+1.445,-(lo+hi)/2,.1,1.94,hi-lo+.015)
     box(g,'#d3d4c9',x,m+2.44,-(lo+hi)/2,.13,.064,hi-lo+.025)
     box(g,'#717f80',x,m+1.44,-lo,.155,2.04,.068)
    }
   }else{
    for(const dy of [.76,.97,1.96])beam('#dbdfdb',dy,.068,.057)
    const n=Math.ceil((b-a)/.19)
    for(let j=0;j<n;j++){
     const t=j/n
     box(g,'#e5e4d8',x,y+h*t+1.366,-a-(b-a)*t,.041,1.32,.043)
     if(j%12===0){
      box(g,'#b9c6c6',x,y+h*t+1.376,-a-(b-a)*t,.096,1.55,.096)
      for(let k=0;k<3;k++)shape(g,'shrub',k%2?'#398450':'#578948',x+.04,y+h*t+1.94-.35*k,-a-(b-a)*t-.07*k,.64-.11*k,.81,.87-.14*k,0,'leaves')
     }
    }
   }
  }
 }
 const notice=anchor(-3.73,level(1.76)+1.46,-1.76,-90,g)
 box(notice,'#edf0e3',0,0,0,1.92,1.12,.071)
 box(notice,'#216c9c',0,0,.042,1.82,1.023,.017)
 for(const [i,t] of ['进入校园','注意行人','车辆慢行'].entries())
  sign(notice,t,0,(1-i)*.302,.056,1.165,.24,'#fff9e5','transparent')
 for(const [i,d] of [4.37,7.05,9.73].entries()){
  const f=anchor(-3.73,level(d)+1.44,-d,-90,g)
  box(f,'#d5cbbb',0,0,0,2.44,1.21,.085)
  box(f,'#efe8d1',0,0,.055,2.33,1.088,.044)
  box(f,i===1?'#5785ad':'#af493c',0,.401,.086,2.31,.25,.017)
  sign(f,['绵阳中学','平安校园','文明校园'][i],0,.405,.102,1.12,.181,'#fff9eb','transparent')
  for(let k=0;k<6;k++)box(f,'#bdaf9a',0,.125-k*.092,.086,1.55+.21*(k%2),.031,.01)
 }
 const f=anchor(7,0,-2.2,0,g)
 box(f,'#ae4b37',0,1.7,0,5.4,3.4,6)
 glass(f,-1.1,2.43,3.01,3.16,1.91,3,2,'#366561','#364a4c')
 glass(anchor(-2.7,0,0,90,f),0,2.43,0,5.96,1.91,5,2,'#366561','#364a4c')
 door(f,1.53,3.02)
 box(f,'#42525c',.1,3.53,-.47,6.56,.26,8.44)
 box(f,'#6f9a9c',.1,3.73,1.59,6.58,.14,5.47,0,'windows',0,5)
 for(let i=0;i<=7;i++)box(f,'#374957',-3.19+i*.94,3.83,1.59,.09,.15,5.56,0,'body',0,5)
 box(f,'#84372b',-1.15,.83,3.37,3.45,1.67,.78)
 lettering(f,[['绵 阳 中 学',69,115],['MIANYANG HIGH SCHOOL',154,55,'Arial'],['高 三 校 区',234,94],['SECTION OF SENIOR 3',314,51,'Arial']],-1.15,.88,3.78,3.3,1.39)
 // Service window, covered counter and cones sit outside the driving line.
 box(f,'#6e5041',-2.88,1.24,-.24,.5,.093,2.84)
 box(f,'#884032',-2.78,.53,-.24,.28,1.07,2.84)
 for(const d of [1.6,2.12,2.64]){
  box(g,'#71342e',3.85,.23,d,.34,.076,.34)
  shape(g,'cone','#cd562a',3.85,.541,d,.316,.563,.316)
  round(g,'#fff0d8',3.85,.58,d,.172,.081)
 }
 retractable(g,4.21,-.36,3)
 box(g,'#e7a630',3.35,.87,-1.35,.42,1.55,.34)
 box(g,white,3.35,3.12,-1.35,.15,4.77,.13,0,'body',4)
 for(let i=0;i<5;i++)box(g,red,3.35+(3.12-(1.61+i*.844))*.06993,1.61+i*.844,-1.35,.16,.32,.14,0,'body',4)
}
function memorial(g){
 const pad=anchor(0,.72,-14,0,g)
 pad.multiply(new T.Matrix4().makeRotationX(.032)).multiply(new T.Matrix4().makeRotationZ(-.008))
 const paving=texture(1024,1024,(c,w,h)=>{
  c.translate(w/2,h/2);c.fillStyle='#e9dec9';c.fillRect(-512,-512,w,h)
  c.strokeStyle='#d3c4b2';c.lineWidth=2
  for(let i=0;i<21;i++){
   c.beginPath();c.moveTo(-512,i*51.2-512);c.lineTo(512,i*51.2-512);c.stroke()
   c.beginPath();c.moveTo(i*51.2-512,-512);c.lineTo(i*51.2-512,512);c.stroke()
  }
  c.strokeStyle='#af5144';c.lineWidth=8
  for(let i=0;i<12;i++){
   c.beginPath();c.moveTo(0,0);c.lineTo(0,495);c.stroke();c.rotate(Math.PI/6)
  }
  c.lineWidth=24
  for(const r of [464,324,177]){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()}
 })
 box(pad,'#c6bfb0',0,-.28,0,26,.53,26)
 plane(pad,paving,0,.01,0,26,26,0,true)
 round(g,'#a54a3d',0,1.02,-14,5,.63)
 box(g,'#abaeab',0,3.02,-14,1.43,4.21,2,0,'body',0,17)
 const f=anchor(0,5.36,-14,0,g).multiply(new T.Matrix4().makeRotationX(-.16))
 const shell='#e9eff1'
 // The aircraft points towards the plaza. Taper the fuselage along local +Z.
 const profile=[[0,-7.3],[.59,-7.3],[.78,-6.2],[1.04,-2],[1.02,2],[.8,4.3],[.49,6],[.02,8.1]].map(([r,z])=>new T.Vector2(r,z))
 detail(f,new T.LatheGeometry(profile,24).rotateX(Math.PI/2),shell)
 shape(f,'ball','#2a5063',0,.82,3.44,1.42,1.33,3.4,0,'body',0,8)
 shape(f,'cylinder','#404b56',0,0,-7.35,1.15,.19,1.15,0,'body',0,90)
 function foil(pts,vertical=false){
  const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
  const geometry=new T.ExtrudeGeometry(shape,{depth:.14,bevelEnabled:false})
  geometry.translate(0,0,-.07)
  if(vertical)geometry.rotateY(-Math.PI/2)
  else geometry.rotateX(Math.PI/2)
  detail(f,geometry,shell)
 }
 foil([[-2,.58],[-6.5,4.28],[-7.53,4.28],[-6.84,.46]],true)
 for(const s of [-1,1]){
  foil([[.68*s,2.5],[5.85*s,-2.44],[5.85*s,-3.54],[.65*s,-3.72]])
  foil([[.4*s,-4.7],[3.13*s,-6.7],[3.13*s,-7.36],[.41*s,-6.78]])
  shape(f,'ball',shell,s*4.62,-.36,-1.79,.57,.64,3.89)
  shape(f,'ball','#63806d',s*4.62,-.36,-.24,.4,.41,.88)
  shape(f,'ball',shell,s*.8,-.08,.71,.91,1.29,4.71)
  shape(f,'ball','#253945',s*.94,-.03,2.66,.57,.86,.44)
  box(f,'#c93628',s*3.26,.09,-1.67,1.6,.046,.36)
  round(f,'#e2341e',s*3.26,.128,-1.67,.88,.06)
  round(f,'#ffcc35',s*3.26,.17,-1.67,.42,.04)
 }
}
function gate(){
 const g=onMap(253,1737,14)
 gateWing(g,-34,-13,0);gateWing(g,34,37,-.7)
 box(g,'#732d27',0,1.62,0,26,3.23,1.42)
 box(g,'#94443a',0,.33,.63,26.2,.57,1.13)
 box(g,'#64302b',0,3.26,0,26.13,.13,1.52)
 lettering(g,[['四川省绵阳中学',139,242],['MIANYANG   HIGH   SCHOOL   OF   SICHUAN',316,66,'Georgia']],0,1.9,.74,24.55,2.47)
 for(let i=-17;i<=17;i++){
  shape(g,'pedestal','#f1ead5',i*.73,.26,1.55,.63,.52,.63)
  shape(g,'shrub','#639234',i*.73,.56,1.55,.77,.44,.67,0,'leaves')
  shape(g,'shrub',i%3?'#ee4543':'#ffb742',i*.73,.78,1.55,.71,.29,.59,0,'leaves')
 }
 const f=anchor(24,0,-5,0,g)
 box(f,'#d0a483',0,1.99,0,9,4.02,12)
 for(const s of [-1,1]){
  const side=anchor(s*4.5,0,0,-s*90,f)
  glass(side,0,2.51,.04,11.94,2.75,8,2,'#356d71','#2b4753')
  glass(anchor(0,0,s*6,s===1?0:180,f),0,2.54,.036,8.95,2.92,6,2,'#34757a','#344852')
 }
 door(f,-2.3,6.18);door(anchor(-4.5,0,0,90,f),2.5,.21)
 box(f,'#ddb89b',0,4.16,0,10.92,.42,13.38)
 box(f,'#5d939a',-1.45,4.5,0,7.94,.32,13.38,0,'windows')
 for(let i=0;i<=6;i++)box(f,'#d3dad8',-5.45+i*1.33,4.69,0,.095,.106,13.51)
 for(let i=0;i<=9;i++)box(f,'#d3dad8',-1.46,4.69,-6.7+i*1.49,8.11,.115,.11)
 box(f,'#dfbc9a',3.09,2,6.17,.87,4.03,.61)
 sign(f,'26',3.09,3.32,6.5,.69,.43,white,'#1376be')
 // The stone fins rise from the end of the gatehouse beside the plaque wall.
 for(const s of [-1,1])box(f,'#ddb396',5.18+s*.54,6.26,2.93,.93,12.52,4.27)
 box(f,'#bc917b',5.18,5.73,2.76,.27,11.46,3.6)
 box(f,'#e2c6ad',7.98,2.31,4.34,4.54,4.64,1.6)
 for(let j=0;j<7;j++)for(let i=0;i<4;i++)box(f,(i+j)%3?'#b28c53':'#806248',6.32+i*.96,1.06+j*.48,5.18,.66,.31,.13)
 for(let i=0;i<4;i++){
  round(f,metal,-3.7+i*1.8,5.69,6.34,.05,2.5)
  box(f,['#fabe2f','#408bcb','#e74475','#71b77a'][i],-3.32+i*1.8,6.37,6.34,.8,1.13,.04)
 }
 round(f,metal,5.18,13.59,2.9,.16,7.37)
 box(f,'#e82920',6.42,16.24,2.9,2.43,1.6,.06)
 for(const s of [-1,1])shape(f,'ball','#ffd45a',5.75,16.5,2.9+s*.04,.34,.34,.03)
 retractable(g,19.33,0,7)
 // The main entrance path goes between the glass lodge and the stone name wall.
 for(let i=0;i<9;i++)box(g,'#fff9e9',13.5+i*.65,.13,2.41,.37,.053,2.7)
 for(const s of [-1,1])for(let i=0;i<3;i++){
   const x=15.3+s*2.36,z=-1.75-1.46*i
   round(g,'#899497',x,.61,z,.19,1.22)
   round(g,'#e9533b',x,1.01,z,.2,.16)
 }
 memorial(g);backGate()
 for(let j=0;j<2;j++)for(let i=0;i<14;i++){
  if(random()<.28)continue
  const car=onMap(182+i*11.4-j*14,1800+i*3+j*52,15)
  const color=pick(['#f6fffc','#47738e','#e05b39','#f7f0cf','#426276'])
  box(car,color,0,.73,0,2.31,.94,4.89)
  box(car,'#405669',0,1.43,0,2.22,.6,3.13)
  box(car,color,0,1.77,0,2.14,.15,2.59)
  for(const s of [-1,1])for(const k of [-1,1])shape(car,'cylinder','#303440',1.06*s,.42,k*1.51,.78,.28,.78,0,'body',90)
 }
 for(const x of [-27,29]){
  round(g,white,x,5.13,17,.2,10.26)
  for(let j=0;j<5;j++){
   const lamp=anchor(x,10,17,j*72,g)
   box(lamp,white,.7,.24,0,1.67,.12,.14,0,'body',22)
   shape(lamp,'ball','#fffcdf',1.41,.56,0,.88,.39,.5,0,'light')
  }
 }
}
function roofDeck(f,x,z,w,d,h){
 box(f,'#ebdfc9',x,h,z,w+.66,.59,d+.66)
 box(f,'#b3b5af',x,h+.33,z,w-.45,.15,d-.45)
 for(const s of [-1,1]){
  box(f,'#f1e9d7',x+s*w/2,h+.55,z,.25,.63,d)
  box(f,'#f1e9d7',x,h+.55,z+s*d/2,w+.27,.63,.25)
 }
}
function artHall(){
 const {u,v,parts,northInset}=entranceLayout.art,g=onMap(u,v,parts[0][4])
 pingpong(g,33.35-northInset)
 const brick='#b8503e',trim='#f0e6d7',blue='#426f86'
 // The entrance on the garden side is recessed between two projecting wings.
 artsWing(g,northInset)
 roofDeck(g,0,-2.2,17,24.4,19.1)
 for(const s of [-1,1]){
  // Keep the hall entrance fixed. One fewer bay on the side facing the
  // residences leaves room for the tables, run-outs and the cross path.
  const inset=s>0?northInset:0,length=25-inset,bays=s>0?4:5
  const f=anchor(s*(20.85-inset/2),0,0,0,g)
  box(f,brick,0,18.15,0,length,3.7,24)
  box(f,trim,0,9.9,12,length-.08,19.93,.29)
  for(const side of [-1,1]){
   const front=anchor(0,0,side*12,side>0?0:180,f)
   for(let i=-(bays-1)/2;i<=(bays-1)/2;i++)for(let j=0;j<5;j++){
    box(front,blue,i*4.7,2.23+j*3.93,.22,3.38,2.24,.15,0,'windows')
    box(front,'#acbfc2',i*4.7,2.23+j*3.93,.32,.085,2.23,.09)
    box(front,trim,i*4.7,1.1+j*3.93,.32,3.63,.13,.34)
   }
   for(let i=0;i<=bays;i++){
   const axis=(i/bays-.5)*(length-1.5)
    box(front,brick,axis,10,.38,1.28,19.95,.8)
    box(front,'#dfcbb6',axis,11.32,.8,.25,13.68,.12)
   }
   for(const y of [1.02,15.81,19.78])box(front,trim,0,y,.56,length,.27,.71)
  }
  const end=anchor(s*length/2,0,0,-s*90,f)
  if(s>0){
   // North gable in the aerial view has one central window per upper floor.
   for(let j=0;j<5;j++){
    box(end,trim,0,1.01+3.93*j,.026,24.12,.152,.094)
    if(j>0)box(end,blue,0,2.24+3.93*j,.088,1.51,1.59,.126,0,'windows')
   }
   box(end,'#8c453b',0,2.44,.123,4.31,1.59,.22)
   for(let j=-1;j<=1;j++)box(end,'#ebdfc5',j*1.38,2.44,.249,1.27,1.37,.055)
  }else for(let k=-2;k<=2;k++){
   box(end,trim,k*4.8,9.99,0,2.55,19.97,.15)
   for(let j=0;j<5;j++)box(end,blue,k*4.8,2.25+j*3.93,.14,1.66,2.27,.17,0,'windows')
  }
  roofDeck(f,0,0,length,25.7,20)
  box(f,brick,-s*(6.83-inset/2),20.94,-7.92,6.3,2.1,7.46)
  box(f,trim,-s*(6.83-inset/2),22,-7.92,6.85,.3,7.93)
  for(let k=0;k<bays+3;k++)box(f,'#c8c8bd',(k/(bays+2)-.5)*(length-4),20.41,0,.09,.08,24)
  box(f,'#e2dfd1',s*2.4,20.8,3.9,11.64,.81,4.94)
  box(f,'#8bb6be',s*2.4,21.24,3.9,11.35,.17,4.64)
 }
 glass(g,0,11.48,10.15,16.78,14.67,11,8,'#337fac','#334c60')
 for(let i=0;i<4;i++)box(g,'#62a0b6',0,5.11+i*3.66,10.245,16.66,.45,.036,0,'windows')
 lettering(g,[['六　艺　苑',192,300]],0,8.86,10.39,10.83,2.76)
 for(const side of [-1,1]){
  glass(g,side*4.32,2.46,10.13,5.17,3.53,3,2,'#2c5667')
  box(g,trim,side*7.61,2.46,10.09,1.92,3.53,.211)
  box(g,trim,side*1.72,2.13,10.19,.11,2.79,.218)
 }
 glass(g,0,3.866,10.13,3.45,.711,2,1,'#2c5667')
 box(g,'#74322c',0,4.64,12,14.74,.5,4.43)
 for(const s of [-1,1])box(g,'#894339',s*6.4,2.56,13.56,.51,4.29,.62)
 for(let i=0;i<5;i++)box(g,'#e3d7c0',0,.08+i*.074,12.94-i*.24,15,.16+i*.148,5.88-i*.48)
 for(const s of [-1,1]){
  const inset=s>0?northInset:0
  const f=anchor(s*(21.7-inset/2),0,16.41,0,g)
  f.scale(new T.Vector3((21-inset)/21,1,1))
  box(f,'#9f6c46',0,3.01,0,21,.3,2.09)
  box(f,'#709549',0,3.28,0,20.97,.45,2.13,0,'leaves')
  for(let i=0;i<=6;i++){
   box(f,'#80382f',-10.2+3.4*i,1.5,0,.18,3,.27)
   if(i===6)continue
   box(f,'#84443a',-8.5+3.4*i,1.55,0,3.32,1.86,.13)
   box(f,i%2?'#c9e5e2':'#f7dfb0',-8.5+3.4*i,1.55,.09,3.1,1.62,.11)
  }
 }
 box(g,'#a18a78',-9.5,.57,15,3.8,1.14,2.3)
 for(const s of [-1,1]){
  shape(g,'shrub','#c5af98',-9.5+s*.71,1.68,15,1.64,1.81,1.25)
  shape(g,'ball','#d2bba5',-9.5+s*.71,2.61-s*.13,15,.83,1.04,.87)
 }
}
function southBuildings(){
 for(const [u,v,w,d,a,count,style] of entranceLayout.south.parts){
  const g=onMap(u,v,a),l=w*unit,b=d*unit
  if(style==='annex'){
   box(g,'#f0e3c7',0,1.78,0,l,3.6,b)
   const gable=new T.Shape([new T.Vector2(-b/2,3.55),new T.Vector2(0,3.55+b*.097),new T.Vector2(b/2,3.55)])
   detail(g,new T.ExtrudeGeometry(gable,{depth:l,bevelEnabled:false}).translate(0,0,-l/2).rotateY(Math.PI/2),'#f0e3c7')
   for(const s of [-1,1]){
    box(g,'#7898aa',0,3.59+b*.048,s*b*.25,l+.78,.24,b*.54,0,'body',0,s*11)
    for(let i=0;i<l/4-1;i++)box(g,i%5?'#7193a0':'#4b7380',2+i*4-l/2,i%5?2:1.44,s*b*.5,1.83,i%5?1.41:2.82,.18,0,'windows')
   }
   box(g,'#a9c3ca',0,3.72+b*.096,0,l+.77,.19,.38)
   continue
  }
  const h=count*3.29
  box(g,'#eee4cd',0,h/2,0,l,h,b)
  roofDeck(g,0,0,l,b,h)
  for(const s of [-1,1]){
   const face=anchor(0,0,s*b*.5,s===1?0:180,g)
   for(let j=-3;j<=3;j++){
    const x=j*l/7,t=j%2?1.32:.21
    box(face,'#dda88e',x,h/2,0,3.55,h,t*2)
    box(face,'#f7eedf',x,h,.24,3.97,.61,t*2+.3)
    if(j%2)box(face,'#cdb5a1',x,h+.83,-3.1,3.78,1.8,4.48)
    for(let k=0;k<count;k++){
     const y=1.86+k*3.29
     for(const v of [-1,1])box(face,'#607f8e',x+3.26*v,y,.061,1.86,1.6,.16,0,'windows')
     box(face,'#506d7f',x,y,t+.04,2.85,1.74,.16,0,'windows')
     box(face,'#f6efe2',x,y-1.07,t+.08,3.49,.42,.24)
     box(face,'#d1dee2',x,y,t+.15,.09,1.7,.076)
     if((j+k)%3===0)box(face,'#5a9bc0',x,y+.94,t+.36,3,.14,.75,0,'body',0,9)
    }
   }
   for(let j=-2;j<=2;j++)for(let k=0;k<count;k++)box(g,'#63828d',s*l/2,k*3.29+1.86,j*3.53,.16,1.61,1.65,0,'windows')
  }
 }
}
export function entranceBuildings(){
 clinic()
 artHall()
 southBuildings()
}
export function landmarks(){
 fields();courts();gate();pavilion();garden();walls();relief();promenade();plaza();residentialPaths();upperPaths();studyTrees()
}
