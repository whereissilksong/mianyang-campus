// Ground references: Ti1voNfYAfRhyUhs and HFQs3kxOsnEHEPza at the main
// stadium, ZdrEUTUVSviRvpyy and xzLtU8RXEW9g7guz on the hill.
import * as T from 'three'
import {APRON} from './sports-levels.js'
import {ridgePaving} from './academic-layout.js'
import {buildDeck,DECK} from './deck.js'
import {stadium} from './sports.js'
import {rostrum} from './rostrum.js'
import {root,anchor,onMap,box,round,sign,texture} from './shapes.js'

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
// Stand coordinates are in metres. +z looks out onto the track. The platform
// elevations are shared by all the stairs, the bleachers and their landings.
const gallery=3.39, aisleFront=2.88, aisleBack=-6.52, rear=-9.27
const rows=10, rise=.36, top=gallery+rows*rise, tread=(aisleFront-aisleBack)/rows
const stone='#d9d2c7', edgeBlue='#2674a4', coping='#fff6e7'

// One texture and one draw per finish per field. Keep the original closed
// volumes for walking and picking. UVs follow the courses across step joints.
function finish(flat){
 const positions=[],uv=[],colors=[]
 const map=texture(256,256,c=>{
  c.fillStyle=flat?'#c9c9c9':'#909090'
  c.fillRect(0,0,256,256)
  const width=flat?128:64,height=flat?128:16
  for(let i=0;i<256/height;i++)for(let j=-1;j<256/width;j++){
   c.fillStyle=['#fafafa','#ffffff','#f6f6f6','#fdfdfd'][(i*7+j+4)%4]
   c.fillRect(width*(j+(!flat&&i%2 ? .5 : 0)),i*height,width-1,height-1)
  }
  if(flat)for(let i=1;i<=4600;i++){
   c.fillStyle=i%2?'#25252528':'#77777732'
   c.fillRect((i*79.831)%256,(i*i*.17683)%256,1.7,1.3)
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 function face(g,color,x,y,z,w,d){
  const tint=new T.Color(color),v=new T.Vector3()
  for(const i of [0,1,3,0,3,2]){
   const u=x+(i%2-.5)*w,b=(flat?z:y)+(i<2?-.5:.5)*d
   v.set(u,flat?y:b,flat?b:z).applyMatrix4(g)
   positions.push(v.x,v.y,v.z)
   colors.push(tint.r,tint.g,tint.b)
   uv.push(u/(flat?1.88:1.28),b/(flat?1.88:1.12))
  }
 }
 function submit(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const m=new T.Mesh(geo,new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
  m.userData.noWalk=true
  m.receiveShadow=true
  root.add(m)
 }
 return {face,submit}
}
let tile,slab

function guard(g,x,y,z,len){
 if(len<.02)return
 box(g,white,x,y+.185,z,len,.37,.2)
 for(const side of [-1,1])tile.face(g,white,x,y+.17,z+side*.1,len,.34)
 box(g,coping,x,y+.37,z,len,.06,.23)
 box(g,edgeBlue,x,y+1.05,z,len,.08,.083)
 box(g,blue,x,y+.55,z,len,.036,.04)
 const n=Math.ceil(len/.42)
 for(let i=0;i<=n;i++)box(g,blue,x+(i/n-.5)*len,y+.715,z,.043,.67,.047)
}

function pitchRail(g,x0,y0,x1,y1,z){
 const dx=x1-x0,dy=y1-y0, angle=Math.atan2(dy,dx)*180/Math.PI
 for(const h of [.26,1.03])box(g,h>1?edgeBlue:blue,(x0+x1)/2,(y0+y1)/2+h,z,
  Math.hypot(dx,dy)+.035,.074,.079,0,'body',angle)
 const n=Math.ceil(dx/.37)
 for(let i=0;i<=n;i++)box(g,blue,x0+i*dx/n,y0+i*dy/n+.536,z,.046,1.04,.048)
}

// Both cheeks are filled to the ground. A thin projecting nosing separates
// the stone tread from its brick riser, including on the underside view.
function flight(g,foot,head,base,level,z,width,count){
 const dx=(head-foot)/count, dy=(level-base)/count
 for(let i=0;i<count;i++){
  const x=foot+dx*(i+.5),h=dy*(i+1)
  box(g,brick,x,base+h/2-.055,z,Math.abs(dx),h+.01,width)
  box(g,stone,x,base+h-.025,z,Math.abs(dx)+.002,.05,width+.05)
  slab.face(g,stone,x,base+h,z,Math.abs(dx),width)
  for(const s of [-1,1])tile.face(g,brick,x,base+(h-.05)/2,z+s*width/2,Math.abs(dx),h-.05)
 }
 const ascending=dx>0
 for(const side of [-1,1])pitchRail(g,Math.min(foot,head),ascending?base:level,
  Math.max(foot,head),ascending?level:base,z+side*(width/2-.045))
}

// The first stand has three back landings facing the raised teaching court.
// The survey shows the blue rails through the trees. Pairing the flights is
// based on the on-site description. Their spacing follows the canopy bays.
function rearFlights(g,half){
 const level=ridgePaving-DECK, depth=2.25, halfPad=1.54, run=4.48
 let last=-half
 for(const x of [-51.6,-25.8,0]){
  const z=rear-depth/2
  guard(g,(last+x-halfPad)/2,top,rear+.1,x-halfPad-last)
  last=x+halfPad
  box(g,brick,x,(top+level)/2-.08,z,2*halfPad,top-level+.04,depth)
  box(g,stone,x,top-.05,z,2*halfPad,.1,depth)
  slab.face(g,stone,x,top,z,2*halfPad,depth)
  tile.face(g,brick,x,(top+level-.1)/2,z-depth/2,2*halfPad,top-level-.1)
  guard(g,x,top,rear-depth+.06,2*halfPad)
  for(const side of [-1,1]){
   const head=x+side*halfPad
   flight(g,head+side*run,head,level,top,z,depth,14)
  }
 }
 guard(g,(last+half)/2,top,rear+.1,half-last)
}

function facade(g,half,main){
 const wall=main?half:half-2.25
 box(g,brick,0,1.27,-2.43,wall*2,3.61,13.68)
 box(g,white,0,gallery-.21,-2.43,wall*2,.42,13.68)
 tile.face(g,brick,0,1.55,4.41,wall*2,2.84)
 tile.face(g,white,0,gallery-.21,4.41,wall*2,.42)
 slab.face(g,stone,0,gallery,(4.41+aisleFront)/2,wall*2,4.41-aisleFront)
 // Narrow service windows sit immediately below the deck fascia. Keep
 // stair bays free of painted doors and cross members.
 for(let i=-5;i<=5;i++){
  const x=i*wall/(main?5.96:5.54)
  if(main&&Math.abs(i)===1)continue
  box(g,'#8e9698',x,1.32,4.43,2.42,2.46,.08)
  box(g,'#475e69',x,1.32,4.48,.053,2.46,.046)
  box(g,'#5e6767',x,2.56,4.48,2.48,.09,.075)
  for(const s of [-1,1]){
   box(g,'#cad3cb',x+s*.106,1.33,4.515,.043,.29,.046)
   box(g,i%2?white:'#9c432f',x+s*1.56,1.55,4.5,.155,2.9,.19)
   if(!main||Math.abs(i)<5||s*i<0){
    box(g,'#3f5661',x+s*3.33,2.56,4.43,1.85,.51,.06,0,'windows')
    box(g,'#9ca7a6',x+s*3.33,2.56,4.47,.05,.52,.043)
   }
  }
 }
 if(main){
  // Four lateral flights beside the track. The gallery is recessed at each
  // flight so that the previous continuous parapet cannot seal the top step.
  for(const s of [-1,1]){
   let start=0
   for(const head of [12.7,half-2.23]){
    const foot=head-6.5
    guard(g,s*(start+head)/2,gallery,4.295,head-start)
    flight(g,s*foot,s*head,APRON-DECK,gallery,5.48,1.98,19)
    box(g,brick,s*(head+1.115),1.51,5.45,2.23,3.02,2.08)
    box(g,white,s*(head+1.115),gallery-.2,5.45,2.23,.4,2.08)
    tile.face(g,brick,s*(head+1.115),1.55,6.49,2.23,2.88)
    slab.face(g,stone,s*(head+1.115),gallery,5.45,2.23,2.08)
    guard(g,s*(head+1.115),gallery,6.39,2.23)
    guard(anchor(s*(head+2.13),0,5.35,90,g),0,gallery,0,2.08)
    start=head+2.23
   }
  }
 }else{
  // The hill field has an uninterrupted front balcony. Keep the approach
  // flights at the two ends, running along the outside of the service rooms.
  box(g,'#e4d3bc',0,-.04,5.71,2*half,.36,2.6)
  box(g,'#d9bca4',0,gallery-.2,5.29,2*half,.4,1.76)
  slab.face(g,stone,0,gallery,5.29,2*half,1.76)
  guard(g,0,gallery,6.07,2*half)
  for(const s of [-1,1]){
   const x=s*(half-1.125)
   const side=anchor(x,0,0,90,g)
   box(g,brick,x,1.51,5.29,2.25,3.02,1.76)
   box(side,'#e4d3bc',.05,-.04,0,8.72,.36,2.25)
   flight(side,-2.36,4.41,.14,gallery,0,2.15,19)
   guard(anchor(s*(half-.1),0,5.29,90,g),0,gallery,0,1.76)
  }
 }
}

// Half-step cross aisles pass all the way between the two galleries.
// Their own bays are removed from the tiers, rather than overlaid on them.
function aisle(g,x,w){
 for(let i=0;i<2*rows;i++){
  const h=(i+1)*rise/2,z=aisleFront-(i+.5)*tread/2
  box(g,stone,x,gallery+h/2,z,w,h,tread/2)
  slab.face(g,stone,x,gallery+h,z,w,tread/2)
  box(g,coping,x,gallery+h-.027,z+tread/4,w,.054,.033)
 }
}

function bank(g,x,w,color,rostrum=false){
 const multiple=rostrum?2:1
 for(let i=0;i<rows;i+=multiple){
  const h=(i+multiple)*rise,z=aisleFront-(i+multiple/2)*tread
  box(g,color,x,gallery+h/2,z,w,h,tread*multiple)
  slab.face(g,color,x,gallery+h,z,w,tread*multiple)
  box(g,rostrum?coping:color===brick?'#92372a':'#aaa29a',x,gallery+h-.04,
   z+tread*multiple/2,w,.08,.064)
 }
}

function risers(g,main){
 tile=finish(false)
 slab=finish(true)
 const half=main?64.5:57,end=main?half:half-2.25,center=main?13:15
 const groups=main?3:4, step=(end-center)/groups
 facade(g,half,main)
 // Common concourse. The front and rear routes meet on the same tread.
 box(g,stone,0,(gallery+top)/2,(rear+aisleBack)/2,2*end,top-gallery,aisleBack-rear)
 slab.face(g,stone,0,top,(rear+aisleBack)/2,2*end,aisleBack-rear)
 tile.face(g,white,0,(gallery+top)/2,rear,2*end,top-gallery)
 if(main)rearFlights(g,half)
 else{
  guard(g,0,top,rear+.1,2*end)
  for(let i=-9;i<=9;i++){
   const x=i*(end-.3)/9
   box(g,brick,x,top+.65,rear+.15,.46,1.3,.46)
   box(g,coping,x,top+1.3,rear+.15,.53,.1,.53)
  }
 }
 const middle=rostrum(g,main,aisleFront,aisleBack,gallery,top,slab)
 const whiteBay=center-.9-middle/2
 for(const side of [-1,1]){
  bank(g,side*(middle+whiteBay)/2,whiteBay,white,true)
  // Gray, red, gray blocks in the lower field. Four bays on the hill.
  for(let i=0;i<groups;i++){
   const x=center+i*step
   aisle(g,side*x,1.8)
   bank(g,side*(x+step/2),step-1.8,i%2?brick:'#beb3a7')
  }
  aisle(g,side*(end-.45),.9)
  const edge=anchor(side*(end-.065),0,0,90,g)
  pitchRail(edge,aisleBack,top,aisleFront,gallery,0)
  guard(edge,(rear+aisleBack)/2,top,0,aisleBack-rear)
  guard(edge,(aisleFront+4.41)/2,gallery,0,4.41-aisleFront)
 }
 tile.submit()
 slab.submit()
 tile=slab=null
}
// Retain the perimeter, garage and existing fabric roof constructed by buildDeck.
// Only the two center panels have inward-draining funnels above the rostrum.
function centralFabric(track,f){
 function stay(x,y,z,u,v,w){
  const plan=Math.hypot(u-x,w-z),degrees=180/Math.PI
  box(f,white,(x+u)/2,(y+v)/2,(z+w)/2,Math.hypot(plan,v-y),.069,.069,
   Math.atan2(w-z,u-x)*degrees,'body',Math.atan2(v-y,plan)*degrees)
 }
 for(const panel of track.children){
  if(panel.geometry?.type!=='PlaneGeometry'||panel.position.x!==54)continue
  const points=panel.geometry.attributes.position
  const mast=panel.position.z
  // Tension cables run from mast to mast. Raise the rear tent edge locally
  // over each post cap so the columns cannot poke through the membrane.
  if(mast<58)for(const s of [-1,1])stay(mast+6.45,16.49,-2,mast+6.45+s*6.45,17.79,-2)
  if(Math.abs(mast)>7){
   for(let i=0;i<points.count;i++){
    const rise=Math.max(0,1-Math.abs(points.getY(i)+7)/2.5)*(1-Math.abs(points.getX(i))/6.46)
    points.setZ(i,points.getZ(i)+1.03*rise)
   }
   points.needsUpdate=true
   panel.geometry.computeVertexNormals()
   continue
  }
  for(const s of [-1,1]){
   stay(mast,17.79,-2,mast+s*6.45,14.87,6)
   stay(mast,17.79,-2,mast+s*6.45,13.55,-10)
  }
  const shoulder=panel.geometry.parameters.width*3/14
  for(let i=0;i<points.count;i++){
   const x=points.getX(i),y=points.getY(i)
   // Each funnel drains into a round collar, with a shared straight edge
   // at the fabric seams. Avoid low triangular tips between adjacent bays.
   const distance=Math.abs(Math.abs(x)-shoulder)
   const span=Math.abs(x)<shoulder?shoulder:panel.geometry.parameters.width/2-shoulder
   const fall=Math.max(0,1-distance/span)**1.43*Math.max(0,1-Math.abs(y)/8)**1.18
   points.setZ(i,2.02+y*.083-7.44*fall)
  }
  points.needsUpdate=true
  panel.geometry.computeVertexNormals()
  for(const s of [-1,1]){
   const x=panel.position.z+shoulder*s
   round(f,metal,x,5.76,-2,.42,2.36)
   round(f,white,x,6.93,-2,.73,.22)
  }
 }
 // Narrow truss rails and cantilevers are below the tensile fabric.
 for(const s of [-1,1]){
  box(f,metal,s*38.7,12.81,5.96,51.62,.17,.17)
  box(f,metal,s*38.7,12.34,5.94,51.62,.12,.12)
  for(let j=0;j<48;j++)box(f,metal,s*(13.44+j*1.075),12.58,5.94,
   1.17,.057,.055,0,'body',s*(j%2?24:-24))
  for(let i=1;i<=4;i++){
   const x=s*(i+.5)*12.9
   round(f,white,x,9.27,-5.91,.48,5.95)
   round(f,metal,x,7.01,-5.91,.61,.18)
   round(f,white,x,12.48,-9,.62,.12)
   for(const dx of [-1,1]){
    box(f,metal,x+dx*3.225,11.91,-2,6.45,.098,.108)
    box(f,metal,x+dx*3.225,12.95,-2,6.81,.087,.088,0,'body',-dx*18)
   }
   box(f,'#465866',x,12.96,5.81,.52,.35,.25,0,'body',0,30)
   box(f,'#fff7dd',x,12.87,5.95,.45,.27,.041,0,'light',0,30)
   box(f,metal,x,12.11,-2,.17,.17,16,0,'body',0,-4.75)
   box(f,metal,x,11.67,-1.96,.15,.15,15.89,0,'body',0,-4.75)
   for(let j=0;j<16;j++)box(f,metal,x,11.91+(j-7.5)*.083,-9.5+j,.086,.078,1.13,0,'body',0,j%2?19:-28)
  }
 }
 box(f,metal,0,14.74,5.98,25.9,.17,.17)
}

// The two words on either side of the goal each span five separate boards.
// The wall segments are the same 4.5-degree bays as in buildDeck.
function endBoards(frame){
 const text='野蛮其体魄文明其精神'
 for(let i=0;i<text.length;i++){
  const angle=(9.5+i*2+(i>=5?3:0))*Math.PI/40
  const g=anchor(45*Math.cos(angle),APRON-DECK,37+45*Math.sin(angle),angle*180/Math.PI+90,frame)
  for(const x of [-.74,.74])box(g,metal,x,.73,-.08,.075,1.37,.09)
  box(g,'#7b2329',0,1.53,.16,2.52,2.25,.17)
  sign(g,text[i],0,1.53,.255,2.45,2.18,'#fff5ec','#932f36')
 }
}
// Place the blue exercise bars and green surfacing by the bend, clear of
// the racing lanes and the parallel paved path. The offset is approximate.
function exerciseBars(frame){
 const g=anchor(-39.68,0,-25.7,90,frame)
 box(g,'#699c5b',0,.013,0,11.36,.112,2.2)
 for(let i=0;i<=7;i++){
  const x=(i-3.5)*1.46
  round(g,'#1986c2',x,1.37,-.3,.105,2.67)
  round(g,metal,x,2.71,-.3,.115,.06)
  if(i===7)continue
  const n=i<2?1:9
  for(let j=0;j<n;j++)box(g,'#25669c',x+.73,2.63-j*.269,-.3,1.45,.055,.055)
 }
}
function upperShelter(g){
 // Temporary construction netting hides the central frame in the field view.
 // The open front and shallow canopy follow the visible outline and aerial view.
 box(g,'#ccd7d9',0,11.81,-1.95,32.4,.48,15.17,0,'body',0,-4.4)
 box(g,'#f7f5ee',0,12.12,-1.95,32.51,.21,15.39,0,'body',0,-4.4)
 box(g,white,0,12.08,5.7,32.55,.63,.25)
 for(let i=-3;i<=3;i++){
  const x=i*4.96
  // Keep the back walkway clear of the seven canopy columns.
  round(g,metal,x,9.04,-8.84,.36,4.46)
  box(g,metal,x,11.49,-1.97,.2,.22,15.06,0,'body',0,-4.4)
  box(g,metal,x,10.21,-6.35,.19,.18,5.63,0,'body',0,-25)
 }
}
function field(x,y,a,l,w){
 const first=w===90,frame=onMap(x,y,a,first?DECK:0),t=stadium(l,w)
 const f=anchor(w/2+7,0,0,90,frame)
 if(first){
  t.children[0].position.y=APRON-DECK
  buildDeck(t)
  centralFabric(t,f)
  endBoards(frame)
 }else{
  upperShelter(f)
  exerciseBars(frame)
 }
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
