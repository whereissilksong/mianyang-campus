import {handheld,lowMemory} from './render-budget.js'
import {observationSky} from './observatory-sky.js'
import {roamRenderer} from './roam-render.js'
import {createStudy} from './study.js'
import {createStudent} from './student.js'
import {updateFurniture} from './school-floors.js'
import {spray} from './shower.js'
import {createWalkWorld} from './walk-world.js'
import {passagePath,passageWalk} from './qixin-walk.js'
import {gymDrive} from './gym-drive.js'
import {gymRoute} from './gym-route.js'
import {SPORTS_BASE} from './sports-levels.js'
import {angles} from './viewpoints.js'
import * as T from 'three'
import {X,Z,unit,rad,places,byId} from './places.js'
import {elevation,clamp,bends,slopeWalk,stairs,RISE,approach,shortcut,stairLink} from './hill.js'
import {root,submit,twilight} from './shapes.js'
import {landscape} from './terrain.js'
import {buildings} from './buildings.js'
import {landmarks} from './landmarks.js'

const vec=(u,v,h=0)=>new T.Vector3(X(u),elevation(u,v)+h,Z(v))
export const views=[
 ['overview','全校鸟瞰'],['gate','正大门',261,1726,128,-29,23],
 ['track1','第一运动场',537,1665,284,46,37],['fountain','风华苑',396,978,181,17,48],
 ['steps','登山步道',399,612,280,34,35],['xiang','高三园区',428,294,425,22,50]
]
export function createScene(canvas,events){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-400,400,250,-250,1,4900)
 const renderer=new T.WebGLRenderer({canvas,antialias:!lowMemory,alpha:false,preserveDrawingBuffer:!handheld,powerPreference:'high-performance'})
 canvas.addEventListener('webglcontextrestored',()=>{
  renderer.shadowMap.needsUpdate=true
  request()
 })
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 const sun=new T.DirectionalLight('#fff5e5',2.48),sky=new T.HemisphereLight('#f3fcff','#e0edf9',1.75)
 sun.position.set(-460,630,315);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-465,right:465,top:494,bottom:-494,near:30,far:1650})
 const shadowSize=Math.min(renderer.capabilities.maxTextureSize,lowMemory?1024:handheld?2048:4096)
 sun.shadow.mapSize.set(shadowSize,shadowSize);sun.shadow.normalBias=.17;sun.shadow.bias=-.00016
 scene.background=new T.Color('#dfedf3')
 scene.add(sun,sky,root)
 landscape();buildings();landmarks();submit()
 const observatorySky=observationSky(scene)
 // A large camera near distance used to cut the ground clean away below
 // the shops and leave sky-coloured holes across neighbouring roads.
 // Cut back foreground walls and vegetation only, keeping the continuous
 // landscape and road meshes, even on tall phone screens.
 const foreground=new T.Plane(),toward=new T.Vector3()
 root.updateMatrixWorld(true)
 root.traverse(obj=>{
   // Graded paths have the slope baked into a PlaneGeometry. Their
   // object matrix alone would misidentify them as upright signs.
   if(!obj.isMesh||obj.userData.campusGround||obj.userData.walkMask||obj.userData.layer==='back')return
   const upright=obj.geometry.type==='PlaneGeometry'&&Math.abs(obj.matrixWorld.elements[9])<.5
   if(obj.isInstancedMesh||upright||obj.userData.clipForeground){
     for(const mat of [].concat(obj.material))mat.clippingPlanes=[foreground]
   }
 })
 const targets=[]
 for(const p of places){
   const custom={ship:28,road:2,guard:5,northguard:4}
   p.height=custom[p.id]??p.height
   const blocks=p.pick?[[p.u,p.v,...p.pick]]:p.id==='northres'?[]:p.parts.length?p.parts:[[p.u,p.v,...({track1:[195,355,13],track2:[167,326,-104],gate:[149,33,14],northgate:[54,17,64],courts:[220,132,14],road:[32,290,14],garage:[70,24,13],relief:[220,2.1,103],fieldstairs:[38,22.8,13],gymentry:[15.3,78,-31],tracklink:[188,26,13],artsteps:[38,33,0],northcourt:[90,70,-15],parking:[167,80,14]}[p.id]||[47,47,0])]]
   p.point=vec(p.u,p.v,p.height+(p.id==='track1'?SPORTS_BASE:0))
   if(p.base!==undefined)p.point.y=p.base+p.height
   const route=({passage:passagePath,shortcut,steps:stairs,slope:bends,gymroad:[bends[2],...gymRoute]})[p.id]
   if(route){
     // Small pitched pick volumes keep the walk selectable over changes of
     // grade without swallowing the gap between two hairpin roads.
     const width={passage:3.8,shortcut:3.3,steps:13,slope:7.3,gymroad:6.5}[p.id]
     for(let j=1;j<route.length;j++){
       const [u,v]=route[j-1],[du,dv]=[route[j][0]-u,route[j][1]-v]
       const graded=p.id==='gymroad'||p.id==='passage'
       const n=graded?1:20
       const at=t=>{
        const q=vec(u+t*du,v+t*dv,.54)
        if(graded)q.y=(route[j-1][2]??gymRoute[0][2])*(1-t)+route[j][2]*t
        return q
       }
       for(let k=0;k<n;k++){
         const a=at(k/n),b=at((k+1)/n),line=b.clone().sub(a)
         const target=new T.Mesh(new T.BoxGeometry(line.length()+.06,1.3,width))
         target.position.lerpVectors(a,b,.5)
         target.rotation.set(0,-Math.atan2(dv,du),Math.asin(line.y/line.length()),'YXZ')
         target.userData.place=p;target.updateMatrixWorld();targets.push(target)
       }
     }
     continue
   }
   for(const [x,y,l,d,a,n] of blocks){
     const h=n?Math.min(p.height,n*3.94+2):p.height
     const target=new T.Mesh(new T.BoxGeometry(l*unit,h,d*unit))
     target.position.copy(vec(x,y,h/2));if(p.base!==undefined)target.position.y=p.base+h/2;target.rotation.y=-a*rad;target.userData.place=p
     target.updateMatrixWorld();targets.push(target)
   }
 }
 const positionDot=new T.Group()
 const halo=new T.Mesh(new T.TorusGeometry(2.75,.44,8,36),new T.MeshBasicMaterial({color:'#ffffff'}))
 const spot=new T.Mesh(new T.SphereGeometry(1.7,18,12),new T.MeshBasicMaterial({color:'#176aff'}))
 halo.rotation.x=-Math.PI/2;positionDot.add(halo,spot);positionDot.visible=false;scene.add(positionDot)
 const ray=new T.Raycaster()
 const ring=new T.Group()
 const glow=new T.MeshBasicMaterial({color:0x138aff,transparent:true,opacity:.17,depthWrite:false})
 const edge=new T.LineBasicMaterial({color:0x80ebff})
 scene.add(ring)
 function select(p){
   for(const mesh of ring.children)mesh.children[0].geometry.dispose()
   ring.clear()
   if(p&&['parking','artsteps'].includes(p.id))for(const obj of targets.filter(o=>o.userData.place===p)){
     const m=new T.Mesh(obj.geometry,glow)
     m.add(new T.LineSegments(new T.EdgesGeometry(obj.geometry),edge))
     m.rotation.copy(obj.rotation);m.position.copy(obj.position);m.scale.set(1.06,1.18,1.09);ring.add(m)
   }
   request()
 }
 const walker=new T.PerspectiveCamera(65,1,.07,1300)
 let free=false,world,culling,student,study,updateWalk,activities
 let arm=3.35,armTime=0,slowFrames=0,scale=1
 function follow(now){
   if(!student){
    student=createStudent()
   }
   const targetScene=scene,physics=world
   if(student.root.parent!==targetScene)targetScene.add(student.root)
   const a=eye.yaw*rad,b=T.MathUtils.clamp((eye.pitch*.78-14)*rad,-1.37,1.05)
   const dx=Math.sin(a)*Math.cos(b),dy=-Math.sin(b),dz=Math.cos(a)*Math.cos(b)
   const target=eye.y-.19
   const safe=physics.cameraDistance(eye.x,target,eye.z,dx,dy,dz,3.35)
   const dt=Math.max(0,Math.min(.1,(now-armTime)*.001))
   // Shorten immediately against walls. Ease only on the way back out.
   arm=(!armTime||eye.reset||safe<=arm)?safe:arm+(safe-arm)*(1-Math.exp(-12*dt))
   armTime=now
   if(safe-arm>.007)request()
   student.root.visible=arm>.86
   student.root.position.set(eye.x,eye.feet,eye.z)
   student.root.rotation.y=eye.bodyYaw*rad
   if(student.root.visible)student.pose({...eye,pitch:eye.bodyPitch*rad,floor:physics.floor})
   walker.position.set(eye.x+dx*arm,target+dy*arm,eye.z+dz*arm)
   walker.rotation.set(b,a,0,'YXZ')
 }
 let eye=null,lookX=0,lookY=0,fov=65,frontDepth=0
 let W,H,pose,transition,queued=false,isFlat=false
 const getPose=(x,y,span,yaw,pitch,lift=6)=>({x:X(x),y:elevation(x,y)+lift,z:Z(y),span,yaw,pitch})
 function preset(id){
  let view=views.find(v=>v[0]===id)||views[0]
  const aspect=W/H
  if(id==='atlas'){
    // On narrow displays the long axis follows the printed guide.
    if(W<1120)return getPose(426,1025,Math.max(360,946*aspect),0,73,17)
    return getPose(425,1025,Math.max(992,320*W/(H-224)),90,51,21)
  }
  if(id==='xiang'&&W<=650&&aspect<1)return getPose(440,330,Math.max(310,205*W/(H-210)),0,70)
  if(view===views[0]){
    const angle=aspect>1.35?61:aspect>=1?47:aspect>.72?26:9
    const tilt=aspect>1.35?44:aspect>=1?48:54
    const c=Math.cos(angle*rad),s=Math.sin(angle*rad)
    const span=Math.max((920*s+264*c)*(aspect<.72?1.28:1.12),(920*c+290*s)*Math.sin(tilt*rad)*aspect*1.17)
    return getPose(398,1053,span,angle,tilt,-17)
  }
  return getPose(view[2],view[3],view[4]*Math.max(1,aspect/1.68),view[5],view[6],view[0]==='steps'?-3:6)
 }
 function request(){
   if(queued)return
   queued=true;requestAnimationFrame(render)
 }
 function draw(now){
   if(eye){
     renderer.localClippingEnabled=false
     walker.aspect=W/H;walker.fov=Math.min(95,fov+Math.max(0,1-W/H)*50)
     if(free&&eye.third)follow(now)
     else{
      if(student)student.root.visible=false
      armTime=0
      walker.position.set(eye.x,eye.y,eye.z)
      walker.rotation.set((eye.pitch+lookY)*rad,(eye.yaw+lookX)*rad,0,'YXZ')
     }
     walker.updateProjectionMatrix()
     if(free){culling.update(walker);updateFurniture(scene,walker);spray(scene,eye.flow,now)}
     if(free)activities?.frame(walker,eye,now,world.floor)
     observatorySky.draw(walker)
     renderer.render(scene,walker)
     if(free&&eye.study){
      study??=createStudy()
      if(study.draw(renderer,W,H,eye.study,now))request()
     }
     if(!free)events.draw({...pose,yaw:eye.yaw+lookX},project,W,H,false)
     return
   }
   const {x,y,z,yaw,pitch,span}=pose
   const a=yaw*rad,b=pitch*rad
   const reveal=frontDepth&&span<100?frontDepth:span<35?Math.max(14,span*.64):0
   renderer.localClippingEnabled=reveal>0
   if(reveal){
     toward.set(-Math.sin(a)*Math.cos(b),-Math.sin(b),-Math.cos(a)*Math.cos(b))
     foreground.set(toward,reveal-toward.x*x-toward.y*y-toward.z*z)
   }
   camera.position.set(x+1800*Math.sin(a)*Math.cos(b),y+1800*Math.sin(b),z+1800*Math.cos(a)*Math.cos(b))
   camera.lookAt(x,y,z)
   Object.assign(camera,{left:-span/2,right:span/2,top:span*H/W/2,bottom:-span*H/W/2})
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
   observatorySky.draw(null)
   renderer.render(scene,camera)
   events.draw(pose,project,W,H,isFlat)
 }
 function render(now){
   queued=false
   if(free){
    // Sample input immediately before drawing, including all mouse deltas
    // accumulated since the last frame. No separate animation-frame queue.
    eye=updateWalk(now)
    eye.wave=activities?.waveProgress(now)??0
    if(eye.moving&&eye.dt>0){
     slowFrames=eye.dt>.023?slowFrames+1:Math.max(0,slowFrames-1)
     if(slowFrames>19&&scale>.72){
      scale=Math.max(.72,scale-.14);slowFrames=0;resize()
     }
    }
   }
   if(transition){
     const {from,to,start,duration}=transition,t=clamp((now-start)/duration),q=t*t*(3-2*t)
     for(const key of Object.keys(from))pose[key]=from[key]+(to[key]-from[key])*q
     if(t>=1)transition=null
     else request()
   }
   draw(now)
 }
 function project(point){
   const v=point.clone().project(camera)
   return [(v.x+1)*W/2,(1-v.y)*H/2]
 }
 function fly(to,duration=810){
   frontDepth=0
   if(!pose||!duration||window.matchMedia('(prefers-reduced-motion: reduce)').matches){
     pose={...to};transition=null;request();return
   }
   to.yaw=pose.yaw+((to.yaw-pose.yaw)%360+540)%360-180
   transition={from:{...pose},to,start:performance.now(),duration};request()
 }
 function resize(home=false){
   W=Math.max(1,canvas.clientWidth);H=Math.max(1,canvas.clientHeight)
   renderer.setPixelRatio(free?scale*Math.min(1.15,1600/W):Math.min(lowMemory?1:handheld?1.5:2,Math.max(1.15,devicePixelRatio),2400/W));renderer.setSize(W,H,false)
   if(!free&&(home||!pose)){isFlat=false;fly(preset('overview'),0)}
   else request()
 }
 function view(id,duration){isFlat=false;fly(preset(id),duration)}
 function focus(p,panel=0,mode='oblique',viewport){
   const [yaw,tilt,front,detail]=angles[p.id]||[41,39]
   const roof=mode==='roof',face=mode==='front',mobile=W<=650
   if(face||roof)isFlat=false
   const [u,v,width,lift,up]=(face&&detail)||[p.u,p.v,p.size,p.height*.44,14]
   // Include the ground-level panels and the roofline on a short screen.
   const entrance=face&&['dorm1','dorm2'].includes(p.id)
   const span=Math.max(11,entrance&&viewport?17*W/viewport.height:0,width*Math.max(mobile?1.19:1.16/(1+panel/W),W/H*(roof||isFlat?1.12:.82)))
   const to=getPose(u,v,span,isFlat?0:roof||face?front??yaw:yaw,isFlat?89.98:roof?72:face?up:tilt,lift)
   if(p.base!==undefined)to.y=p.base+lift
   const a=to.yaw*rad,b=to.pitch*rad
   const shift=viewport?span*viewport.offset/(2*W):0
   to.x+=Math.cos(a)*span*panel/(2*W)+Math.sin(a)*Math.sin(b)*shift
   to.z-=Math.sin(a)*span*panel/(2*W)-Math.cos(a)*Math.sin(b)*shift
   to.y-=Math.cos(b)*shift
   fly(to)
   // The opposite dorm is taller than the camera target in this close-up.
   if(face&&p.id==='dorm6')frontDepth=12.8
   if(face&&p.id==='hillshop')frontDepth=11
   if(entrance)frontDepth=11
   if(face&&['dorm3','dorm4'].includes(p.id))frontDepth=9.5
   if(p.id==='pavilion')frontDepth=isFlat||roof?4.2:7
 }
 function pick(x,y){
   ray.setFromCamera({x:x*2/W-1,y:1-y*2/H},eye?walker:camera)
   const hits=ray.intersectObjects(targets,false)
   const top=hits[0]?.object.userData.place
   if(top?.id==='track1'||top?.id==='track2'){
    const stand=byId[top.id==='track1'?'stand1':'stand2']
    if(hits.some(h=>h.object.userData.place===stand))return stand
   }
   if(['track1','courts','road','tracklink'].includes(top?.id)){
    for(const id of ['fieldstairs','tracklink'])if(hits.some(h=>h.object.userData.place.id===id))return byId[id]
   }
   if(top?.id==='slope'&&hits.some(hit=>hit.object.userData.place.id==='shortcut'))return byId.shortcut
   if(top?.type==='gate')return hits.find(hit=>hit.object.userData.place.id.endsWith('guard'))?.object.userData.place??top
   return top
 }
 function pan(dx,dy){
   const a=pose.yaw*rad,s=pose.span/W,sz=dy*s/Math.sin(pose.pitch*rad)
   pose.x=T.MathUtils.clamp(pose.x-dx*s*Math.cos(a)-sz*Math.sin(a),-425,425)
   pose.z=T.MathUtils.clamp(pose.z+dx*s*Math.sin(a)-sz*Math.cos(a),-645,645)
 }
 function zoom(f,x=W/2,y=H/2){
   transition=null
   if(eye){fov=T.MathUtils.clamp(fov*f,38,86);request();return}
   const next=T.MathUtils.clamp(pose.span*f,11,Math.max(1150*W/H,1450,preset('overview').span*1.45))
   pan((x-W/2)*(next/pose.span-1),(y-H/2)*(next/pose.span-1))
   pose.span=next;if(next>=100)frontDepth=0;request()
 }
 const pointers=new Map()
 let drag,moved=false,dist=0
 const touchDist=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=e=>{
   if(free)return
   canvas.setPointerCapture(e.pointerId);transition=null;events.cancel()
   const {clientX:x,clientY:y}=e
   pointers.set(e.pointerId,{x,y});drag={x,y,x0:x,y0:y,pan:e.button!==0||e.shiftKey||isFlat}
   moved=pointers.size>1
   if(moved)dist=touchDist()
 }
 canvas.onpointermove=e=>{
   if(free)return
   const {clientX:x,clientY:y}=e
   if(!pointers.has(e.pointerId))return
   pointers.set(e.pointerId,{x,y})
   if(pointers.size>1){const d=touchDist();if(d>5&&dist>5)zoom(dist/d);dist=d;return}
   if(!drag)return
   if(Math.hypot(x-drag.x0,y-drag.y0)>4)moved=true
   if(!moved)return
   frontDepth=0
   const dx=x-drag.x,dy=y-drag.y
   if(eye){lookX+=dx*.19;lookY=T.MathUtils.clamp(lookY+dy*.17,-65,65)}
   else if(drag.pan)pan(dx,dy)
   else {pose.yaw-=dx*.32;pose.pitch=T.MathUtils.clamp(pose.pitch+dy*.25,12,82)}
   drag.x=x;drag.y=y;request()
 }
 canvas.onpointercancel=()=>{pointers.clear();drag=null}
 canvas.onpointerup=e=>{
   if(free)return
   pointers.delete(e.pointerId)
   if(drag&&!moved&&e.button===0){
     const rect=canvas.getBoundingClientRect()
     events.pick(pick(e.clientX-rect.left,e.clientY-rect.top))
   }
   drag=null
 }
 canvas.addEventListener('wheel',e=>{
   if(free)return
   e.preventDefault();events.cancel()
   const r=canvas.getBoundingClientRect()
   zoom(Math.exp(T.MathUtils.clamp(e.deltaY*(e.deltaMode?.039:.0012),-.38,.38)),e.clientX-r.left,e.clientY-r.top)
 },{passive:false})
 function night(on){
   observatorySky.light(on);renderer.shadowMap.needsUpdate=true
   twilight(on);sun.intensity=on?.48:2.48;sky.intensity=on?.92:1.75
   sun.color.set(on?'#94aeff':'#fff5e5');sky.color.set(on?'#789ac9':'#f3fcff')
   scene.background.set(on?'#25354e':'#dfedf3');request()
 }
 function layer(key,visible){
   root.children.forEach(obj=>{if(obj.userData.layer===key)obj.visible=visible})
   renderer.shadowMap.needsUpdate=true;request()
 }
 resize(true)
 return {view,resize,zoom,focus,select,request,night,layer,
   carPark(){
    isFlat=false
    const to=getPose(526,1714,Math.max(185,W/H*174),-32,55,-12)
    if(W>650){to.x-=to.span*135/W;to.z-=to.span*122/W}
    else to.y-=to.span*.57
    fly(to)
   },
   flat(home){
    isFlat=!isFlat
    if(home)fly(isFlat?getPose(432,1095,Math.max(430,1110*W/H),0,89.98):preset('overview'),570)
    else fly({...pose,yaw:isFlat?0:51,pitch:isFlat?89.98:44},570)
   },
   align(){fly({...pose,yaw:0},530)},
   move(u,v){fly({...pose,x:X(u),z:Z(v),y:elevation(u,v)+8,span:Math.min(pose.span,280)})},
   attachPlay(factory){activities=factory(scene,request);return activities},
   startFree(leaves,update){
    transition=null;frontDepth=0;pointers.clear();drag=null
    world??=createWalkWorld(root)
    world.setLeaves(leaves)
    culling??=roamRenderer(root)
    updateWalk=update;armTime=0;slowFrames=0;scale=1
    positionDot.visible=false;free=true;lookX=lookY=0;fov=68
    resize()
    return world
   },
   studyHit(u,v){return study?.hit(u,v)??-1},
   endFree(){
    if(student)student.root.visible=false
    culling.restore();updateFurniture(scene);spray(scene);updateWalk=null
    free=false;eye=null;fov=65;lookX=lookY=0;resize()
   },
   stopHike(){eye=null;lookX=lookY=0;fov=65;positionDot.visible=false;request()},
   hike(route,t,firstPerson=false){
    if(route==='passage'){
     const {point:[u,v],height,yaw,eye:along}=passageWalk(t)
     eye=firstPerson?{...along,x:X(u),z:Z(v)}:null
     positionDot.position.set(X(u),height+.94,Z(v))
     positionDot.scale.setScalar(.38);positionDot.visible=!eye;isFlat=false
     fly({x:X(u),z:Z(v),y:height+1.4,span:34,yaw,pitch:42},0);return
    }
    if(route==='gymup'||route==='gymdown'){
     const {u,v,y,span,yaw,pitch}=gymDrive(route==='gymdown'?1-t:t)
     positionDot.position.set(X(u),y+1.25,Z(v))
     positionDot.scale.setScalar(.7);positionDot.visible=true;isFlat=false
     fly({x:X(u),z:Z(v),y:y+2,span,yaw,pitch},0);return
    }
    if(route==='bends'){
     const {u,v,y}=slopeWalk(t)
     positionDot.position.set(X(u),y+1.55,Z(v))
     positionDot.scale.setScalar(.6);positionDot.visible=true;isFlat=false
     fly({x:X(u),z:Z(v),y:y+2,span:119-25*Math.sin(Math.PI*t),yaw:24,pitch:40},0);return
    }
    const line=route==='shortcut'?shortcut:route==='approach'?approach:stairs,n=line.length-1,j=Math.min(n-1,Math.floor(t*n)),r=t*n-j
    const [x,y]=line[j],[u,v]=line[j+1]
    const px=x+(u-x)*r,py=y+(v-y)*r
    positionDot.scale.setScalar(route==='shortcut'?.43:1)
    positionDot.position.copy(vec(px,py,2.05))
    if(route==='shortcut'){
      const pose=getPose(px,py,72,52,34,0)
      pose.y=stairLink(j,r,true)+1.35
      positionDot.position.y=pose.y+.35;positionDot.visible=true;isFlat=false;fly(pose,0);return
    }
    if(route==='stairs')positionDot.position.x-=3.05
    positionDot.visible=true
    isFlat=false;fly(getPose(px,py,route==='stairs'?110:140,route==='approach'?-13:route==='stairs'?29:16,32,2),0)
   }
 }
}
