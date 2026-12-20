import * as T from 'three'
import {rad,X,Z,unit,places} from './places.js'
import {gymLocal} from './gym-access.js'
import {gymClear} from './gym-route.js'
import {elevation,bankHeight} from './hill.js'

export let seed=1957
export function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
export const pick=arr=>arr[Math.floor(random()*arr.length)]
export const root=new T.Group()
const types={
 box:new T.BoxGeometry(1,1,1), cylinder:new T.CylinderGeometry(.5,.5,1,24),
 cone:new T.CylinderGeometry(.055,.5,1,9), tip:new T.ConeGeometry(.5,1,6),
 shrub:new T.DodecahedronGeometry(.5),crown:new T.IcosahedronGeometry(.5,1),
 ball:new T.SphereGeometry(.5,14,10),pedestal:new T.CylinderGeometry(.5,.31,1,20)
}
const materials={body:new T.MeshLambertMaterial(),windows:new T.MeshLambertMaterial(),leaves:new T.MeshLambertMaterial({flatShading:true}),back:new T.MeshLambertMaterial(),light:new T.MeshLambertMaterial()}
// 子云亭的近景和俯视需要移走镜头前的枝叶。用每个实例的中心
// 测试裁剪面，保留完整的树冠，避免切开空心网格。漫游不启用裁剪。
materials.grove=materials.leaves.clone()
materials.grove.onBeforeCompile=shader=>{
 shader.vertexShader=shader.vertexShader.replace('#include <clipping_planes_vertex>',`
  #if NUM_CLIPPING_PLANES > 0 && defined(USE_INSTANCING)
   vClipPosition = -(modelViewMatrix * instanceMatrix[3]).xyz;
  #else
   #include <clipping_planes_vertex>
  #endif
 `)
}
export function twilight(on){
 materials.windows.emissive.set(on?'#d99e5c':'#000')
 materials.light.emissive.set(on?'#fff6bc':'#000')
 materials.back.color.set(on?'#556681':'#ffffff');materials.back.emissive.set(on?'#000000':'#52627a')
}
materials.back.emissive.set('#52627a')
const batches=new Map(),temp=new T.Object3D(),matrix=new T.Matrix4()
export function anchor(x,y,z,a=0,base){
 const m=new T.Matrix4().makeRotationY(-a*rad);m.setPosition(x,y,z)
 return base?m.premultiply(base):m
}
export const onMap=(x,z,a=0,h=0)=>anchor(X(x),h+elevation(x,z),Z(z),a)
export function shape(g,t,c,x,y,z,w,h,d,a=0,m='body',tilt=0,pitch=0){
 const key=t+m
 if(!batches.has(key))batches.set(key,{t,m,items:[]})
 temp.position.set(x,y,z);temp.rotation.set(pitch*rad,-a*rad,tilt*rad,'YXZ');temp.scale.set(w,h,d);temp.updateMatrix()
 if(g)matrix.multiplyMatrices(g,temp.matrix);else matrix.copy(temp.matrix)
 if(g&&matrix.determinant()<0)for(let k=0;k<3;k++)matrix.elements[k]*=-1
 batches.get(key).items.push([matrix.clone(),c])
}
export const box=(g,c,...args)=>shape(g,'box',c,...args)
export const round=(g,c,x,y,z,w,h,d=w,m='body')=>shape(g,'cylinder',c,x,y,z,w,h,d,0,m)
export function submit(){
 for(const {t,m,items} of batches.values()){
  const obj=new T.InstancedMesh(types[t],materials[m],items.length)
  const color=new T.Color()
  items.forEach(([mat,c],i)=>{obj.setMatrixAt(i,mat);obj.setColorAt(i,color.set(c))})
  obj.receiveShadow=m!=='back'; obj.castShadow=m!=='back'&&m!=='windows'&&m!=='light'
  obj.userData.layer=m==='grove'?'leaves':m;root.add(obj)
 }
 batches.clear()
}
export function texture(width,height,paint){
 const page=document.createElement('canvas');page.width=width;page.height=height
 paint(page.getContext('2d'),width,height)
 const map=new T.CanvasTexture(page);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return map
}
export function plane(g,map,x,y,z,w,h,angle=0,flat=false){
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map,transparent:true,alphaTest:0.08}))
 mesh.rotation.set(flat?-Math.PI/2:0,-angle*rad,0,'YXZ');mesh.position.set(x,y,z);mesh.applyMatrix4(g)
 mesh.receiveShadow=true;root.add(mesh);return mesh
}
export function sign(g,str,x,y,z,w,h,fg='#ffe7a7',bg='#9e372a',font='Microsoft YaHei'){
 const map=texture(Math.max(128,Math.round(128*w/h)),128,(ctx,W,H)=>{
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)
  ctx.fillStyle=fg;ctx.font='bold 100px '+font;ctx.textAlign='center';ctx.textBaseline='middle'
  Array.from(str).forEach((t,i)=>ctx.fillText(t,W*(.046+.908*(i+.5)/str.length),68,W*.91/str.length))
 })
 return plane(g,map,x,y,z,w,h)
}
const bounds=places.flatMap(p=>p.parts.map(([u,v,w,d,a])=>({u,v,w:w/2,d:d/2,c:Math.cos(a*rad),s:Math.sin(a*rad)})))
function inWall(u,v,buffer){
 if(u>115&&u<305&&v>520&&v<707){
  const [x,z]=gymLocal(u,v)
  if(x>-22-buffer&&x<22+buffer&&z>12&&z<21.55+buffer)return true
  if(z>15&&z<45&&Math.abs((x-9)*.465-(z-21.55)*.885)<4.1+buffer*.46)return true
 }
 const right=((u-449)*.970296-(v-181)*.241922),along=-(u-449)*.241922-(v-181)*.970296
 if(Math.abs(right)<132&&along>81&&along<128)return true
 if(Math.abs(right)<79&&Math.abs(along)<84)return true
 if(u>301&&u<463&&v>1500&&v<1755&&Math.abs(u-423.5+(v-1602)*.24)<10)return true
 const x=((735-u)*.173648+(v-1425)*.98481)*unit
 const z=((735-u)*.98481+(1425-v)*.173648)*unit
 if(u>474&&u<704&&v>1316&&v<1545)return true
 if(x>-49&&x<79&&z>-30&&z<18)return true
 if(u>105&&u<224&&Math.abs(v-738+(u-117)*.49)<12)return true
 if(u>365&&u<465&&Math.abs(v-507+(u-386)*.66)<17)return true
 return bounds.some(b=>Math.abs((u-b.u)*b.c+(v-b.v)*b.s)<b.w+buffer&&Math.abs((v-b.v)*b.c-(u-b.u)*b.s)<b.d+buffer)
}
const leaves=['#60a64a','#76ae43','#96be49','#80be5b','#3e9557','#66a653','#418b4b','#65ab69','#b4c941','#358458','#257b54']
export function tree(u,v,size=1,kind='normal'){
 if(inWall(u,v,8.75*size+1.3)||!gymClear(u,v,3.5*size))return
 const ground=v>436&&v<739&&u>112&&u<638?bankHeight(u,v)-.13:elevation(u,v)
 const g=anchor(X(u),ground,Z(v),random()*360),c=kind==='gold'?pick(['#efb739','#f7ce46','#e5a139']):pick(leaves)
 const s=size*(.82+.36*random())
 box(g,'#e6e2d1',0,s*.51,0,.47*s,1.02*s,.47*s,0,'leaves')
 box(g,'#755438',0,s*2.26,0,.47*s,2.48*s,.47*s,0,'leaves')
 if(kind==='fir'){
   shape(g,'cone',pick(['#2b7357','#3f8959','#528a41']),0,4.35*s,0,3.7*s,7.6*s,3.7*s,0,'leaves')
   shape(g,'cone','#499253',0,6.6*s,0,2.65*s,5.5*s,2.65*s,0,'leaves')
 }else{
   shape(g,'shrub',c,0,4.35*s,0,s*5.1,s*5.9,s*4.8,30,'leaves',random()*55)
   shape(g,'shrub',c,-s*1.36,s*3.87,s*.68,s*3.9,s*4.1,s*3.7,0,'leaves',20)
   shape(g,'shrub',c,s*1.3,s*4.2,s*.6,s*3.6,s*4.45,s*3.6,70,'leaves',35)
 }
}
export function row(u,v,x,z,gap,s=1,k='normal',variation=1){
 const n=Math.max(1,Math.round(Math.hypot(x-u,z-v)/gap))
 for(let i=0;i<=n;i++)tree(u+(x-u)*i/n+random()*variation,v+(z-v)*i/n+random()*variation,s,k)
}
export function hedge(u,v,x,z,width=1.4,h=1){
 const g=onMap((u+x)/2,(v+z)/2,Math.atan2(z-v,x-u)/rad)
 const l=Math.hypot(x-u,z-v)*unit
 box(g,'#f8edd1',0,.3,0,l+.25,.6,width+.25)
 box(g,pick(['#8cad39','#6caa43','#4a8d45']),0,h*.5+.5,0,l,h,width,0,'leaves')
}
