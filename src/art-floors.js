import * as T from 'three'
import {anchor,box} from './shapes.js'
import {rad} from './places.js'
import {wings,stairs,registerColliders,plaque,gallery} from './school-floors.js'
import {artRooms,furniture} from './interiors.js'

// The guide faces the main gate towards local -X. Keep the exterior bay
// rhythm, including its fifth window band, above the four occupied levels.
const wall='#f4efe4',wood='#715448',frame='#d8e0db',brick='#b8503e',stone='#ded6c8'
const pitch=3.93,y0=.752,w=66.7,half=2.22,span=1.76
function opening(g,y,width,name,wide=false){
 const door=wide?1.9:1.08,height=wide?2.83:2.5
 for(const s of [-1,1]){
  const l=width/2-door,x=s*(door+l/2)
  box(g,wall,x,y+pitch/2,0,l,pitch,.173)
  box(g,'#ab9584',x,y+.091,.083,l,.182,.054)
  box(g,wood,s*door,y+height/2,0,.106,height,.228)
  box(g,wood,s*(door+.536),y+1.2,-.156,.94,2.4,.084)
  box(g,'#86a9af',s*(door+.536),y+1.68,-.211,.61,.96,.048)
  box(g,'#b3a079',s*(door+.843),y+1.027,-.231,.164,.066,.101)
  if(wide){
   box(g,'#b79359',s*3.46,y+1.7,.147,1.67,2.56,.119)
   box(g,'#833e31',s*3.46,y+1.7,.214,1.51,2.38,.051)
   plaque(g,name,s*3.46,y+1.78,.264,1.29)
  }
 }
 box(g,wall,0,y+(height+pitch)/2,0,door*2,pitch-height,.176)
 box(g,wood,0,y+height,0,door*2+.16,.134,.231)
 plaque(g,name,0,y+height+.441,.139,1.26)
}
export function artsWing(g,inset){
 const end=w/2-inset,mid=-inset/2,run=w-inset
 const wing={id:'art',g,inv:g.clone().invert(),angle:Math.atan2(g.elements[2],g.elements[0]),
  w,d:24,n:4,pitch,y0,x:0,half,front:12,door:0,start:-span,steps:11,turn:-span-3.85,wall:-7.53,rooms:[]}
 wings.push(wing)
 const hit=[]
 function room(kind,x,z,yaw,j,sx,sz,variant=0){
  const model=furniture(kind,variant),y=y0+j*pitch
  const matrix=anchor(x,y,z,yaw,g).scale(new T.Vector3(sx,pitch/3.8,sz))
  wing.rooms.push({id:'art',model,kind,matrix,inv:matrix.clone().invert(),cx:x,cz:z,j,y,size:j?model.w*sx:25})
  for(const [u,v,r,a,b,c] of model.bounds)hit.push(anchor(u,v,r,0,matrix).scale(new T.Vector3(a,b,c)))
 }
 stairs(wing)
 const floor=(a,b,l,r,y,thick=.21)=>box(g,stone,(a+b)/2,y-thick/2,(l+r)/2,b-a,thick,r-l)
 const left=-w/2,zEnd=11.79
 floor(left,end,-12,10.03,y0,1.7)
 box(g,brick,0,8,-13.11,16.7,16,2.58)
 box(g,wall,0,8,-9.83,2*half,16,4.61)
 for(const side of [-1,1]){
  const out=side>0?end:left,inner=8.35*side,cx=(inner+out)/2,width=Math.abs(inner-out)
  floor(Math.min(out,inner),Math.max(out,inner),10,12,y0,1.69)
  box(g,brick,out,8,0,.27,16.45,24)
  box(g,wall,out-side*.154,8,0,.06,16.44,23.68)
  box(g,brick,cx,8,-11.916,width,16.45,.2)
  box(g,brick,inner,8,11.01,.21,16.45,2.04)
  // End panels of the outer stair lobby facing the building's rear wall.
  box(g,wall,side*5.275,8,-11.835,6.12,16.42,.23)
  box(g,wall,side*8.352,8,-7.03,.186,16.42,9.99)
 }
 for(let j=0;j<4;j++){
  const y=y0+j*pitch
  if(j>0){
   floor(left,end,-span,10,y)
   floor(left,-half,-12,-span,y)
   floor(half,end,-12,-span,y)
   floor(left,-8.35,10,12,y)
   floor(8.35,end,10,12,y)
  }
  // Central window, balcony edge, floor directory and lighting.
  if(j>0){
   box(g,frame,0,y+1.88,10,16.74,3.81,.192)
   box(g,'#abd0df',0,y+2.05,9.88,16.09,2.71,.096,0,'windows')
   for(let q=-5;q<=5;q++)box(g,frame,q*1.471,y+2.05,9.79,.092,2.76,.11)
  }
  for(const s of [-1,1]){
   box(g,wall,s*8.31,y+pitch/2,5.903,.176,pitch,8.27)
   box(g,wall,s*5.28,y+pitch/2,-span,6.12,pitch,.165)
   const name=[s<0?'← 校史馆':'排练室 →',s<0?'← 画室':'书法室 →','音乐教室',s>0?'金工教室 →':'← 科技馆'][j]
   plaque(g,name,s*4.83,y+1.73,-span+.11,1.65)
   for(const z of [3.2,7.6]){
    box(g,'#fff7e9',s*5.8,y+pitch-.39,z,2.03,.067,.336,0,'light')
    box(g,'#a4a4a2',s*5.8,y+pitch-.312,z,2.14,.079,.38)
   }
  }
  gallery(anchor(mid,0,0,0,g),y,run,-span,span,pitch)
  for(const side of [-1,1]){
   const inner=8.35*side,out=side>0?end:left,width=Math.abs(out-inner),cx=(inner+out)/2
   if(!j){
    // One large room at each end of the ground floor, entered directly
    // from the lobby. History is on the end closest to the main gate.
    const kind=side<0?'history':'rehearsal'
    opening(anchor(inner,0,0,side*90,g),y,23.79,artRooms[kind],true)
    if(side<0)room(kind,cx,0,-90,j,23.39/23,(width-.41)/24)
    else{
     room(kind,cx,0,90,j,1.88,(width-.42)/10)
     for(const s of [-1,1])box(g,wood,cx,y+.37,s*11.52,width-.24,.74,.403)
    }
   }
   for(const sign of [-1,1]){
    const a=anchor(cx,y,sign*zEnd,sign<0?0:180,g)
    box(a,wall,0,pitch*.5,0,width,pitch,.16)
    box(a,'#b19a87',0,.11,.093,width,.22,.066)
    for(let i=0;i<2;i++){
     const u=cx+(i-.5)*width/2
     if(j){
      const kind=j===1?(side===1&&sign===-1&&i===0?'ink':'studio'):j===2?'music':side>0&&(sign>0||i===1)?'metal':'tech'
      const yaw=sign>0?180:0,z=sign*(zEnd+span)*.5
      opening(anchor(u,0,sign*span,yaw,g),y,width/2,artRooms[kind])
      room(kind,u,z,yaw,j,(width/2-.234)/12,(zEnd-span-.25)/10,(side>0?2:0)+((i+(sign>0?1:0))%2))
     }
    }
    if(j)for(const u of [inner,cx])box(g,wall,u,y+pitch/2,sign*(zEnd+span)*.5,.137,pitch,zEnd-span)
    // Exhibition panels and instruments are backed by uninterrupted walls.
    if(j)continue
    const bays=side>0?4:5
    for(let i=0;i<bays;i++){
     const u=(i-(bays-1)*.5)*4.7
     box(a,'#849797',u,1.71,.112,3.341,1.952,.056)
     box(a,'#b5d4dd',u,1.71,.16,3.23,1.85,.058,0,'windows')
     box(a,frame,u,1.71,.206,.061,1.9,.077)
     box(a,frame,u,2.23,.206,3.26,.052,.077)
     box(a,frame,u,.77,.205,3.42,.072,.223)
    }
   }
  }
 }
 floor(left,end,-12,10,y0+4*pitch)
 box(g,wall,0,17.76,-2,16.76,2.84,24)
 registerColliders(hit)
}
