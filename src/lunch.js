import * as T from 'three'
import {rad} from './places.js'
import {lunchRoute,courseArrows,diningPoint as at} from './lunch-route.js'
import {RUN_SPEED} from './walk-speeds.js'
import {makeTray} from './lunch-tray.js'

// Yuanhang's nine central counters are numbered 07–15 with a 3.74 m pitch.
// The marked seats use the two tables nearest the serving aisle. Local +Z
// faces the doors. Never award a pickup to a player on the roof or outside.
export const lunchSeconds=150
const menu=['白米饭','宫保鸡丁','麻婆豆腐','蒜蓉西兰花','番茄炒蛋']
const ways=['前方','右前','右侧','右后','后方','左后','左侧','左前']
const action=['取饭','取菜','取菜','入座','吃一口','吃一口','光盘']
function orderFor(rnd){
 const side=rnd()<.5?-1:1,choose=()=>rnd()<.5?0:1
 const counter=(offset,dish)=>({
  title:String(11+offset).padStart(2,'0')+' 号窗 · '+menu[dish],dish,
  point:at(offset*3.74,-13),tag:at(offset*3.74,-14.1)
 })
 return [counter(0,0),counter(side*(2+choose()),1+choose()),counter(-side*(2+choose()),3+choose()),
  {title:'标记餐桌',point:at(-side*2.64,-10.35),tag:at(-side*2.64,-9.5)}]
}

function makeBeacon(){
 const group=new T.Group(),canvas=document.createElement('canvas')
 canvas.width=576;canvas.height=148
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const tag=new T.Sprite(new T.SpriteMaterial({map,depthTest:false,depthWrite:false}))
 tag.renderOrder=160
 group.add(tag)
 const ring=new T.Mesh(new T.RingGeometry(.58,.66,48),new T.MeshBasicMaterial({
  color:0xffa727,side:T.DoubleSide,transparent:true,opacity:.95,depthWrite:false
 }))
 ring.rotation.x=-Math.PI/2
 group.add(ring)
 const local=new T.Vector3(),inverse=new T.Quaternion()
 let last=''
 function update(target,close,camera,now){
  // Pin out-of-view destinations to the appropriate side of the screen.
  // This matters when the student faces the serving wall and strafes.
  const d=Math.hypot(camera.position.x-target.tag.x,camera.position.z-target.tag.z)
  const h=Math.tan(camera.fov*rad/2),aspect=camera.aspect
  local.copy(target.tag)
  local.y+=1.64+Math.min(1.02,d*(.188+.018*Math.sin(now*.005)))
  local.sub(camera.position).applyQuaternion(inverse.copy(camera.quaternion).invert())
  const nx=local.x/(h*aspect*Math.max(.01,-local.z)),ny=local.y/(h*Math.max(.01,-local.z))
  const w=Math.min(.55,aspect*.89),edgeX=.94-.5*w/aspect
  const behind=local.z>=0,edge=behind||Math.abs(nx)>edgeX
  const back=behind&&Math.abs(local.x)<.28*d
  const side=Math.sign(local.x),x=edge?(back?0:side*edgeX):nx
  const y=edge?(back?-.18:.015):Math.max(-.10,Math.min(.45,ny))
  tag.position.set(x*aspect*h,y*h,-1).applyQuaternion(camera.quaternion).add(camera.position)
  tag.scale.set(w*h,w*h*148/576,1)
  const arrow=back?'↓':side>0?'→':'←'
  const cue=edge&&!close?arrow:''
  const badge=target.stage==='classroom'?'出门右转':target.title
  const caption=(cue&&side<=0?cue+' ':'')+badge+(close?' ✓':cue&&side>0?' '+cue:'')

  if(last!==caption+edge){
   last=caption+edge
   const c=canvas.getContext('2d')
   c.clearRect(0,0,576,148)
   c.beginPath();c.roundRect(5,6,566,109,37)
   c.fillStyle=close?'#06775d':target.stage?'#006d69':'#b84b12';c.fill()
   c.lineWidth=7;c.strokeStyle='white';c.stroke()
   c.fillStyle='white';c.font='bold 51px "Microsoft YaHei",sans-serif'
   c.textAlign='center';c.textBaseline='middle';c.fillText(caption,288,62,515)
   if(!edge){c.beginPath();c.moveTo(257,114);c.lineTo(319,114);c.lineTo(288,146);c.closePath();c.fill()}
   map.needsUpdate=true
   ring.material.color.set(close?'#14c69a':target.stage?'#08ada6':'#ffa42d')
  }
  ring.position.copy(target.point);ring.position.y+=.021
  ring.scale.setScalar(.95+.06*Math.sin(now*.006))
 }
 return {group,update}
}

export function createLunch({scene,request,random=Math.random}){
 let path,arrows,order,leg,served,began,changed,ready,done,success,invalid,tray,marker,active=false
 const previous=new T.Vector3()
 let sampled
 function start(){
  if(!tray){
   path=lunchRoute()
   tray=makeTray();marker=makeBeacon()
   tray.rig.name='远航楼 · 手持餐盘';marker.group.name='干饭路线 · 当前目标'
  }
  if(!active)scene.add(tray.rig,marker.group)
  tray.rig.visible=false
  active=true;order=orderFor(random)
  leg=served=0;ready=done=success=invalid=sampled=false
  previous.copy(path.origin)
  began=changed=performance.now()
  request()
  return path.spawn
 }
 function stop(){
  if(active)scene.remove(tray.rig,marker.group)
  active=false;ready=false
  request()
 }
 function act(){
  const time=performance.now()
  if(!active||done||!ready||time-began>=lunchSeconds*1000||served>=action.length)return false
  changed=time;served++;ready=false
  success=served===action.length
  request()
  return true
 }
 function update(camera,eye,now,floor){
  if(!active)return
  if(!arrows){
   arrows=courseArrows(path,floor)
   marker.group.add(arrows.mesh)
  }
  if(!done&&!success){
   // Roam caps its physics step at 120 ms. Reject an in-round relocation
   // even if a different UI or an old bookmark exposed a spawn command.
   const travel=Math.hypot(previous.x-eye.x,previous.z-eye.z)
   if((sampled&&eye.reset)||travel>RUN_SPEED*.12+.12||(!sampled&&Math.abs(previous.y-eye.feet)>.35))invalid=true
   sampled=true
   previous.set(eye.x,eye.feet,eye.z)
   if(!invalid)leg=path.advance(leg,eye)
  }
  const running=leg<path.route.length
  const target=running?path.route[leg]:order[Math.min(3,served)]
  const dx=target.point.x-eye.x,dz=target.point.z-eye.z,d=Math.hypot(dx,dz)
  const near=!running&&d<=1.68&&Math.abs(eye.feet-target.point.y)<.23&&eye.grounded!==false
  const limit=lunchSeconds*1000
  const elapsedMs=Math.min(limit,Math.max(0,Math.ceil((success?changed:now)-began)))
  const seconds=Math.ceil((limit-elapsedMs)/1000)
  // Timing ends on the last bite, even if its animation outlasts the clock.
  done=success?now>=changed+410:invalid||seconds===0
  ready=!done&&!success&&near&&(!served||now-changed>=(served>=4?420:215))
  const score=success?1000+Math.floor((limit-elapsedMs)/20):0
  const progress=leg+served,total=path.route.length+action.length
  const facing=eye.yaw*rad
  const side=dx*Math.cos(facing)-dz*Math.sin(facing),forward=-dx*Math.sin(facing)-dz*Math.cos(facing)
  const where=ways[(8+Math.round(Math.atan2(side,forward)*4/Math.PI))%8]
  const nav=where+' '+Math.ceil(d)+' 米 · '+(running?target.hint:!served?'沿中间过道':served<3?'沿柜台走':'靠近餐桌')
  const stage=success?'finish':running?target.stage:served<3?'serve':'eat'
  const title=done?(success?'光盘成功':invalid?'位置改变':'午餐时间到'):served<4?target.title:'开饭 · '+menu[order[Math.min(2,served-4)].dish]
  const detail=done?(success?'用时 '+(elapsedMs/1000).toFixed(2)+' 秒':invalid?'请从教室重新出发':'本轮完成 '+progress+' / '+total+' 步'):
   !near?nav:served<3?'已到窗口 · 取餐':served===3?'找到座位了':success?'最后一口！':'还剩 '+(action.length-served)+' 格'
  arrows.show(leg)
  marker.group.visible=!done&&(served<4||!near)
  if(marker.group.visible)marker.update(target,near,camera,now)
  if(!running)tray.update(camera,eye,order,served,now,changed)
  return {title,detail,action:action[served]||'完成',canAct:ready,seconds,progress,total,score,done,success,invalid,stage,elapsedMs}
 }
 return {start,stop,update,act}
}
