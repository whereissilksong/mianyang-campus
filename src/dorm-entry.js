import * as T from 'three'
import {anchor,box,round,root,plane,texture,sign} from './shapes.js'
import {floor} from './residence-layout.js'
import {wallArt,poster} from './dorm-art.js'

const red='#b54b38', pale='#f2e8dc', blue='#3089b4', wood='#863f2a', cap='#bd6441'
let masonry
function bricks(){
 if(masonry)return masonry
 masonry=texture(512,1024,(c,W,H)=>{
  c.fillStyle='#c67762';c.fillRect(0,0,W,H)
  const h=H/154,w=W/29
  for(let i=0;i<154;i++)for(let j=-1;j<29;j++){
   c.fillStyle=['#b04b39','#b64d39','#b7503b','#b8513e'][(13*i+j*71+i*j+97)%4]
   c.fillRect(w*(j+(i%2)*.5),h*i,w-.47,h-.69)
  }
 })
 return masonry
}
// All half rounds share a chord on the wall. Keep the centre open above the
// shutters, including the soffits, rather than filling it with a cylinder.
function balcony(g,r){
 function arc(outer,inner,rows){
  const path=new T.Shape()
  path.moveTo(outer,0);path.absarc(0,0,outer,0,-Math.PI,true)
  if(inner){path.lineTo(-inner,0);path.absarc(0,0,inner,-Math.PI,0,false)}
  path.closePath()
  const geo=new T.ExtrudeGeometry(path,{depth:1,bevelEnabled:false,curveSegments:14})
  geo.rotateX(-Math.PI/2)
  const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),rows.length)
  for(const [i,[y,h,c,scale=1]] of rows.entries()){
   mesh.setMatrixAt(i,anchor(0,y,0,0,g).scale(new T.Vector3(scale,h,scale)))
   mesh.setColorAt(i,new T.Color(c))
  }
  mesh.castShadow=mesh.receiveShadow=true
  root.add(mesh)
 }
 const levels=Array.from({length:4},(_,i)=>(i+1)*floor)
 const slabs=levels.map(y=>[y-.22,.24,pale])
 slabs.push([.05,.15,'#d4c2ad',1.15],[.2,.15,'#e7dacd',1.07])
 arc(r,0,slabs)
 arc(r,r-.19,levels.flatMap(y=>[[y+.02,.6,red],[y+.62,.075,pale]]))
 arc(r+.044,r-.07,levels.flatMap(y=>[[y+.19,.082,'#a44232'],[y+.45,.07,'#ae4534']]))
 arc(r-.04,r-.127,levels.flatMap(y=>[[y+.79,.052,blue],[y+.99,.083,blue]]))
 for(const y of levels){
  for(let i=0;i<=8;i++){
   const a=i*Math.PI/8
   round(g,blue,(r-.08)*Math.cos(a),y+.83,(r-.08)*Math.sin(a),.064,.38)
  }
  if(y<4*floor){
   for(const side of [-1,1]){
    box(g,pale,side*(r-.12),y+1.65,.18,.21,3.27,.29)
    box(g,'#e6d6bf',side*r*.47,y+1.49,.085,r-.35,2.94,.14)
    box(g,'#714135',side*r*.47,y+1.15,.17,1.02,2.27,.09)
   }
  }
 }
 const w=r-.39
 for(const side of [-1,1]){
  const x=side*r*.51
  box(g,'#786d61',x,1.73,.072,w+.14,2.79,.13)
  for(let j=0;j<30;j++)box(g,j%3?'#b3aaa1':'#c1b9ae',x,.398+j*.089,.161,w,.076,.064)
  box(g,'#ded6ca',x,3.095,.16,w+.11,.19,.24)
  box(g,'#625b54',x,.406,.191,w,.077,.071)
  box(g,pale,side*(r-.11),1.74,.155,.22,2.93,.37)
 }
 round(g,pale,0,1.74,.31,.52,2.91)
 round(g,'#d0c2b9',0,.856,.31,.54,1.01)
}
function board(g,right){
 const span=4.15
 for(const x of [-span,0,span]){
  box(g,wood,x,1.59,0,.135,3.09,.16)
  box(g,cap,x,.17,0,.19,.2,.22)
 }
 box(g,'#633024',0,1.65,0,8.34,1.95,.145)
 const caseFront=plane(g,poster(right),0,1.49,.097,8.16,1.38)
 caseFront.name=right?'静以修身展板':'俭以养德展板'
 for(const x of [-span/2,span/2]){
  sign(g,'心灵驿站  健康指南',x,2.432,.099,3.97,.36,'#fff6e8','#803422','KaiTi,serif')
  box(g,cap,x,1.48,.114,.044,1.43,.04)
  for(const s of [-1,1])box(g,wood,x+s*span*.246,.498,0,2.14,.056,.077,0,'body',-s*8.5)
 }
 for(const y of [.75,2.227,2.678])box(g,wood,0,y,.125,8.41,.085,.116)
 for(const x of [-span,0,span])box(g,cap,x,1.65,.116,.108,2,.08)
 for(let i=-5;i<=5;i++)box(g,wood,i*.834,2.99,.25,.062,.082,1.23,0,'body',0,-7)
 const glass=new T.Mesh(new T.BoxGeometry(8.58,.042,1.21),new T.MeshLambertMaterial({
  color:'#afa89f',transparent:true,opacity:.48,depthWrite:false}))
 glass.rotation.x=-7*Math.PI/180;glass.position.set(0,3.06,.25);glass.applyMatrix4(g)
 glass.userData.noWalk=true;glass.userData.clipForeground=true;root.add(glass)
 box(g,wood,0,3.115,.854,8.62,.078,.069)
}
function ribbon(g,w,n){
 for(let i=0;i<4;i++){
  const y=i*floor+1.68
  box(g,pale,0,y,.055,w+.19,2.09,.13)
  box(g,'#376385',0,y,.148,w,1.94,.07,0,'windows')
  for(let j=1;j<n;j++)box(g,pale,w*(j/n-.5),y,.197,.06,2,.055)
  box(g,pale,0,y+.51,.201,w,.062,.048)
 }
}
// The two inner facades face each other across the walk. The front end of
// each wing turns through a quarter-circle behind the end of the noticeboard.
function outsideCorner(site,s){
 const r=3.1,g=anchor(s*12.6,0,48.4,0,site)
 const curve=(radius,a)=>[-s*radius*Math.sin(a),radius*Math.cos(a)]
 const arc=(inner,rows)=>{
  const shape=new T.Shape()
  for(let i=0;i<=18;i++){
   const [x,z]=curve(r,i*Math.PI/36),p=[x,-z]
   if(!i)shape.moveTo(...p);else shape.lineTo(...p)
  }
  for(let i=18;i>=0;i--){
   const [x,z]=curve(inner,i*Math.PI/36)
   shape.lineTo(x,-z)
  }
  shape.closePath()
  const geo=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false})
  geo.rotateX(-Math.PI/2)
  const cuts=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),rows.length)
  rows.forEach(([y,h,c],i)=>{
    cuts.setMatrixAt(i,anchor(0,y,0,0,g).scale(new T.Vector3(1,h,1)))
    cuts.setColorAt(i,new T.Color(c))
  })
  cuts.receiveShadow=cuts.castShadow=true;root.add(cuts)
 }
 const levels=[floor,2*floor,3*floor,4*floor]
 arc(0,[[0,.38,red],...levels.map(h=>[h-.23,.24,pale])])
 arc(r-.2,levels.flatMap(h=>[[h,.64,red],[h+.64,.088,pale]]))
 arc(r-.084,levels.slice(0,-1).flatMap(h=>[[h+.8,.064,blue],[h+1.02,.085,blue]]))
 for(let j=0;j<=6;j++){
  const a=j*Math.PI/12,[x,z]=curve(r-.07,a)
  for(const y of levels.slice(0,-1))round(g,blue,x,y+.87,z,.07,.37)
  round(g,pale,x,1.77,z,.069,2.82)
 }
 // Mesh screen follows the round end, inset behind the three board posts.
 const map=texture(256,256,(c,w)=>{
  c.fillStyle='#554e48';c.fillRect(0,0,w,w)
  c.strokeStyle='#ada89f';c.lineWidth=1.8;c.beginPath()
  for(let k=-16;k<32;k++)for(const sign of [-1,1]){
   c.moveTo(0,k*16);c.lineTo(w,k*16+sign*w)
  }
  c.stroke()
 })
 const screen=new T.Mesh(new T.CylinderGeometry(r-.125,r-.125,2.82,24,1,true,s>0?-Math.PI/2:0,Math.PI/2),
  new T.MeshLambertMaterial({map,side:T.DoubleSide}))
 screen.position.y=1.77;screen.applyMatrix4(g);screen.receiveShadow=true;screen.userData.clipForeground=true;root.add(screen)
}
export function entranceWing(site,s){
 const H=floor*4
 const along=z=>anchor(s*9.5,0,z,s*90,site)
 // A short return backs the curved end. The blue-window bay projects into
 // the court beside the red canopy. The other end opens towards Yucai Rd.
 box(site,red,s*11.05,H/2-.15,40.2,3.1,H+.3,16.4)
 box(site,red,s*14.65,H/2-.15,35.4,4.1,H+.3,6.8)
 for(let i=1;i<=4;i++){
   box(site,pale,s*11.05,i*floor-.08,40.2,3.14,.16,16.44)
   box(site,pale,s*14.65,i*floor-.08,35.4,4.13,.16,6.84)
 }
 box(site,pale,s*13.1,H+.13,35.4,7.2,.26,6.8)
 box(site,'#68727e',s*13.1,H+.27,35.4,6.87,.073,6.47)
 box(site,pale,s*11.05,H+.13,43.6,3.1,.26,9.6)
 box(site,'#68727e',s*11.05,H+.27,43.6,2.77,.073,9.27)
 for(const x of [16.66,22.13,26.06]){
   ribbon(anchor(s*x,0,51.5,0,site),x===16.66?6.44:3.25,x===16.66?5:3)
 }
 ribbon(along(35.25),5.7,5)
 balcony(along(40.25),2.13)
 outsideCorner(site,s)
 const wall=along(45.4)
 box(wall,red,0,H/2,.12,6,H,.24)
 plane(wall,bricks(),0,H/2,.25,6,H)
 for(let i=1;i<4;i++)box(wall,pale,0,i*floor-.087,.266,5.99,.145,.039)
 for(const side of [-1,1])box(wall,red,2.895*side,H/2,.272,.21,H,.18)
 const piece=plane(wall,wallArt(s>0),0,8.66,.408,4.64,9.46)
 piece.name=s>0?'静以修身':'俭以养德'
 piece.castShadow=true
 board(anchor(2.33*s,0,1.31,0,wall),s>0)
}
