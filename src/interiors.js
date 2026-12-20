import {metalwork} from './metalwork.js'
import {musicStudio} from './music-studio.js'
import {makerStudio} from './maker-studio.js'
import {calligraphy,museum} from './heritage.js'
import {hillsideView} from './hillside-view.js'
import * as T from 'three'
import {classroom} from './classroom.js'
import {dormitory} from './dormitory.js'

// The footage shows room types, not a surveyed plan of each storey.
const types={yuanzhi:'教室',ming:'教室',xiang:'教室',
 dorm1:'寝室',dorm2:'寝室',dorm3:'寝室',dorm4:'寝室',dorm5:'寝室',dorm6:'寝室',yiqing:'寝室',yiyuan:'寝室',yixin:'寝室'}
export const roomIds=Object.keys(types)
export const roomKind=id=>types[id]
// Geometry is shared between all visible rooms of this type in the campus.
const models=new Map()
export const artRooms={history:'校史馆',rehearsal:'排练室',studio:'画室',ink:'书法室',music:'音乐教室',tech:'科技馆',metal:'金工教室'}
export function furniture(id,variant=0){
 const kind=types[id]||artRooms[id],upper=id==='xiang',name=upper?'高三教室':kind+variant
 if(models.has(name))return models.get(name)
 const scene=new T.Group(),bounds=[]
 const groups=[[],[]],tile=new T.BoxGeometry(),model=new T.Object3D()
 function box(color,x,y,z,w,h,d,yaw=0,solid=true){
  groups[+!solid].push([color,x,y,z,w,h,d,yaw])
 }
 const trim=(color,x,y,z,w,h,d,yaw)=>box(color,x,y,z,w,h,d,yaw,false)
 function surface(x,y,z,w,h,ry,paint,rx=0,cols=768,rows=384,opacity=1){
  const a=document.createElement('canvas');a.width=cols;a.height=rows
  const ctx=a.getContext('2d');paint(ctx,cols,rows)
  const map=new T.CanvasTexture(a)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mat=new T.MeshBasicMaterial({map,transparent:opacity<1,opacity,alphaTest:.025})
  const m=new T.Mesh(new T.PlaneGeometry(w,h),mat)
  m.rotation.set(rx,ry,0,'YXZ');m.position.set(x,y,z);m.userData.noWalk=true;scene.add(m)
  return map
 }
 function barrier(x,y,z,w,h,d){
  bounds.push([x,y,z,w,h,d])
 }
 function floor(w,d,cx=0){
  if(kind==='寝室')d=10.76
  const tex=surface(cx,.008,kind==='寝室'?-1.17:0,w,d,0,(c,a)=>{
   c.fillStyle='#bbb9b0';c.fillRect(0,0,a,a)
   for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    c.fillStyle=['#dedbd1','#dad9d1','#dfdbd2','#dcdad2'][(i*9+j*13+i*j)%4];c.fillRect(i*128+1,j*128+1,127,127)
   }
  },-Math.PI/2,640,640)
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(w/3,d/3)
 }
 // Bake soft contact shadows into one floor overlay.
 const shadows=[]
 function shadow(x,z,w,d,alpha=.16){shadows.push([x,z,w,d,alpha])}
 function lamp(x,z,y,w){
  for(const s of [-1,1])trim('#969995',x+w*.35*s,y+.2,z,.012,.4,.012)
  trim('#c6cbc9',x,y,z,w,.065,.22)
  for(const dz of [-.051,.051])trim('#ffffff',x,y-.041,z+dz,w-.065,.03,.053)
 }
 const tools={box,trim,surface,floor,shadow,lamp,barrier,upper,scene}
 const room=kind==='教室'?classroom(tools):kind==='寝室'?dormitory(tools):
  id==='metal'?metalwork(tools):id==='ink'?calligraphy(tools):id==='history'?museum(tools):
  (id==='music'||id==='rehearsal')?musicStudio(tools,id==='rehearsal'):makerStudio(tools,kind,variant)
 if(artRooms[id])floor(room.w,room.d)
 if(kind==='寝室'){
  lamp(1.06,-4.77,2.83,.73)
  hillsideView(scene)
  // Fine diamond guard mesh follows the convex balcony wall from slab to slab.
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128
  const c=canvas.getContext('2d')
  c.lineWidth=3;c.strokeStyle='#394951';c.beginPath()
  c.moveTo(0,0);c.lineTo(128,128);c.moveTo(128,0);c.lineTo(0,128);c.stroke()
  const map=new T.CanvasTexture(canvas)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(22,15);map.anisotropy=4
  const mesh=new T.Mesh(new T.CylinderGeometry(1.059,1.059,2.38,32,1,true,Math.PI/2,Math.PI),
   new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,opacity:.83,depthWrite:false}))
  mesh.position.set(-1.09,1.94,-6.55);scene.add(mesh)
 }
 const {w,d,cx=0}=room
 surface(cx,.014,0,w,d,0,(ctx,a,b)=>{
  ctx.fillStyle='#312316'
  for(const [x,z,width,depth,f] of shadows){
   ctx.globalAlpha=f/8
   for(let i=0;i<8;i++){
    const u=width+i*.058,v=depth+i*.055
    ctx.fillRect((.5+(x-cx-u/2)/w)*a,(.5+(z-v/2)/d)*b,u*a/w,v*b/d)
   }
  }
 },-Math.PI/2,768,896,.98)
 for(const [i,group] of groups.entries()){
  const mesh=new T.InstancedMesh(tile,new T.MeshLambertMaterial({emissive:0x232321}),group.length)
  group.forEach(([c,x,y,z,b,h,l,r],idx)=>{
   model.position.set(x,y,z);model.scale.set(b,h,l);model.rotation.y=r;model.updateMatrix()
   mesh.setMatrixAt(idx,model.matrix);mesh.setColorAt(idx,new T.Color(c))
  })
  mesh.userData.noWalk=!!i;scene.add(mesh)
 }
 // Collapse desks with their chairs and each bunk with its ladders.
 for(const [,x,y,z,b,h,l] of groups[0]){
  if(kind==='教室'&&Math.abs(z)<3.86&&Math.abs(x)<3.5){
   if(y===.646)bounds.push([x,.56,z+.2,.66,1.12,.87])
   continue
  }
  if(kind==='寝室'&&Math.abs(x)>.75&&z> -1.79&&z<2.6)continue
  bounds.push([x,y,z,b,h,l])
 }
 if(kind==='寝室')for(const x of [-1.52,1.52])bounds.push([x,1.13,.38,1.17,2.26,4.12])
 const def={...room,bounds,scene,instances:[],visible:0}
 models.set(name,def)
 return def
}
export function drawRooms(scene,rooms){
 for(const model of models.values())model.visible=0
 for(const {model,matrix} of rooms){
  const i=model.visible++
  if(!model.instances[i]){
   // Reuse GPU buffers across clones, including the instanced book covers.
   const group=new T.Group()
   for(const src of model.scene.children){
    const mesh=src.isInstancedMesh?new T.InstancedMesh(src.geometry,src.material,0):src.clone()
    if(src.isInstancedMesh){
     mesh.position.copy(src.position);mesh.quaternion.copy(src.quaternion);mesh.scale.copy(src.scale)
     mesh.count=src.count;mesh.instanceMatrix=src.instanceMatrix;mesh.instanceColor=src.instanceColor
    }
    group.add(mesh)
   }
   group.matrixAutoUpdate=false
   model.instances.push(group);scene.add(group)
  }
  const obj=model.instances[i]
  obj.visible=true
  if(!obj.matrix.equals(matrix)){obj.matrix.copy(matrix);obj.matrixWorldNeedsUpdate=true}
 }
 for(const model of models.values())for(let i=model.visible;i<model.instances.length;i++)model.instances[i].visible=false

}

