// Ground references: Ti1voNfYAfRhyUhs and HFQs3kxOsnEHEPza at the main
// stadium, ZdrEUTUVSviRvpyy and xzLtU8RXEW9g7guz on the hill.
import {APRON} from './sports-levels.js'
import {buildDeck,DECK} from './deck.js'
import {stadium} from './sports.js'
import {root,anchor,onMap,box,round,sign} from './shapes.js'

const white='#f4ecdc',metal='#b7c3c5',blue='#3986ac',brick='#b65037'
function flag(g,x,z){
 box(g,'#a34334',x,.49,z,8.45,1.02,1.61)
 box(g,white,x,1,z,8.67,.18,1.84)
 for(const s of [-1,0,1]){
  const height=s?14.35:15.68
  round(g,metal,x+3.65*s,height/2,z,.13,height)
  round(g,'#e3c480',x+3.65*s,height,z,.24,.21)
 }
 box(g,'#e82920',x+1.67,14.34,z,3.29,2.19,.075)
 for(const s of [-1,1]){
  const side=anchor(x+.61,14.77,z+.042*s,s>0?0:180,g)
  sign(side,'★',0,0,.01,.81,.77,'#ffdb58','transparent','Arial')
  for(let i=0;i<4;i++){
   const a=(i-1.5)*.61
   sign(side,'★',s*.76*Math.cos(a),.76*Math.sin(a),.01,.31,.3,'#ffdb58','transparent','Arial')
  }
 }
}
function guard(g,x,y,z,len){
 box(g,white,x,y+.2,z,len,.4,.24)
 box(g,blue,x,y+1.04,z,len,.093,.089)
 const n=Math.ceil(len/.74)
 for(let i=0;i<=n;i++)box(g,blue,x+(i/n-.5)*len,y+.71,z,.062,.68,.08)
}
function risers(g,main){
 const half=main?64.5:57,center=main?13:15,count=main?3:4
 const step=(half-center)/count
 // Brick service rooms below an open walkway and stepped tiled terraces.
 box(g,brick,0,1.27,-2.43,half*2,3.61,13.68)
 box(g,white,0,3.18,-1.91,half*2+.09,.42,14.93)
 for(let i=-5;i<=5;i++){
  const x=i*half/5.58
  box(g,'#898f8e',x,1.29,4.47,2.48,2.54,.18)
  box(g,'#516d76',x,1.41,4.59,.095,2.25,.05)
  for(const s of [-1,1])box(g,'#4b6876',x+3.52*s,2.35,4.48,1.92,.59,.17,0,'windows')
 }
 guard(g,0,3.39,5.49,half*2)
 for(const s of [-1,1]){
  const side=anchor(s*(half+center)/2,0,0,0,g)
  for(let j=0;j<count;j++){
   // Reserve a full tread width instead of covering a seat joint with
   // thin steps. All aisle blocks now bear on the solid concourse.
   const aisle=i=>i===1||!main&&i===3
   const left=center+j*step+(aisle(j)?.67:0),right=center+(j+1)*step-(aisle(j+1)?.67:0)
   const x=s*(left+right)/2,width=right-left
   const color=j%2?'#b35743':'#bfb4a9'
   for(let i=0;i<11;i++){
    const z=2.36-i*1.04,h=.363*(i+1)
    box(g,color,x,3.39+h/2,z,width,h,1.04)
    box(g,j%2?'#963732':'#9d9b98',x,3.36+h,z+.51,width,.087,.066)
   }
   if(aisle(j)){
    const edge=s*(center+j*step)
    for(let i=0;i<22;i++){
     const height=(i+1)*.1815
     box(g,white,edge,3.39+height/2,2.62-i*.52,1.34,height,.52)
    }
    for(const t of [-1,1])box(g,blue,edge+.66*t,6.23,-2.85,.089,.09,12.01,0,'body',0,19.2)
    for(let i=0;i<6;i++)for(const t of [-1,1])box(g,blue,edge+.66*t,3.89+i*.713,2.28-i*2.04,.07,.91,.07)
   }
  }
  guard(side,0,7.41,-8.45,half-center)
  if(!main)for(let j=0;j<=6;j++){
   const x=s*(center+j/6*(half-center))
   box(g,brick,x,7.86,-8.45,.44,1.33,.44)
   box(g,white,x,8.51,-8.45,.5,.12,.5)
  }
  // Short side flights rise to the main concourse.
  if(main){
   for(let i=0;i<18;i++)box(g,'#d9b6a3',s*(center-5.71+i*.327),.09+i*.094,5.25,.34,.2+i*.188,1.41)
   box(g,blue,s*(center-2.88),2.49,6.02,6.78,.096,.09,0,'body',s*29.2)
  }
 }
 for(let i=0;i<5;i++)box(g,white,0,3.45+i*.34,1.82-i*2.24,center*2,.68+i*.68,2.26)
 guard(g,0,6.52,-8.65,center*2)
}
// Retain the perimeter, garage and existing fabric roof constructed by buildDeck.
// Only the two center panels have inward-draining funnels above the rostrum.
function centralFabric(track,f){
 for(const panel of track.children){
  if(panel.geometry?.type!=='PlaneGeometry'||panel.position.x!==54||Math.abs(panel.position.z)>7)continue
  const points=panel.geometry.attributes.position
  const shoulder=panel.geometry.parameters.width*3/14
  for(let i=0;i<points.count;i++){
   const x=points.getX(i),y=points.getY(i)
   const fall=Math.max(0,1-Math.abs(Math.abs(x)-shoulder)/shoulder)**1.43*Math.max(0,1-Math.abs(y)/8)**1.18
   points.setZ(i,2.02+y*.083-7.44*fall)
  }
  points.needsUpdate=true
  panel.geometry.computeVertexNormals()
  for(const s of [-1,1])round(f,metal,panel.position.z+shoulder*s,5.76,-2,.42,2.36)
 }
 // Narrow truss rails and cantilevers are below the tensile fabric.
 for(const s of [-1,1]){
  box(f,metal,s*38.7,12.81,5.96,51.62,.17,.17)
  for(let i=1;i<=4;i++){
   const x=s*(i+.5)*12.9
   round(f,white,x,9.27,-5.91,.48,5.95)
   box(f,metal,x,12.11,-2,.17,.17,16,0,'body',0,-4.75)
   box(f,metal,x,11.67,-1.96,.15,.15,15.89,0,'body',0,-4.75)
   for(let j=0;j<16;j++)box(f,metal,x,11.91+(j-7.5)*.083,-9.5+j,.086,.078,1.13,0,'body',0,j%2?19:-28)
  }
 }
 box(f,metal,0,14.74,5.98,25.9,.17,.17)
}
function upperShelter(g){
 // Temporary construction netting hides the central frame in the field view.
 // The open front and shallow canopy follow the visible outline and aerial view.
 box(g,'#ccd7d9',0,11.81,-1.95,32.4,.48,15.17,0,'body',0,-4.4)
 box(g,'#f7f5ee',0,12.12,-1.95,32.51,.21,15.39,0,'body',0,-4.4)
 box(g,white,0,12.08,5.7,32.55,.63,.25)
 for(let i=-3;i<=3;i++){
  const x=i*4.96
  round(g,metal,x,8.37,-7.7,.36,5.96)
  box(g,metal,x,11.49,-1.97,.2,.22,15.06,0,'body',0,-4.4)
  box(g,metal,x,10.38,-5.35,.19,.18,5.32,0,'body',0,-25)
 }
}
function field(x,y,a,l,w){
 const first=w===90,frame=onMap(x,y,a,first?DECK:0),t=stadium(l,w)
 const f=anchor(w/2+7,0,0,90,frame)
 if(first){
  t.children[0].position.y=APRON-DECK
  buildDeck(t)
  centralFabric(t,f)
 }else upperShelter(f)
 t.applyMatrix4(frame)
 root.add(t)
 risers(f,first)
 // Flagpoles stand on the opposite straight, along the outer edge of the track.
 flag(anchor(-w/2-1.22,0,0,-90,frame),0,0)
}
export function fields(){
 field(526,1714,13,164,90)
 field(449,181,-104,150,77)
}
