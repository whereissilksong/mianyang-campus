import * as T from 'three'
import {anchor,box,texture,plane,root} from './shapes.js'

// Wall coordinates are in metres. The brickwork belongs to the building,
// z=0 is its outer surface and all applied details face +Z.
const storey=3.4,ivory='#e4dfd4',frame='#273e4c',alloy='#aaaeb0'
const glass=['#396079','#43697c','#34576b','#48728b','#38667e']
let joints,net,fan
function mortar(g,width,height){
 if(!joints){
  joints=texture(512,512,(c,w,h)=>{
   const dx=w/6,dy=h/20
   for(let j=0;j<20;j++){
    c.fillStyle='rgba(255,229,203,.23)'
    c.fillRect(0,j*dy,w,2.2)
    for(let i=0;i<6;i++)c.fillRect((i+(j%2)*.5)*dx,j*dy+2,1.9,dy-2)
    c.fillStyle='rgba(63,29,19,.13)'
    c.fillRect(0,j*dy+2.2,w,1.15)
   }
  })
  joints.wrapS=joints.wrapT=T.RepeatWrapping
  joints.anisotropy=4
 }
 const skin=plane(g,joints,0,height/2,.007,width,height)
 const uv=skin.geometry.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*width/1.44,uv.getY(i)*height/1.44)
 skin.material.alphaTest=.008
 skin.material.depthWrite=false
}

// Repeated diamond mesh and condenser grilles use two triangles per panel.
function graphic(kind){
 if(kind==='fan'){
  if(!fan)fan=texture(128,128,(c,w,h)=>{
   c.translate(w/2,h/2)
   c.fillStyle='#5f727b';c.beginPath();c.arc(0,0,60,0,2*Math.PI);c.fill()
   for(let j=0;j<5;j++){
    c.fillStyle='#374957';c.beginPath();c.moveTo(0,0)
    c.quadraticCurveTo(18,-23,52,-10);c.quadraticCurveTo(50,23,0,0)
    c.fill();c.rotate(2*Math.PI/5)
   }
   c.strokeStyle='#c6cfcf';c.lineWidth=3
   for(let i=0;i<6;i++){c.beginPath();c.arc(0,0,10+i*10,0,2*Math.PI);c.stroke()}
  })
  return fan
 }
 if(!net)net=texture(512,256,(c,w,h)=>{
  c.strokeStyle='rgba(208,220,219,.76)';c.lineWidth=1.85
  c.beginPath()
  for(let i=-h;i<=w+h;i+=28)for(const s of [-1,1]){
   c.moveTo(i,0);c.lineTo(i+s*h,h)
  }
  c.stroke()
 })
 return net
}
function panels(g,kind,items){
 if(!items.length)return
 const mat=new T.MeshLambertMaterial({map:graphic(kind),transparent:true,depthWrite:false})
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(),mat,items.length)
 for(const [i,[x,y,z,w,h]] of items.entries()){
  mesh.setMatrixAt(i,anchor(x,y,z,0,g).scale(new T.Vector3(w,h,1)))
 }
 mesh.receiveShadow=true
 root.add(mesh)
}

// Put the gold characters in the brick spandrels. For non-standard spacing
// use an independent plane per letter and interrupt a stripe only if needed.
function wall(g,width,floors,letters=[],bands=true,entryWidth=0){
 if(!entryWidth)mortar(g,width,floors*storey)
 if(bands)for(let j=1;j<=floors;j++){
  const y=j*storey-.14
  const cross=entryWidth&&j===1?{x:0,size:entryWidth/1.06}:letters.find(t=>Math.abs(y-t.y)<t.size*.5+.11)
  const strips=cross?[[-width/2,cross.x-cross.size*.53],[cross.x+cross.size*.53,width/2]]:[[-width/2,width/2]]
  for(const [a,b] of strips)if(b-a>.01){
   box(g,ivory,(a+b)/2,y,.027,b-a,.195,.054)
   box(g,'#b2a699',(a+b)/2,y-.031,.056,b-a,.014,.008)
  }
 }
 for(const {char,x,y,size} of letters){
  const map=texture(256,256,(c,w,h)=>{
   c.textAlign='center';c.textBaseline='middle';c.font='bold 227px KaiTi, STKaiti, serif'
   c.fillStyle='#6d3722';c.fillText(char,w/2+4,h/2+10,235)
   const tint=c.createLinearGradient(0,16,32,244)
   tint.addColorStop(0,'#fff4af');tint.addColorStop(.52,'#f8d165');tint.addColorStop(1,'#d99534')
   c.fillStyle=tint;c.fillText(char,w/2,h/2+3,235)
  })
  plane(g,map,x,y,.088,size,size)
 }
}

// Hinged casement. The hinge line stays on the reveal, including when open.
function slit(g,x,y,w,h,swing=0){
 box(g,frame,x,y,.054,w,h,.108)
 box(g,swing?'#294353':'#467a99',x,y,.12,w-.069,h-.09,.024,0,'windows')
 if(!swing)return
 const side=Math.sign(swing),hinge=anchor(x-side*w*.5,y,.153,swing,g)
 box(hinge,frame,side*w*.5,0,0,w,h,.047)
 box(hinge,'#5086a5',side*w*.5,0,.034,w-.066,h-.089,.022,0,'windows')
}

// bays counts paired windows. left and right are blank end margins in m.
// skip contains zero-based bay numbers. omit(bay,floor,x) can mask one
// opening only. Both leave the brick skin and horizontal courses intact.
export function dormWindows(g,width,floors,options={}){
 const {bays=Math.max(1,Math.round(width/6.9)),left=.35,right=.35,
  skip=[],omit,style='room',name='',nameTop=floors-1,nameStep=storey,
  bands=true,ac=true}=options
 const span=width-left-right,pitch=span/Math.max(1,bays),start=left-width/2
 const nameX=options.nameX??(bays>1?start+pitch*Math.floor(bays/2):0)
 const size=Math.min(1.39,pitch*.19,2*(width/2-Math.abs(nameX)))
 const letters=Array.from(name,(char,i)=>({char,x:nameX,y:nameTop*storey+.825-i*nameStep,size}))
  .filter(t=>t.size>.1&&t.y>t.size/2&&t.y+t.size/2<floors*storey)
 wall(g,width,floors,letters,bands)
 if(style==='blank'||bays<=0||pitch<.42)return
 const screens=[],fans=[]
 function clear(x,y,w,h){
  return !letters.some(t=>Math.abs(x-t.x)<(w+t.size)*.5+.03&&Math.abs(y-t.y)<(h+t.size)*.5+.03)
 }
 for(let i=0;i<bays;i++){
  if(skip.includes(i))continue
  const x=start+pitch*(i+.5)
  for(let k=0;k<floors;k++){
   if(omit?.(i,k,x))continue
   const y=k*storey,shade=glass[(i*3+k*7)%glass.length]
   const mode=pitch<1.7?'slit':style
   if(mode==='slit'){
    const w=Math.min(.46,pitch*.66)
    if(clear(x,y+2.45,w,1.35))slit(g,x,y+2.45,w,1.35)
    continue
   }
   if(mode==='plain'){
    const w=Math.min(3.45,pitch*.68)
    if(clear(x,y+2.3,w,1.68)){
     box(g,frame,x,y+2.3,.05,w,1.68,.1)
     box(g,shade,x,y+2.3,.12,w-.089,1.57,.04,0,'windows')
     box(g,frame,x,y+2.76,.16,w,.044,.04)
     for(const s of [-1,1])box(g,frame,x+s*w*.17,y+2.3,.16,.051,1.61,.04)
    }
    const cx=x-w*.5+.27
    if(ac&&clear(cx,y+.96,.87,.61)){
     box(g,'#d5d6cc',cx,y+.96,.197,.87,.61,.394)
     fans.push([cx-.104,y+.96,.4,.534,.534])
    }
    continue
   }
   const w=Math.min(4.62,pitch*.566)
   if(clear(x,y+2.264,w,1.75)){
    box(g,ivory,x,y+2.264,.04,w,1.75,.08)
    box(g,shade,x,y+2.264,.103,w-.094,1.66,.046,0,'windows')
    box(g,ivory,x,y+2.264,.167,w*.053,1.73,.082)
    for(const s of [-1,1])box(g,alloy,x+s*w*.246,y+2.264,.154,.046,1.72,.056)
    screens.push([x,y+2.264,.192,w-.066,1.71])
   }
   for(const s of [-1,1]){
    const sx=x+pitch*.39*s,sw=Math.min(.465,pitch*.077)
    if(clear(sx,y+2.434,sw,1.37))slit(g,sx,y+2.434,sw,1.37,
     (i*5+k+(s>0?1:0))%3===1?0:s*38)
   }
   const cw=Math.min(2.06,w*.505)
   if(ac&&clear(x,y+.805,cw,1.12)){
    box(g,'#354453',x,y+.805,.316,cw-.079,.904,.632)
    for(const h of [.302,1.308])box(g,'#d0c3af',x,y+h,.36,cw,.102,.72)
    for(let n=0;n<6;n++)box(g,'#5d7081',x,y+.444+n*.144,.663,cw-.099,.062,.062)
    box(g,frame,x,y+.805,.707,.064,.904,.026)
   }
  }
 }
 panels(g,'net',screens);panels(g,'fan',fans)
}

function lettering(g,text,y,z,w,h,color){
 const chars=Array.from(text)
 const map=texture(128*chars.length,128,(c,W,H)=>{
  c.font='bold 111px Microsoft YaHei, sans-serif'
  c.textAlign='center';c.textBaseline='middle'
  for(const [i,ch] of chars.entries()){
   c.fillStyle='#472334';c.fillText(ch,i*128+67,71,120)
   c.fillStyle=color;c.fillText(ch,i*128+64,67,120)
  }
 })
 plane(g,map,0,y,z,w,h)
}

// Sparse end wall photographed from the dormitory entrance. All three
// risers and the threshold are outside the wall, from z=0 to z=2.55.
export function aviationEntry(g,width,floors){
 const w=Math.min(width*.52,3.82)
 wall(g,width,floors,[],true,w)
 for(let j=1;j<floors;j++){
  const y=j*storey+2.46
  for(const s of [-1,1])slit(g,s*width*.383,y,.451,1.33,j%3===1?s*33:0)
  for(const s of [-1,1])slit(g,s*.35,y,.648,1.35,j%3===0?0:s*39)
 }
 box(g,'#a4afb2',-width*.451,1.7*floors,.117,.076,storey*floors,.078)
 if(floors>=3){
  lettering(g,'绝对忠诚　绝对纯洁　绝对可靠',7.48,.086,width*.869,Math.min(.94,width*.059),'#bc3949')
 }
 const landing=Math.min(4.7,width*.57)
 for(let j=0;j<3;j++){
  const depth=j===2?1.77:.39,z=j===2?.885:2.355-j*.39,y=(j+1)*.162
  box(g,'#b7aca0',0,y*.5,z,landing,y,depth)
  box(g,'#efe7da',0,y+.007,z+depth*.5-.032,landing,.014,.056)
 }
 for(const s of [-1,1])box(g,frame,s*1.12,1.768,.06,.12,2.564,.12)
 box(g,'#315365',0,2.88,.14,1.814,.217,.04,0,'windows')
 box(g,'#c9d1d0',0,3.57,.735,w,.88,1.47)
 box(g,'#e5e9e4',0,4.047,.74,w+.08,.074,1.48)
 lettering(g,'宿舍',3.58,1.481,1.96,.796,'#193754')
 for(const s of [-1,1])box(g,alloy,s*.71,4.5,1.125,.058,.832,.058)
 // Simplified blue wing-and-star mark above the projecting sign.
 const crest=texture(768,208,c=>{
  c.fillStyle='#0e69a8';c.beginPath();c.arc(101,105,85,0,2*Math.PI);c.fill()
  c.fillStyle='#5db5e8'
  for(let j=0;j<3;j++)for(const s of [-1,1]){
   c.beginPath();c.moveTo(101,119+j*14);c.lineTo(101+s*(89-9*j),57+29*j)
   c.lineTo(101+s*(76-9*j),94+24*j);c.closePath();c.fill()
  }
  c.beginPath()
  for(let k=0;k<10;k++){
   const a=Math.PI*k/5,r=k%2?16:38
   c.lineTo(101+r*Math.sin(a),91-r*Math.cos(a))
  }
  c.closePath();c.strokeStyle='#d0eaff';c.lineWidth=5;c.stroke()
  c.font='italic 900 152px Arial';c.fillStyle='#152f51'
  c.fillText('TASAF',215,152,538)
 })
 plane(g,crest,0,4.647,1.164,w*.966,.907)
}
