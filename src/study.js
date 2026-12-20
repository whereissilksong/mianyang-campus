import * as T from 'three'
import {books} from './exercises.js'
import {drawCover,drawSheet,optionRect} from './study-paper.js'

const blue='#225dcc',pale='#fffaf1',navy='#163372',skin='#ffcf9e',shadow='#e69b71'
const cube=new T.BoxGeometry()
function box(group,c,x,y,z,w,h,d,angle=0){
 const m=new T.Mesh(cube,new T.MeshLambertMaterial({color:c}))
 m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=angle
 group.add(m);return m
}
function page(group,width){
 const canvas=document.createElement('canvas')
 canvas.width=width*2;canvas.height=1092
 const ctx=canvas.getContext('2d')
 ctx.scale(2,2)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=false;map.minFilter=T.LinearFilter
 const mesh=new T.Mesh(new T.PlaneGeometry(width,546),new T.MeshBasicMaterial({map}))
 mesh.position.set(width/2,0,.5);group.add(mesh)
 return {mesh,paint(fn,...args){fn(ctx,...args);map.needsUpdate=true}}
}
function cuff(parent,x,y,z,turn){
 const arm=new T.Group()
 arm.position.set(x,y,z);arm.rotation.set(-.32,0,turn,'ZXY')
 parent.add(arm)
 box(arm,blue,0,-580,0,150,1098,124)
 box(arm,pale,-8,-566,63,75,1061,4)
 box(arm,navy,0,-29,0,136,67,112)
 box(arm,'#83cbff',0,-38,0,138,12,114)
 box(arm,pale,0,-18,0,139,13,115)
}
function leftHand(group){
 const hand=new T.Group()
 group.add(hand)
 cuff(hand,-30,-99,-45,-.56)
 box(hand,shadow,-24,-53,-58,106,129,90,-.19)
 box(hand,skin,-30,-6,-40,84,132,108,-.08)
 box(hand,skin,1,23,24,72,62,40,-.16)
 box(hand,'#ffdfbd',17,26,45,28,33,3,-.16)
 return hand
}
function writingHand(group){
 const hand=new T.Group()
 group.add(hand)
 // The pen tip is the origin of the moving hand. Its barrel continues
 // between the index finger and thumb and projects past the knuckles.
 const pen=new T.Group()
 hand.add(pen)
 pen.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(.73,.46,.51).normalize())
 const barrel=(a,b,l,y,color)=>{
  const m=new T.Mesh(new T.CylinderGeometry(a,b,l,10),new T.MeshLambertMaterial({color}))
  m.position.y=y;pen.add(m)
 }
 barrel(3,1,10,5,'#1a2844');barrel(9,3,25,22,'#c2d0da')
 barrel(11,10,84,76,'#192643')
 for(let i=0;i<6;i++)barrel(11.6,11.6,2,i*8+42,'#394765')
 barrel(10.4,10.4,171,201,'#1946aa')
 barrel(11,11,8,118,'#d9e4ec')
 barrel(11.5,11.5,44,281,'#162952')
 barrel(11.6,11.6,5,299,'#c4d6e6')
 barrel(8.6,8.6,11,308,'#3975df')
 box(pen,'#b1cae0',0,255,12,6,68,5)
 cuff(hand,192,-98,84,.61)
 box(hand,shadow,145,-45,78,114,117,93,.39)
 box(hand,skin,132,7,75,134,115,94,.31)
 box(hand,'#f7b883',85,-24,51,60,79,54,.47)
 box(hand,skin,114,63,87,94,48,57,.11)
 box(hand,skin,66,54,74,50,49,43,.37)
 box(hand,skin,89,9,96,58,88,61,.66)
 box(hand,'#ffdebb',77,22,128,37,32,4,.66)
 return hand
}
export function createStudy(){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-800,800,500,-500,1,4000)
 cam.position.z=1600
 const light=new T.DirectionalLight('#fff5df',2.15)
 light.position.set(-370,760,860)
 scene.add(light,new T.HemisphereLight('#fff','#cedeef',1.86))
 const rig=new T.Group(),left=new T.Group(),right=new T.Group()
 scene.add(rig);rig.add(left,right);left.position.x=-301
 left.rotation.y=.115;right.rotation.y=-.044
 const covers=[]
 for(const [g,w] of [[left,300],[right,550]]){
  covers.push(box(g,navy,w/2,-4,-28,w+16,566,10))
  for(let j=0;j<4;j++)box(g,j%2?'#fff9e9':'#ded7c5',w/2,-3+j,-21+j*6,w+5-j,550,6)
 }
 const cover=page(left,300),sheet=page(right,550)
 const clip=new T.Group()
 right.add(clip)
 box(clip,'#4b586d',275,272,4,126,22,6)
 box(clip,'#c3d2de',275,276,8,116,16,4)
 box(clip,'#7f8da0',275,290,3,61,18,6)
 box(clip,'#3c4553',275,292,7,44,7,3)
 const thumb=leftHand(rig),hand=writingHand(right)
 const ray=new T.Raycaster(),point=new T.Vector2()
 let lastExam,lastBook=-1,lastPage=-1,lastPick,opened=0,writing=0,turn=0
 function draw(renderer,w,h,state,now){
  const {book,page,pick,phase,speed}=state,b=state.exam||books[book]
  if(state.exam!==lastExam){lastExam=state.exam;lastBook=-1;lastPage=-1;writing=0}
  if(state.opened!==opened){opened=state.opened;writing=0}
  if(book!==lastBook){
   cover.paint(drawCover,b,book)
   covers.forEach(m=>m.material.color.set(b.base))
   clip.visible=book===0
  }
  if(book!==lastBook||page!==lastPage||pick!==lastPick){
   if(book!==lastBook||page!==lastPage){turn=now;writing=0}
   else if(pick!=null)writing=now
   sheet.paint(drawSheet,b,page,pick)
   lastBook=book;lastPage=page;lastPick=pick
  }
  const aspect=w/h,compact=aspect<1.03
  const lift=Math.min(1,Math.max(0,(now-opened)/290)),drop=(1-lift)**3
  const flip=Math.max(0,1-(now-turn)/240)**2
  const t=writing?Math.min(1,(now-writing)/440):1
  const sweep=Math.min(1,t*3,(1-t)*3)
  const bob=Math.sin(phase*2)*Math.min(1,speed/3)
  cam.left=-500*aspect;cam.right=-cam.left;cam.updateProjectionMatrix()
  left.visible=!compact
  // Keep the answer cells between the top controls and the touch bar.
  const center=compact?275:125
  const top=compact?110:88,bottom=compact?(h>740?208:178):h>540?80:58
  const scale=Math.max(.35,Math.min(compact?1.09:1.04,aspect*(compact?1.58:1.01),
    (h-top-bottom)*1000/(h*590)))
  const offset=Math.min(compact?10:80,500-bottom*1000/h-283*scale)
  rig.scale.setScalar(scale)
  rig.position.set(-center*scale,-offset-drop*800+bob*4,0)
  rig.rotation.set(-.24-drop*.55,-.045-flip*.18,.027+flip*.06-drop*.15,'ZXY')
  thumb.position.set(compact?-10:-312,-104,compact?2:38)
  const rect=optionRect(pick??0)
  const k=2*Math.PI*(t-.33)*3
  const x=492+(rect[0]+31-492+19*Math.cos(k))*sweep
  const y=-136+(136+273-rect[1]-30+17*Math.sin(k))*sweep
  hand.position.set(x,y,3+24*(1-sweep))
  hand.rotation.z=-.04+.08*sweep
  // Only clear depth: the sky and campus remain live behind the hands.
  renderer.autoClear=false
  renderer.clearDepth()
  renderer.render(scene,cam)
  renderer.autoClear=true
  return lift<1||flip>0||t<1
 }
 function hit(u,v){
  ray.setFromCamera(point.set(2*u-1,1-2*v),cam)
  const uv=ray.intersectObject(sheet.mesh)[0]?.uv
  if(!uv)return -1
  for(let i=0;i<4;i++){
   const [x,y,w,h]=optionRect(i)
   if(uv.x*550>=x&&uv.x*550<=x+w&&(1-uv.y)*546>=y&&(1-uv.y)*546<=y+h)return i
  }
  return -1
 }
 return {draw,hit}
}
