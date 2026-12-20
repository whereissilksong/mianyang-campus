import * as T from 'three'
import {root,anchor,box,round,plane,texture} from './shapes.js'
import {showerReader} from './bath.js'
import {unit,rad} from './places.js'
import {roomKind,furniture,drawRooms,artRooms} from './interiors.js'

// All coordinates, including the position of each piece of furniture, use the
// same building transform. Only the drawing of repeated fittings is streamed.
export const wings=[]
// A room block over a two-storey void has no stairs of its own. The
// catalogue and map include it, while entrance presets refer to real doors.
export const bridges=[]
const cream='#f3efe2',red='#b74d39',blue='#197ba4',tile='#ddd8ca',frame='#9daaa9'
const cube=new T.BoxGeometry(),mask=new T.MeshBasicMaterial({visible:false})
const tags=new Map(),plates=[]
export function plaque(g,text,x,y,z,w=.56){
 if(!tags.has(text))tags.set(text,texture(144,72,(c,W,H)=>{
  c.fillStyle='#19527c';c.fillRect(0,0,W,H)
  c.fillStyle='#fff';c.font='bold 44px Microsoft YaHei';c.textAlign='center';c.fillText(text,72,52,130)
 }))
 const m=plane(g,tags.get(text),x,y,z,w,w/2)
 m.material.emissive.set('#191c22');m.visible=false;plates.push(m)
}
// Floor finishes and signs are shown nearby only. The collision surface is
// always the load-bearing slab immediately underneath.
let floorMap
export function gallery(g,y,w,start,front,pitch){
 if(!floorMap){
  floorMap=texture(512,512,c=>{
   c.fillStyle='#aaa69e';c.fillRect(0,0,512,512)
   for(let a=0;a<4;a++)for(let b=0;b<4;b++){
    c.fillStyle=['#d9d5ce','#dedbd2','#dbd7ce','#dedad2'][(a*3+b*b+2*b)%4]
    c.fillRect(128*a+1,128*b+1,126.8,126.8)
   }
  })
  floorMap.wrapS=floorMap.wrapT=T.RepeatWrapping
 }
 const d=front-start,m=plane(g,floorMap,0,y+.008,start+d*.5,w,d,0,true)
 const uv=m.geometry.attributes.uv
 for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*w/2.4,uv.getY(i)*d/2.4)
 m.userData.noWalk=true;m.visible=false;plates.push(m)
 const count=Math.round(w/5.4)
 for(let i=0;i<count;i++){
  const x=w*((i+.5)/count-.5),z=front-d/2
  box(g,frame,x,y+pitch-.34,z,1.37,.087,.26,0,'light')
  box(g,'#fffef2',x,y+pitch-.39,z,1.26,.03,.216,0,'light')
 }
}
// Two matching halves of the safety screen follow the balcony landings.
function balcony(a,width,pitch,proxies){
 const r=width*.241,cx=-width*.25
 // A shallow tiled lip follows the outside of the curved upstand.
 round(a,'#e9e4da',cx,-.082,0,2*r+.12,.168)
 const n=10
 for(let j=0;j<n;j++){
  const t=Math.PI*((j+.5)/n-.5)
  const s=anchor(cx+r*Math.sin(t),0,-r*Math.cos(t),t/rad,a),len=2*r*Math.tan(Math.PI/(2*n))
  proxies.push(anchor(0,(pitch+.81)/2,0,0,s).scale(new T.Vector3(len+.025,pitch-.81,.077)))
  box(s,'#f7f6eb',0,.423,0,len+.014,.846,.128)
  for(const y of [.894,1.116])box(s,blue,0,y,0,len+.007,.052,.055)
  box(s,blue,-len*.5,.982,0,.034,.26,.034)
  if(j%3===0)box(s,frame,-len*.5,pitch/2,0,.032,pitch,.033)
 }
}
export function stairs({g,x,pitch,n,wall,start,turn,half,steps,y0}){
 const dz=(start-turn)/steps,rise=pitch/(2*steps)
 for(const s of [-1,1]){
  box(g,cream,x+s*half,n*pitch/2,(start+wall)/2,.16,n*pitch,start-wall)
  for(let j=0;j<n;j++){
   const y=y0+j*pitch
   box(g,'#b5c5c3',x+s*(half-.09),y+.48,(start+turn)/2,.03,.96,start-turn)
   box(g,'#51636c',x+s*(half-.085),y+1.1,start,.113,2.2,.12)
  }
 }
 box(g,cream,x,n*pitch/2,wall,half*2,n*pitch,.18)
 for(let j=0;j<n;j++){
  const y=y0+j*pitch
  plaque(g,(j+1)+'F',x,y+2.68,start+.13,.68)
  box(g,cream,x,y+pitch-.46,start,half*2,.62,.21)
  if(j===n-1){
   box(g,cream,x-half*.5,y+.52,start,half,1.04,.15)
   continue
  }
  box(g,tile,x,y+pitch/2-.105,(turn+wall)/2,half*2,.21,turn-wall)
  box(g,'#8cbbce',x,y+pitch/2+1.6,wall+.1,half*1.5,1.76,.08,0,'windows')
  for(const s of [-1,0,1])box(g,cream,x+s*half*.39,y+pitch/2+1.6,wall+.17,.057,1.8,.08)
  for(const s of [-1,1]){
   const cx=x+s*half*.5
   for(let k=0;k<steps;k++){
    const z=start-dz*(k+.5),h=y+rise*(s<0?k+1:steps*2-k)
    const thick=j===0&&s<0?h+.19:.24
    box(g,'#cac4b6',cx,h-thick/2,z,half-.08,thick,dz+.001)
    box(g,'#87857d',cx,h-.013,z-s*(dz/2-.045),half-.14,.03,.043,0,'light')
    if(k%2===0||k===steps-1)box(g,frame,x+s*.079,h+.44,z,.047,.883,.042)
   }
   const len=Math.hypot(steps*dz,pitch/2)
   box(g,'#71868e',x+s*.079,y+pitch*(s<0?.25:.75)+.94,(start+turn)/2,.086,.085,len,0,'body',0,-s*Math.atan2(rise,dz)/rad)
  }
 }
 // Close the unused void under the first return and the half landing.
 box(g,cream,x+half/2,y0+pitch*.49,start-.07,half-.03,pitch*.98,.14)
 // Fire cabinet on the closed face below the return stair.
 const fx=x+half*.47
 box(g,'#9d3028',fx,y0+1.27,start+.059,.863,1.166,.116)
 box(g,'#d46148',fx,y0+1.27,start+.127,.785,1.09,.032)
 box(g,'#fff4df',fx,y0+1.36,start+.151,.575,.027,.011)
 box(g,'#fce3d4',fx,y0+1.29,start+.151,.35,.018,.011)
 box(g,frame,fx+.314,y0+1.16,start+.156,.045,.191,.034)
 box(g,'#918c7d',fx+.061,y0+.059,start+.034,half-.023,.119,.075)
}
export function schoolWing(g,{id,w,d,n,pitch,ends=[.3,.3],x=0,half=2.22,towerEnd=0,y0=.16,closed=false,avi=false,door=x,colour=red,side=0}){
 const dorm=roomKind(id)==='寝室'
 const front=d*.5,back=-front,depth=Math.min(d-2.65,dorm?12.5:11.7)
 const start=back+depth,steps=Math.ceil(pitch/.36),turn=start-steps*.35,wall=turn-1.92
 const left=-w/2+ends[0],right=w/2-ends[1],top=n*pitch
 const wing={id,g,closed,angle:Math.atan2(g.elements[2],g.elements[0]),inv:g.clone().invert(),w,d,n,pitch,x,y0,half,start,front,turn,steps,wall,rooms:[],door,avi,side,colour,towerEnd}
 wings.push(wing)
 // Independent entrance stairs at the three changes of grade along Mingzhi.
 if(id==='ming'){
  const count=w>45?10:w>33?20:w>31?10:0
  if(count){
   const run=.355,rise=w>45?.165:w>33?.17:.161
   wing.approach=run*count+1.3;wing.drop=rise*(count+1)
   for(let i=0;i<count;i++){
    const y=y0-(i+1)*rise,z=front+(i+.5)*run
    box(g,'#c3b4a4',door,y-2.12,z,4.8,4.24,run)
    box(g,'#efe2cc',door,y-.015,z+run/2-.044,4.76,.034,.081)
    if(i%2===0)for(const side of [-1,1])box(g,frame,door+side*2.33,y+.5,z,.058,1.02,.058)
   }
   for(const side of [-1,1])box(g,frame,door+side*2.33,y0+.98-count*rise/2,front+count*run/2,.085,.081,count*Math.hypot(run,rise),0,'body',0,Math.atan2(rise,run)/rad)
  }
 }
 if(id==='dorm6')wing.approach=8.12
 stairs(wing)
 box(g,'#c8bdb2',0,y0-1.26,0,w,2.52,d)
 box(g,tile,0,top-.075,0,w,.15,d)
 for(const [l,r] of [[-w/2,left],[right,w/2]]){
  if(towerEnd===(l===-w/2?-1:1))continue
  if(side&&(side===1?l===-w/2:r===w/2)){
   // At the angled joint only the rear pier is solid. Continue the
   // passage behind it. Leave the hall end of the gallery open.
   const thick=r-l-3.55
   box(g,colour,side*(-w/2+3.55+thick/2),top/2,(back+start)/2,thick,top,depth)
   box(g,cream,side*(-w/2+2.29),top/2,start-.1,2.64,top,.2)
   // The second storey ends at the double-height opening.
   box(g,cream,side*(-w/2+1.5),y0+pitch*1.5,(front+start)/2,.18,pitch,front-start)
   continue
  }
  if(avi&&l===right){
   box(g,colour,(l+r)/2,(top+pitch)/2,0,r-l,top-pitch,d)
   box(g,cream,l,1.68,(back+start)/2,.17,3.36,depth)
   for(const s of [-1,1])box(g,colour,r-.1,1.68,s*(front/2+.56),.2,3.36,front-1.12)
   continue
  }
  box(g,colour,(l+r)/2,top/2,0,r-l,top,d)
 }
 box(g,colour,x,top/2,(back+wall)/2,half*2,top,wall-back)
 const spans=towerEnd?[[left,right]]:[[left,x-half],[x+half,right]]
 const proxies=[]
 for(let j=0;j<n;j++){
  const y=y0+j*pitch
  if(side&&j===0)gallery(anchor(side*1.55,0,0,0,g),y,w-3.1,start,front,pitch)
  else gallery(g,y,w,start,front,pitch)
  const slab=(a,b,f,t)=>box(g,tile,(a+b)/2,y-.101,(f+t)/2,b-a,.202,t-f)
  if(j){
   slab(-w/2,w/2,start,front)
   slab(-w/2+(side===1?3.55:0),x-half,back,start)
   slab(x+half,w/2-(side===-1?3.55:0),back,start)
  }
  // Keep the end of the gallery unobstructed on the aviation entry storey.
  for(const s of [-1,1])if(s!==towerEnd&&s!==-side&&(!avi||s<0||j))
   box(g,cream,s===1?right:left,y+pitch*.5,(start+front)/2,.14,pitch,front-start)
  box(g,cream,0,y-.084,front,w,.155,.19)
  if(closed){
   const side=(a,b)=>{
    box(g,colour,(a+b)/2,y+pitch/2,front-.102,b-a,pitch,.204)
    box(g,cream,(a+b)/2,y+pitch/2,front-.214,b-a,pitch,.029)
    box(g,'#978879',(a+b)/2,y+.085,front-.244,b-a,.17,.042)
   }
   if(!j&&!avi){
    side(-w/2,door-1.34);side(door+1.34,w/2)
    box(g,colour,door,y+(pitch+2.6)/2,front-.102,2.68,pitch-2.6,.204)
   }else side(-w/2,w/2)
   if(id==='xiang'||id.startsWith('yi')){
    const count=Math.round(w/4.7)
    for(let q=0;q<count;q++){
     const u=w*((q+.5)/count-.5)
     if(!j&&Math.abs(u-door)<3.33)continue
     box(g,frame,u,y+1.82,front-.253,3.21,1.91,.064)
     box(g,'#add1df',u,y+1.82,front-.295,3.12,1.83,.029,0,'windows')
     for(const t of [-.81,0,.81])box(g,cream,u+t,y+1.82,front-.325,.056,1.83,.067)
     box(g,cream,u,y+2.32,front-.325,3.11,.058,.065)
     box(g,tile,u,y+.88,front-.301,3.34,.093,.287)
     box(g,cream,u,y+1.82,front+.025,3.25,1.95,.113)
     box(g,'#335d75',u,y+1.82,front+.107,3.14,1.81,.073,0,'windows')
     for(const t of [-.81,0,.81])box(g,cream,u+t,y+1.82,front+.16,.061,1.85,.066)
    }
   }
  }else if(j){
   const solid=id==='yuanzhi'
   const end=towerEnd===1?ends[1]:towerEnd===-1?ends[0]:0
   const cx=-towerEnd*end/2
   box(g,colour,cx,y+(solid?.47:.307),front-.1,w-end,solid?.94:.614,.22)
   box(g,cream,cx,y+(solid?.945:.628),front-.1,w-end,.055,.26)
   for(const h of solid?[1.06]:[.78,1.086])box(g,solid?cream:blue,cx,y+h,front-.1,w-end,.065,.086)
   if(!solid)for(let k=1;k<w;k++)box(g,blue,k-w/2,y+.868,front-.1,.055,.417,.055)
  }
  roomRow(wing,j,spans,proxies,side===1?(j<2?4:6):0)
 }
 registerColliders(proxies)
 return wing
}
// Middle section of Yuanxiang. Run the same classroom generation and
// collision code as the two stair wings, with one uninterrupted gallery.
export function teachingBridge(g,pitch){
 const w=18.06,front=7.555,start=3.64,y0=.16,rooms=[],proxies=[]
 const block={id:'xiang',g,w,front,start,rooms,pitch,y0,n:5,bridge:true,
  inv:g.clone().invert(),angle:Math.atan2(g.elements[2],g.elements[0])}
 bridges.push(block)
 for(let j=2;j<block.n;j++){
  const y=y0+j*pitch
  box(g,tile,0,y-.104,-.47,18.1,.208,14.17)
  gallery(g,y,w,start,6.23,pitch)
  roomRow(block,j,[[-w/2,w/2]],proxies,4)
 }
 registerColliders(proxies)
}
function roomRow(wing,j,spans,proxies,index){
 const {id,g,pitch,start,front,y0,avi,closed=true,colour=red}=wing
 const dorm=roomKind(id)==='寝室',model=furniture(id),back=-front,depth=start-back
 const y=y0+j*pitch
  for(const [l,r] of spans){
   const count=Math.max(0,Math.round((r-l)/(dorm?4.65:10.5))),size=(r-l)/count
   if(!count||size<(dorm?3.88:8.38)){
    if(r>l)box(g,colour,(l+r)/2,y+pitch/2,(back+start)/2,r-l,pitch,depth)
    continue
   }
   for(let i=0;i<=count;i++){
    const u=l+i*size
    box(g,cream,u,y+pitch/2,(start+back)/2,.14,pitch,depth)
    if(!closed){
     box(g,colour,u,y+pitch/2,front-.165,.339,pitch,.368)
     box(g,cream,u,y+pitch-.31,(front+start)/2,.22,.35,front-start)
    }
    if(i===count)continue
    const cx=u+size/2,doorX=dorm?[cx]:[cx-size*.399,cx+size*.399],opening=dorm?1.12:1.25
    const panel=(a,b,h=pitch,base=0,col=cream)=>{
     box(g,col,(a+b)/2,y+base+h/2,start,b-a,h,.15)
     if(base===0)box(g,'#a09a90',(a+b)/2,y+.065,start+.077,b-a,.129,.031)
    }
    let edge=u
    for(const hole of doorX){
     const end=hole-opening/2
     if(!dorm&&hole>cx){
      proxies.push(anchor((edge+end)/2,y+1.815,start,0,g).scale(new T.Vector3(end-edge,1.45,.078)))
      panel(edge,end,1.09);panel(edge,end,pitch-2.54,2.54)
      for(let t=0;t<7;t++)box(g,frame,edge+(end-edge)*t/6,y+1.815,start,.069,1.45,.11)
      box(g,frame,(edge+end)/2,y+2.24,start,end-edge,.049,.11)
     }else panel(edge,end)
     edge=hole+opening/2
     panel(end,edge,pitch-2.33,2.33)
     for(const s of [-1,1])box(g,'#8c7866',hole+s*(opening/2-.01),y+1.165,start,.063,2.33,.21)
     box(g,'#8c7866',hole,y+2.33,start,opening+.05,.08,.21)
    }
    panel(edge,u+size)
    if(dorm){
     // Park the open leaf against the inside wall, keeping the entrance clear.
     box(g,'#bd8f65',cx+1.131,y+1.115,start-.119,1.069,2.23,.07)
     box(g,'#80684e',cx+1.45,y+.97,start-.188,.165,.041,.078)
     box(g,'#b29373',cx-1.25,y+1.635,start+.116,.647,.96,.076)
     box(g,'#fff9e8',cx-1.25,y+1.635,start+.159,.568,.879,.037)
     for(let k=0;k<6;k++)box(g,k?'#99abab':'#c65b45',cx-1.25,y+1.94-k*.117,start+.184,k?.427:.32,k?.018:.063,.013,0,'light')
    }else{
     for(const s of [-1,1]){
      const dx=cx+s*(size*.399-1.26)
      box(g,'#a7b2b2',dx,y+1.131,start-.128,1.181,2.26,.08)
      box(g,'#78929b',dx,y+1.672,start-.184,.65,.674,.036,0,'windows')
      box(g,'#63757b',dx-.375*s,y+.967,start-.212,.19,.045,.094)
     }
    }
    const number=100*(j+1)+ ++index
    plaque(g,id==='xiang'?'高三 '+number:String(number),doorX[0],y+2.56,start+.085,id==='xiang'?.8:.56)
    // Recess the balcony where the dorm meets its perpendicular annex.
    const recess=(id==='dorm1'&&cx>-4&&cx<10)||(avi&&cx< -10)?1.65:0
    const facade=back+recess
    if(dorm){
     box(g,colour,cx+size*.25,y+pitch/2,facade+.08,size*.5,pitch,.16)
     box(g,'#63889a',cx+size*.25,y+2.52,facade-.026,size*.322,.46,.075,0,'windows')
     balcony(anchor(cx,y,facade,0,g),size,pitch,proxies)
    }else{
     proxies.push(anchor(cx,y+1.94,back+.079,0,g).scale(new T.Vector3(size,1.96,.064)))
     for(const [h,base] of [[1,0],[pitch-2.87,2.87]])box(g,colour,cx,y+base+h/2,back+.085,size,h,.17)
     for(let k=0;k<=3;k++)box(g,colour,u+k*size/3,y+1.935,back+.085,.292,1.87,.17)
     for(let k=0;k<3;k++){
      const v=u+(k+.5)*size/3
      for(const t of [-1,0,1])box(g,frame,v+t*(size/3-.27)/4,y+1.935,back+.08,.055,1.87,.088)
      box(g,frame,v,y+2.46,back+.08,size/3,.06,.102)
     }
    }
    const scale=new T.Vector3(dorm?(size-.15)/4.36:(depth-.19)/8.6,pitch/(dorm?3.13:3.65),dorm?(depth-.095-recess)/10.76:(size-.15)/10.5)
    const mid=dorm?start-.09-4.21*scale.z:(start+back)/2+.01
    const matrix=anchor(cx,y,mid,dorm?0:90,g).scale(scale)
    wing.rooms.push({id,model,facade,matrix,inv:matrix.clone().invert(),j,cx,y,size,doorX,number})
    for(const [a,b,c,W,H,D] of model.bounds)
     proxies.push(anchor(a,b,c,0,matrix).scale(new T.Vector3(W,H,D)))
   }
  }
}
export function registerColliders(proxies){
 const colliders=new T.InstancedMesh(cube,mask,proxies.length)
 proxies.forEach((m,i)=>colliders.setMatrixAt(i,m))
 colliders.visible=false;root.add(colliders)
}
const point=new T.Vector3()
export function locate(p){
 for(const wing of [...wings,...bridges]){
  const {inv,w,front,n,pitch,y0}=wing
  point.copy(p).applyMatrix4(inv)
  if(Math.abs(point.x)>w/2||point.z>front+.22||point.z< -front-1.65||point.y<y0-.34||point.y>=n*pitch)continue
  if(wing.id==='art'&&(point.x>28.35||Math.abs(point.x)<8.35&&point.z>10.21))continue
  if(point.z< -front){
   if(roomKind(wing.id)!=='寝室'||!wing.rooms.some(r=>r.j===0&&r.facade===-front&&
    Math.hypot(point.x-r.cx+r.size*.25,point.z+front)<r.size*.259))continue
  }
  return {wing,x:point.x,z:point.z,j:Math.max(0,Math.min(n-1,Math.floor((point.y-y0+.28)/pitch)))}
 }
}
const mainWing=id=>wings.filter(w=>w.id===id).sort((a,b)=>b.rooms.length-a.rooms.length)[0]
export function entrancePreset(id){
 if(id==='xiang'){
  const {g,angle}=bridges.find(b=>b.id===id)
  const p=new T.Vector3(0,0,13.85).applyMatrix4(g)
  return {id:'entry-xiang',u:p.x/unit+432,v:p.z/unit+1025,y:p.y,yaw:-angle/rad,pitch:3}
 }
 const {g,front,w,y0,door,approach,drop,avi,angle}=mainWing(id)
 const p=id==='art'?new T.Vector3(0,0,17.73):avi?new T.Vector3(w/2+3.2,0,0):new T.Vector3(door, y0-(drop||0)+(id==='dorm6'?3.4:0),front+(approach||3.05))
 p.applyMatrix4(g)
 return {id:'entry-'+id,u:p.x/unit+432,v:p.z/unit+1025,y:p.y,yaw:(avi?90:0)-angle/rad,pitch:id==='dorm6'?-24:drop?11:2}
}
export function roomPreset(id,side){
 if(artRooms[id]){
  const room=mainWing('art').rooms.find(r=>r.kind===id)
  const {matrix,model}=room,p=new T.Vector3(model.x,0,model.z).applyMatrix4(matrix)
  return {id:'room-'+id,u:p.x/unit+432,v:p.z/unit+1025,y:p.y,yaw:-Math.atan2(matrix.elements[2],matrix.elements[0])/rad,pitch:model.pitch}
 }
 const wing=id==='xiang'?wings.find(w=>w.id===id&&w.side===(side==='right'?1:-1)):mainWing(id)
 const {matrix,model}=wing.rooms.filter(r=>r.j===1).sort((a,b)=>Math.abs(a.cx-wing.x)-Math.abs(b.cx-wing.x))[0]
 const p=new T.Vector3(model.x,0,model.z).applyMatrix4(matrix)
 return {id:'room-'+id+(id==='xiang'&&side?'-'+side:''),u:p.x/unit+432,v:p.z/unit+1025,y:p.y,yaw:-Math.atan2(matrix.elements[2],matrix.elements[0])/rad,pitch:model.pitch}
}
export function updateFurniture(scene,camera){
 const rooms=[]
 for(const tag of plates)tag.visible=!!camera&&tag.position.distanceToSquared(camera.position)<(tag.userData.noWalk?2304:625)
 if(camera)for(const wing of [...wings,...bridges]){
  point.copy(camera.position).applyMatrix4(wing.inv)
  if(Math.abs(point.x)>wing.w/2+7||Math.abs(point.z)>wing.front+9)continue
  for(const r of wing.rooms){
   if(point.y<r.y-.37||point.y>r.y+wing.pitch+.25||Math.abs(point.x-r.cx)>r.size*.5+5)continue
   if(wing.id==='art'){
    const local=new T.Vector3().copy(camera.position).applyMatrix4(r.inv)
    if(Math.abs(local.x)>r.model.w/2+1.5||Math.abs(local.z)>r.model.d/2+4)continue
   }
   rooms.push(r)
  }
 }
 drawRooms(scene,rooms)
}

// Project the actual plan of this storey. The small entrance breaks in the
// partitions line up with the openings used by the walk solver.
export function drawWing(ctx,{wing,x,z,j}){
 const {front,w,start,half,turn}=wing,s=9
 ctx.fillStyle='#dde8ee';ctx.fillRect(0,0,288,260)
 ctx.save();ctx.translate(144-x*s,130-z*s);ctx.scale(s,s)
 ctx.fillStyle='#fbf8ea';ctx.fillRect(-w/2,-front,w,2*front)
 for(const room of wing.rooms){
  if(room.j!==j)continue
  if(wing.id==='art'){
   const m=room.matrix.clone().premultiply(wing.inv).elements
   ctx.save();ctx.transform(m[0],m[2],m[8],m[10],m[12],m[14])
   const {w,d}=room.model
   ctx.fillStyle='#fff';ctx.fillRect(-w/2,-d/2,w,d)
   ctx.strokeStyle='#7092a7';ctx.lineWidth=.14;ctx.strokeRect(-w/2,-d/2,w,d)
   ctx.fillStyle='#fbf8ea';ctx.fillRect(-.95,d/2-.29,1.9,.7)
   ctx.fillStyle='#b2c8d3'
   for(const [a,b,c,W,H,D] of room.model.bounds)if(b-H/2<1.25)ctx.fillRect(a-W/2,c-D/2,W,D)
   ctx.restore()
   ctx.fillStyle='#1d5070';ctx.textAlign='center';ctx.font='bold 1.61px Microsoft YaHei'
   ctx.fillText(artRooms[room.kind],room.cx,room.cz+.5)
   continue
  }
  const left=room.cx-room.size/2
  ctx.fillStyle=Math.abs(x-room.cx)<room.size/2&&z<start?'#cae5fc':'#fdfefd'
  ctx.fillRect(left,-front,room.size,start+front)
  ctx.strokeStyle='#8098a5';ctx.lineWidth=.13;ctx.strokeRect(left,-front,room.size,start+front)
  ctx.fillStyle='#fbf8ea'
  for(const u of room.doorX)ctx.fillRect(u-.56,start-.14,1.12,.29)
  ctx.save()
  const m=room.matrix.clone().premultiply(wing.inv).elements
  ctx.transform(m[0],m[2],m[8],m[10],m[12],m[14])
  ctx.fillStyle='#aac3cc'
  for(const [a,b,c,W,H,D] of room.model.bounds){
   if(b-H*.5<1.4&&H>.35)ctx.fillRect(a-W/2,c-D/2,W,D)
  }
  ctx.restore()
 }
 if(wing.bridge){
  if(!j){
   for(const a of [-1,1])for(const [u,v] of [[5.9,6.7],[3.67,.4],[4.2,-6.1]]){
    ctx.fillStyle='#748790';ctx.fillRect(u*a-.46,v-.46,.92,.92)
   }
  }
  ctx.fillStyle='#1e5276';ctx.font='bold 1.35px Microsoft YaHei';ctx.textAlign='center'
  for(const a of [-1,1])ctx.fillText(a<0?'← 左翼':'右翼 →',a*6.64,5.9)
  ctx.restore()
  return [144,130]
 }
 ctx.fillStyle='#f4d18e';ctx.fillRect(wing.x-half,turn-1.92,half*2,start-turn+1.92)
 ctx.fillStyle='#be873d'
 for(let i=0;i<wing.steps;i++)ctx.fillRect(wing.x-half,start-.35*(i+1),half*2,.08)
 ctx.fillRect(wing.x-.06,turn,.12,start-turn)
 ctx.restore()
 return [144,130]
}
export function cardAt(place,p){
 if(!place||roomKind(place.wing.id)!=='寝室')return
 for(const room of place.wing.rooms){
  if(room.j!==place.j||Math.abs(room.cx-place.x)>room.size/2)continue
  point.copy(p).applyMatrix4(room.inv)
  if(point.z< -4.45&&point.x>.34&&Math.hypot(point.x-showerReader[0],point.z-showerReader[2])<1.56)return room
 }
}
