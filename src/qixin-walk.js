import * as T from 'three'
import {BASE,elevation} from './hill.js'
import {fromQixin} from './residence-layout.js'
import {X,Z,unit,rad} from './places.js'
import {anchor,box,root,texture} from './shapes.js'

// The aviation and Qixin 720yun views look towards one another along
// the first flight. The two blue rails then turn along the signed facade.
export const roadMouth=[[323,707.65],[332,706.91]]
export const walkTop=14.75
export const courtyard=BASE+.095,bridge=courtyard+3.4
const offset=fromQixin(0,0),cos=Math.cos(38*rad),sin=Math.sin(38*rad)
function local([u,v]){
 const dx=(u-offset[0])*unit,dz=(v-offset[1])*unit
 return [cos*dx-sin*dz,sin*dx+cos*dz]
}
const [left,right]=roadMouth.map(local)
const end=left.map((x,i)=>(x+right[i])/2)
const middle=bridge+(walkTop-bridge)*.6
// x, z, finished height, number of risers since previous point
const sections=[
 [4.3,42.2,courtyard],[4.3,38.9,courtyard+1.7,10],[4.3,37.5,courtyard+1.7],
 [4.3,34.2,bridge,10],[4.3,16.2,bridge],[37.3,16.2,bridge],
 [38.44,16.2,middle,3],[41.1,16.2,middle],[41.86,16.2,walkTop,2],
 [43,16.2,walkTop],[...end,walkTop]
]
export const passagePath=sections.map(([x,z,y])=>[...fromQixin(x,z),y])
const lengths=sections.map(([x,z],i)=>i?Math.hypot(x-sections[i-1][0],z-sections[i-1][1]):0)
const length=lengths.reduce((a,b)=>a+b)
export function passageWalk(progress){
 let d=progress*length,i=1
 while(i<lengths.length-1&&d>lengths[i])d-=lengths[i++]
 const t=Math.max(0,Math.min(1,d/lengths[i]))
 const [x,z,y]=sections[i-1],[u,v,h,n]=sections[i]
 const dist=progress*length
 const ease=t=>{const s=Math.max(0,Math.min(1,t));return s*s*(3-2*s)}
 const turn=ease((dist-21)/10)
 // Smooth eye height through the risers while keeping the level readout
 // on the exact tread. Look up the first flight, then turn towards the road.
 const eye={y:y+(h-y)*t+1.64,yaw:38-90*turn-23*ease((dist-length+6)/6),pitch:17-24*ease((dist-1)/8)+13*ease((dist-17)/7)-13*ease((dist-25)/8)}
 return {point:fromQixin(x+t*(u-x),z+t*(v-z)),height:y+(h-y)*(n?Math.ceil(t*n)/n:t),eye,yaw:124-66*turn}
}

export function qixinWalk(){
 const g=anchor(X(offset[0]),0,Z(offset[1]),-38)
 const blue='#297eaa',sky='#73c1df',edge='#e3e1d6',concrete='#aea59a'
 // Small rectangular paving tiles with a common UV origin on both legs.
 const map=texture(384,384,(c,w,h)=>{
   c.fillStyle='#897c78';c.fillRect(0,0,w,h)
   const palette=['#bba99e','#c2b4af','#b9aaa5','#b8a69f','#c4b4b0']
   for(let i=0;i<8;i++)for(let j=0;j<16;j++){
     c.fillStyle=palette[(i*i+3*j+i*j)%5]
     c.fillRect(i*48+1,j*24+1,46.5,22.5)
   }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide})
 const pos=[],uv=[]
 function slab(points,y,solid=false){
   const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
   const depth=solid?y-BASE+.16:.34
   const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false})
   geo.rotateX(-Math.PI/2);geo.translate(0,y-depth-.008,0)
   const deck=new T.Mesh(geo,new T.MeshLambertMaterial({color:concrete}))
   deck.applyMatrix4(g);deck.castShadow=deck.receiveShadow=true;root.add(deck)
   for(const i of [0,1,2,2,3,0]){
     const [x,z]=points[i];pos.push(x,y,z);uv.push(x/2.4,z/2.4)
   }
 }
 function tile(x1,x2,z1,z2,y,solid=false){slab([[x1,z1],[x1,z2],[x2,z2],[x2,z1]],y,solid)}
 // x/z endpoints are the physical edges. Keep posts on the deck.
 function rail(x1,z1,x2,z2,y,Y){
   const dx=x2-x1,dz=z2-z1,run=Math.hypot(dx,dz),rise=Y-y
   const frame=anchor(x1,y,z1,Math.atan2(dz,dx)/rad,g)
   const bar=(color,lift,h,w)=>box(frame,color,run/2,rise/2+lift,0,Math.hypot(run,rise)+.034,h,w,0,'body',Math.atan2(rise,run)/rad)
   bar(concrete,-.105,.54,.20);bar(edge,.16,.09,.23)
   bar(blue,1.293,.089,.098);bar(sky,1.331,.024,.066)
   bar(blue,.243,.054,.066)
   const count=Math.ceil(run/1.5)
   for(let i=0;i<=count;i++){
     const t=i/count
     box(frame,blue,t*run,.75+t*rise,0,.081,1.16,.078)
     if(i<count)for(let j=1;j<9;j++){
       const f=(i+j/9)/count
       box(frame,blue,f*run,.756+f*rise,0,.037,1.056,.045)
     }
   }
 }
 function flight(x,z,x2,z2,y,y2,n,width=3.8){
   const run=Math.hypot(x2-x,z2-z),step=run/n,dh=(y2-y)/n
   const f=anchor(x,y,z,Math.atan2(z2-z,x2-x)/rad,g)
   for(let j=0;j<n;j++){
     const h=(j+1)*dh,base=BASE-.16-y
     box(f,'#ada299',step*(j+.5),h-.077,0,step,.154,width)
     box(f,concrete,step*(j+.5),(h-.154+base)/2,0,step,h-.154-base,width-.036)
     box(f,'#e2dbcb',step*j+.029,h-.007,0,.058,.022,width-.24)
     box(f,'#7e7971',step*j+.076,h+.001,0,.016,.005,width-.34)
   }
 }
 function support(x,z,along=false){
   const floor=Math.min(elevation(...fromQixin(x,z),true),bridge-.56)
   const frame=anchor(x,bridge-.345,z,along?90:0,g)
   box(frame,concrete,0,-.18,0,.51,.36,3.72)
   const h=bridge-floor+.24
   for(const s of [-1,1])box(frame,'#b7afa1',0,-h/2-.24,s*1.32,.44,h,.44)
 }
 for(const i of [1,3,6,8]){
   const [x,z,y]=sections[i-1],[u,v,h,n]=sections[i]
   flight(x,z,u,v,y,h,n)
 }
 tile(2.4,6.2,37.5,38.9,courtyard+1.7,true)
 tile(2.4,6.2,14.3,34.2,bridge)
 tile(6.2,37.3,14.3,18.1,bridge)
 tile(38.44,41.1,14.3,18.1,middle,true)
 tile(41.86,43,14.3,18.1,walkTop,true)
 slab([[43,14.3],[43,18.1],right,left],walkTop,true)
 for(const z of [33.9,27.2,20.5,16.2])support(4.3,z,true)
 for(const x of [11,17.5,24,30.5,37])support(x,16.2)
 // The side flight descends into the recess beneath the gold characters.
 tile(6.74,9.66,8.2,9.3,courtyard)
 flight(8.2,9.3,8.2,14.3,courtyard,bridge,20,2.92)
 for(const s of [-1,1]){
   rail(8.2+s*1.36,8.2,8.2+s*1.36,9.3,courtyard,courtyard)
   rail(8.2+s*1.36,9.3,8.2+s*1.36,14.3,courtyard,bridge)
   rail(8.2+s*1.36,14.3,8.2+s*1.36,14.395,bridge,bridge)
   const x=4.3+s*1.805
   for(let j=1;j<=3;j++)rail(x,sections[j-1][1],x,sections[j][1],sections[j-1][2],sections[j][2])
   rail(x,34.2,x,s<0?14.395:18.005,bridge,bridge)
   const z=16.2+s*1.805
   if(s<0)rail(2.495,z,6.84,z,bridge,bridge)
   rail(s<0?9.56:6.105,z,37.3,z,bridge,bridge)
   for(let j=6;j<=9;j++)rail(sections[j-1][0],z,sections[j][0],z,sections[j-1][2],sections[j][2])
   const side=s<0?left:right
   rail(43,z,...side,walkTop,walkTop)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.computeVertexNormals()
 const surface=new T.Mesh(geo,mat)
 surface.name='qixinBridge'
 surface.applyMatrix4(g);surface.receiveShadow=surface.castShadow=true;root.add(surface)
}
