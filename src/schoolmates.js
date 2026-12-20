import * as T from 'three'
import {createCrowd} from './peer-crowd.js'
import {X,Z,rad} from './places.js'
import {elevation,approach,localHill,UPPER_LEVEL} from './hill.js'
import {APRON} from './sports-levels.js'
import {fromCourt} from './residence-layout.js'

// Local-only student routines. All positions use the same metres and guide
// axes as the walk solver. No network entities or capacity slots are used.
const TAU=Math.PI*2
const vector=(u,v,y)=>new T.Vector3(X(u),y,Z(v))
const turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t
const smooth=t=>t*t*(3-2*t)

// The track is two exact tangents and two semi-circles, matching sports.js.
function jog(name,u,v,angle,width,length,y,speed,offset,lane){
 const cx=X(u),cz=Z(v),c=Math.cos(angle*rad),s=Math.sin(angle*rad)
 const radius=width/2-.55-(lane+.5)*1.22,straight=length-width
 const lap=2*straight+TAU*radius
 return {name,runner:true,period:lap/Math.abs(speed),center:new T.Vector3(cx,y,cz),radius:length/2,
  sample(seconds,out){
   const distance=((offset+seconds*speed)%lap+lap)%lap
   const second=distance>=lap/2,d=distance%(lap/2),sign=second?-1:1
   const a=Math.max(0,(d-straight)/radius)
   const x=sign*radius*Math.cos(a),z=sign*(Math.min(straight,d)-straight/2+radius*Math.sin(a))
   out.position.set(cx+c*x-s*z,y,cz+s*x+c*z)
   out.yaw=(second?0:Math.PI)-a-angle*rad+(speed<0?Math.PI:0)
   out.phase=TAU*Math.round(lap/1.86)*distance/lap*Math.sign(speed)
   out.speed=4.86;out.pitch=-.055;out.wave=0;out.active=true
  }}
}

// Ease to a stop, look up, turn around, and walk back. Heading changes are
// rounded at corners while keeping both feet on the path segments.
function stroll(name,points,speed,wait,offset,greet=false){
 const bounds=new T.Sphere().setFromPoints(points)
 let length=0
 const legs=points.slice(1).map((b,i)=>{
  const a=points[i],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)
  length+=d
  return {a,b,d,end:length,yaw:Math.atan2(-dx,-dz)}
 })
 const ease=.46,travel=length/speed+ease,half=travel+wait
 return {name,period:2*half,center:bounds.center,radius:bounds.radius,
  sample(seconds,out){
   const t=(seconds+offset)%(2*half),back=t>=half,elapsed=t%half
   const remaining=Math.max(0,travel-elapsed)
   const progress=elapsed<ease?speed*elapsed**2/(2*ease):remaining<ease?
    length-speed*remaining**2/(2*ease):speed*(elapsed-ease*.5)
   const distance=back?length-progress:progress
   let i=0
   while(i<legs.length-1&&legs[i].end<distance)i++
   const leg=legs[i],left=leg.end-distance
   out.position.lerpVectors(leg.a,leg.b,1-left/leg.d)
   let yaw=leg.yaw
   const corner=Math.min(.68,leg.d/2)
   if(i&&leg.d-left<corner)yaw=turn(leg.yaw,legs[i-1].yaw,.5*smooth(1-(leg.d-left)/corner))
   if(i+1<legs.length&&left<corner)yaw=turn(leg.yaw,legs[i+1].yaw,.5*smooth(1-left/corner))
   const pivot=Math.max(0,1-(half-elapsed)/1.25)
   out.yaw=yaw+Math.PI*((back?1:0)+smooth(pivot))
   out.phase=(progress+(back?length:0))*TAU/1.3
   out.speed=2.65*Math.min(1,elapsed/ease,remaining/ease)
   out.pitch=remaining>0?Math.min(0,-Math.abs(leg.a.y-leg.b.y)/leg.d*.5):.025
   const wave=(elapsed-travel-.12)/1.64
   out.wave=greet&&!back&&wave>0&&wave<1?wave:0
   out.active=remaining>0||pivot>0||out.wave>0
  }}
}

const lobby=(x,d,y)=>vector(465,455,elevation(465,455)+y)
 .add(new T.Vector3(x,0,-d).applyAxisAngle(new T.Vector3(0,1,0),-40*rad))
// Independent lanes and starting phases keep classmates spread out, even
// after many laps. The speed and interval of the training runs vary by pupil.
function athletics(upper){
 const [name,u,v,a,w,l,h]=upper?['第二运动场',449,181,-104,77,150,UPPER_LEVEL+.14]:['第一运动场',526,1714,13,90,164,APRON]
 const point=(x,z)=>vector(u,v,h).add(new T.Vector3(x,0,z).applyAxisAngle(new T.Vector3(0,1,0),-a*rad))
 const runners=upper?[[0,-2.98,25],[4,2.65,-9],[7,2.89,32]]:
  [[2,2.85,-17],[0,-2.64,9],[5,3.06,22],[6,2.71,39],[3,-2.8,50],[7,2.52,58]]
 const practice=upper?[[8,-16,13,2.16,3],[19,-24,20,2.79,12]]:
  [[-7,-10,16,2.34,6],[6,-20,16,2.71,2],[12,24,-8,2.09,11],[21,25,-27,2.97,3]]
 return [
  ...runners.map(([lane,speed,d])=>jog(name+' · 第'+(lane+1)+'道',u,v,a,w,l,h,speed,d,lane)),
  ...practice.map(([x,from,to,velocity,t],i)=>({
   ...stroll(name+' · 往返训练'+(i+1),[point(x,from),point(x,to)],velocity,2.3+.48*i,t),
   runner:true
  }))
 ]
}
function commute(offset,speed,start,n){
 // Stay clear of the barrier at the southern approach on the east lane.
 const entry=offset>3?[311,1711.57]:approach[1]
 const way=[entry,...approach.slice(2,n)].map(([u,v],i)=>{
  const x=u+offset*(i>1?1:.58),z=v+offset*(i>1?.42:1)
  return vector(x,z,elevation(x,z)+.08)
 })
 return stroll('毓才路 · 上下学 '+offset,way,speed,4.2,start,n===4)
}
const high=coords=>coords.map(p=>vector(...localHill(...p),UPPER_LEVEL+.093))
const grove=coords=>coords.map(([u,v])=>vector(u,v,8.952))
const rearSteps=x=>[[-5,.84],[10.84,.84],[14.8,2.772],[16.25,2.772],[20.21,4.704],[23.1,4.704]].map(([d,h])=>lobby(x,d,h))

export const routines=[
 ...athletics(false),...athletics(true),
 commute(-5.95,1.41,10,4),commute(-3.75,1.45,9,4),
 commute(-1.25,1.23,40,5),commute(1.25,1.51,204,6),
 commute(3.75,1.32,17,6),commute(5.95,1.35,49,4),
 stroll('风华苑 · 回寝',[-14,-34,-56].map(z=>vector(...fromCourt(1,z),10.48)),1.28,5,17),
 stroll('风华苑 · 院门',[35,57].map(z=>vector(...fromCourt(-2.1,z),10.46)),1.17,3.5,5,true),
 stroll('远翔楼 · 上课',rearSteps(2.1),1.06,4.4,39),
 stroll('远翔楼 · 下课',rearSteps(-1.5),1.21,3,14),
 stroll('子云亭西侧 · 林间散步',grove([[495,1216],[482,1210],[480,1191],[485,1163],[501,1153],[516,1161],[521,1177],[535,1181]]),1.11,5.7,36,true),
 stroll('子云亭东侧 · 课间读书',grove([[584,1169],[587,1194],[579,1212],[568,1227],[551,1232],[541,1224]]),1.05,7.1,15),
 stroll('中华苑 · 林荫道',high([[14,215],[48,193],[68,172],[102,94],[102,72]]),1.31,3.5,7),
 stroll('高三球场 · 课间',high([[-23,220],[-38,183],[-44,150],[-48,115],[-64,99]]),1.43,5,21,true),
 stroll('子云亭 · 南侧',grove([[531,1274],[523,1256],[523,1242],[526,1226],[527,1221]]),1.39,4,24)
]

// This is the *visible nearby* human count, not the school-wide population.
export const studentBudget=nearby=>Math.max(0,Math.min(10,12-nearby))
const byDistance=(a,b)=>a.dist-b.dist
const sight=88
export function createSchoolmates(scene,request){
 const states=routines.map((path,i)=>({id:i+1,position:new T.Vector3(),path,pose:{id:i+1}}))
 const clip=new T.Frustum(),matrix=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(),1.02)
 const cameraPos=new T.Vector3(),self=new T.Vector3(),nearby=[],candidates=[]
 let crowd,timer,limit=0
 function clear(){
  clearTimeout(timer);nearby.length=0
  crowd?.hide()
 }
 function sample(now){
  candidates.length=0
  for(const state of nearby){
   state.path.sample(now*.001,state)
   const p=state.position
   state.dist=p.distanceToSquared(cameraPos)
   if(state.dist>sight*sight||p.distanceToSquared(self)<.78**2)continue
   sphere.center.copy(p);sphere.center.y+=.88
   if(sphere.center.distanceToSquared(cameraPos)<.81**2||!clip.intersectsSphere(sphere))continue
   candidates.push(state)
  }
  candidates.sort(byDistance)
  let n=0
  next:for(const current of candidates){
   for(let i=0;i<n;i++){
    if(candidates[i].position.distanceToSquared(current.position)<.88**2)continue next
   }
   candidates[n++]=current
   if(n===limit)break
  }
  candidates.length=n
 }
 // Empty views are event-driven. An idle camera only needs a redraw once
 // a nearby student has moved back into its sightline or finished a pause.
 function watch(){
  sample(performance.now())
  if(candidates.some(s=>s.active))request()
  else if(nearby.length)timer=setTimeout(watch,380)
 }
 function update(camera,eye,now,count=0,floor){
  clearTimeout(timer);nearby.length=0
  limit=studentBudget(count)
  if(!limit||eye.feet<-.25){clear();return 0}
  camera.updateMatrixWorld()
  clip.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  cameraPos.copy(camera.position);self.set(eye.x,eye.feet,eye.z)
  for(const s of states){
   const r=s.path
   if(r.center.distanceToSquared(cameraPos)<(sight+r.radius)**2)nearby.push(s)
  }
  sample(now)
  let nearestMoving=Infinity
  if(candidates.length){
   crowd??=createCrowd(scene,{anonymous:true})
   crowd.begin(camera)
   for(const s of candidates){
    const p=s.position,m=s.pose,stride=s.speed>.3
    m.x=p.x;m.y=floor?floor(p.x,p.z,p.y+.45):p.y;m.z=p.z
    m.yaw=s.yaw/rad;m.pitch=s.pitch/rad;m.phase=s.phase
    m.flags=s.path.runner?2:(!s.active&&s.id%2?16:0)
    crowd.draw(m,now,stride,0,s.wave||1)
    if(s.active)nearestMoving=Math.min(nearestMoving,s.dist)
   }
   crowd.end()
  }else crowd?.hide()
  // Do not force a stationary player to run a 60 Hz animation loop just
  // to render a distant jogger. Moving cameras already have RAF scheduled.
  if(!eye.moving){
   if(Number.isFinite(nearestMoving))timer=setTimeout(request,nearestMoving<24**2?22:44)
   else if(nearby.length)timer=setTimeout(watch,380)
  }
  return candidates.length
 }
 return {update,clear}
}
