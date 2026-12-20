import * as T from 'three'
import {wings} from './school-floors.js'
import {X,Z,unit,rad} from './places.js'
import {onMap} from './shapes.js'

// Numbering restarts in each wing. Use the end of 铭志楼 beside 通慧楼,
// with the long flight down to the courts, not a different room 202.
const hall=onMap(356,1421,-77),inside=hall.clone().invert()
export const diningPoint=(x,z)=>new T.Vector3(x,1.19,z).applyMatrix4(hall)
const street=(u,v,y)=>new T.Vector3(X(u),y,Z(v))
export function lunchRoute(){
 const wing=wings.find(w=>w.id==='ming'&&w.drop>3)
 const {g,x,start,front,turn,pitch,y0,approach,drop}=wing
 const room=wing.rooms.find(r=>r.number===202)
 const origin=new T.Vector3(1.696,0,4.19).applyMatrix4(room.matrix)
 const at=(a,b,h=0)=>new T.Vector3(a,y0+h,b).applyMatrix4(g)
 const lane=start+1.18
 const route=[]
 function add(stage,title,hint,point,radius){
  route.push({stage,title,hint,point,tag:point,radius})
 }
 add('classroom','铭志楼 202','出教室后右转',at(room.doorX[0],lane,pitch),.85)
 add('stairs','二楼楼梯口','贴着扶手下楼',at(x+1.05,lane,pitch),.87)
 add('stairs','半层平台','下到平台再转弯',at(x+1.05,turn-.85,pitch/2),.66)
 add('stairs','折返下楼','绕过扶手',at(x-1.05,turn-.85,pitch/2),.80)
 add('stairs','一楼出口','下楼后直行',at(x-1.05,lane),1.1)
 add('stairs','铭志楼长阶','沿台阶下到球场',at(x-1.05,front+approach,-drop),2.6)
 add('courts','综合球场','从球场旁经过',street(681,1329,5.92),4)
 add('courts','林荫道','右转穿过林荫道',street(653,1414,5.94),4.6)
 add('courts','毓才路','穿过球场中间的小路',street(445,1411,5.24),5.3)
 add('canteen','远航楼正门','对准中间的门',diningPoint(0,37).setY(4.81),2.6)
 add('canteen','食堂中厅','进门后沿中间过道走',diningPoint(0,13.74),2.4)
 const dx=route[0].point.x-origin.x,dz=route[0].point.z-origin.z
 const spawn={id:'room-ming',u:origin.x/unit+432,v:origin.z/unit+1025,y:origin.y,yaw:Math.atan2(-dx,-dz)/rad,pitch:-9}
 const local=new T.Vector3()
 function advance(i,eye){
  const {x:px,z:pz,feet}=eye
  // The arrows are guidance, not tiny compulsory checkpoint circles.
  // Both classroom doors, the whole landing, and all three dining entrances
  // are usable. Check the player's floor as the two stair flights overlap.
  if(i<=5){
   const p=local.set(px,feet,pz).applyMatrix4(wing.inv)
   if(p.z>=start+.12&&p.y>=y0+pitch-.18)i=Math.max(i,1)
   if(Math.abs(p.x-x)<wing.half&&p.z<start&&p.y<y0+pitch-.06)i=Math.max(i,2)
   if(p.z<turn&&Math.abs(p.y-y0-pitch/2)<.21)i=Math.max(i,3)
   if(p.x<x-.25&&p.z<start&&p.y<y0+pitch/2-.06)i=Math.max(i,4)
   if(p.z>=start&&p.y<=y0+.23)i=Math.max(i,5)
   if(p.z>=front+approach-1&&feet<7.7)i=6
  }
  if(i>=5&&i<route.length){
   if(px<X(680)&&feet<8)i=Math.max(i,7)
   if(px<X(640)&&feet<8)i=Math.max(i,8)
   if(px<X(459)&&pz>Z(1419)&&feet<8)i=Math.max(i,9)
   const p=local.set(px,feet,pz).applyMatrix4(inside)
   if(Math.abs(p.x)<50.5&&p.z<=28&&p.z>=-17&&Math.abs(p.y-1.19)<1.74){
    i=Math.max(i,10)
    if(p.z<16.2)i=route.length
   }
  }
  const next=route[i]
  if(next&&Math.abs(next.point.y-feet)<.45&&Math.hypot(next.point.x-px,next.point.z-pz)<next.radius)i++
  return i
 }
 return {origin,spawn,route,advance}
}

// A single depth-tested mesh. Sample the actual treads, ramps and road
// once, then retire completed sections with a draw range instead of
// allocating sprites or testing the collision mesh on every frame.
export function courseArrows({origin,route},floor){
 const positions=[],colors=[],offsets=[]
 const outer=new T.Color('#fffaf2'),inner=new T.Color('#08867d')
 let a=origin
 for(const {point:b,stage} of route){
  offsets.push(positions.length/3)
  const d=Math.hypot(b.x-a.x,b.z-a.z),dx=(b.x-a.x)/d,dz=(b.z-a.z)/d
  const small=stage==='stairs'||stage==='classroom'
  const count=Math.max(1,Math.floor(d/(small?1.36:3.65)))
  for(let k=0;k<count;k++){
   const t=(k+.5)/count,x=a.x+t*d*dx,z=a.z+t*d*dz
   const h=a.y+(b.y-a.y)*t,y=floor?floor(x,z,h+.59):h
   if(!Number.isFinite(y)||Math.abs(y-h)>.68)continue
   for(const [color,scale,lift] of [[outer,1,.078],[inner,.77,.085]]){
    const width=(small?.32:.54)*scale
    for(const sign of [-1,1]){
     for(const [u,v] of [[0,.56],[1,-.07],[1,-.56],[0,.56],[1,-.56],[0,.05]]){
      positions.push(x+width*(dx*v-dz*u*sign),y+lift,z+width*(dz*v+dx*u*sign))
      colors.push(color.r,color.g,color.b)
     }
    }
   }
  }
  a=b
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.name='午餐路线 · 地面指引'
 return {mesh,show(i){
  mesh.visible=i<offsets.length
  if(mesh.visible)geometry.setDrawRange(offsets[i],positions.length/3-offsets[i])
 }}
}
