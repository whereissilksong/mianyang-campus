import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {round,box,root,texture,plane} from './shapes.js'

const navy='#213450',cream='#fff7e1',black='#101b2b',gold='#d49644',steel='#869bb0'
const TAU=2*Math.PI,red='#d34938'
const angle=53*Math.PI/180,axisZ=.70,eyeY=1.58
const pivot=eyeY+axisZ*Math.tan(angle)
const at=(g,x,y,z,rx=0)=>new T.Matrix4().makeRotationX(rx).setPosition(x,y,z).premultiply(g)


// Pack detail geometry into just two indexed draw calls, one for enamel
// and metal, one for optical reflections and night-vision indicator lights.
function detailing(g){
 const painted=[],lit=[]
 function add(frame,geo,color,light=false){
  geo.applyMatrix4(frame)
  const p=geo.attributes.position,c=new T.Color(color)
  const rgb=new T.BufferAttribute(new Float32Array(p.count*3),3)
  for(let i=0;i<p.count;i++)rgb.setXYZ(i,c.r,c.g,c.b)
  geo.setAttribute('color',rgb)
  ;(light?lit:painted).push(geo)
 }
 function cyl(f,c,y,r,h,x=0,z=0,rTop=r,n=r<.04?10:r<.12?18:32,light=false){
  add(f,new T.CylinderGeometry(rTop,r,h,n).translate(x,y,z),c,light)
 }
 function bar(f,c,x,y,z,w,h,d,light=false){
  add(f,new T.BoxGeometry(w,h,d).translate(x,y,z),c,light)
 }
 function rim(f,c,y,inner,outer,start=0,len=TAU,light=false){
  add(f,new T.RingGeometry(inner,outer,Math.ceil(48*len/TAU),1,start,len).rotateX(-Math.PI/2).translate(0,y,0),c,light)
 }
 function bolts(f,y,r,num,size=.011){
  for(let i=0;i<num;i++){
   const a=i*TAU/num
   cyl(f,'#ced5d8',y,size,.012,r*Math.sin(a),r*Math.cos(a),size,6)
  }
 }
 function lens(f,y,r){
  // Multicoating tint, broad reflected light at the curved edge and two
  // highlights from the slit in the dome. The eye lens is seen up close.
  y+=.002
  const disk=new T.RingGeometry(0,r,48,r>.04?10:4).rotateX(-Math.PI/2)
  const p=disk.attributes.position,colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
  for(let i=0;i<p.count;i++){
   const x=p.getX(i)/r,z=p.getZ(i)/r,d=Math.hypot(x,z)
   const lobe=Math.exp(-((x-.25)**2*2+(z+.74)**2*9))
   const rim=Math.exp(-((d-.90)**2)*74)
   const glow=Math.exp(-((x+.28)**2*1.8+(z-.55)**2*6))
   colors.setXYZ(i,.004+.094*glow+.029*lobe,.012+.26*lobe+.07*rim,.046+.39*lobe+.181*glow+.097*rim)
  }
  disk.setAttribute('color',colors)
  disk.translate(0,y,0).applyMatrix4(f);lit.push(disk)
  rim(f,'#57c9d4',y+.001,r*.843,r*.897,.28,1.68,true)
  rim(f,'#dafbff',y+.002,r*.856,r*.886,.51,.85,true)
  rim(f,'#8d75c7',y+.001,r*.769,r*.815,3.48,1.33,true)
  cyl(f,'#84cbe7',y+.002,r*.109,.0015,r*.383,-r*.435,r*.109,16,true)
  cyl(f,'#ecfeff',y+.003,r*.073,.0015,r*.412,-r*.447,r*.073,14,true)
  cyl(f,'#8ae8ff',y+.002,r*.029,.0015,r*.243,-r*.314,r*.029,8,true)
 }
 function build(){
  for(const batch of [painted,lit]){
   const geo=mergeGeometries(batch)
   const mat=batch===lit?new T.MeshBasicMaterial({vertexColors:true}):
    new T.MeshPhongMaterial({vertexColors:true,specular:0x5d7182,shininess:45,emissive:0x06070a})
   const m=new T.Mesh(geo,mat)
   m.userData.noWalk=true;m.userData.clipForeground=true
   m.name=batch===lit?'镜面与导星灯':'天文台主镜 · 锁紧环与调焦机构'
   m.applyMatrix4(g);root.add(m)
  }
 }
 return {bar,cyl,rim,bolts,lens,build}
}

// The horizontal eyecup meets the sloping optical tube in a star diagonal.
// Keep the solid parts simple, so walking tests need no per-bolt collisions.
export function telescope(g){
 const tube=at(g,0,pivot,0,angle-Math.PI/2)
 const eye=at(g,0,eyeY,axisZ,Math.PI/2)
 round(g,navy,0,.044,0,1.18,.088)
 round(g,steel,0,.113,0,.982,.052)
 round(g,cream,0,.615,0,.692,.97)
 round(g,navy,0,1.153,0,.902,.19)
 round(g,cream,0,1.32,0,1.115,.154)
 for(const s of [-1,1])box(g,navy,s*.459,(1.35+pivot)/2,0,.155,pivot-1.35,.416)
 round(tube,cream,0,.496,0,.646,2.056)
 round(tube,navy,0,-.818,0,.149,.60)
 round(eye,black,0,.116,0,.139,.338)
 const {bar,cyl,rim,bolts,lens,build}=detailing(g)
 const mount=new T.Matrix4(),optic=at(mount,0,pivot,0,angle-Math.PI/2)
 const port=at(mount,0,eyeY,axisZ,Math.PI/2)
 // Isolated pier with levelling bolts and a graduated yaw bearing.
 bolts(mount,.093,.54,10,.022)
 cyl(mount,navy,.184,.413,.086,0,0,.379)
 cyl(mount,gold,.238,.364,.025)
 cyl(mount,steel,1.01,.372,.125,0,0,.427)
 cyl(mount,black,1.09,.459,.052)
 cyl(mount,gold,1.14,.457,.02)
 cyl(mount,black,1.22,.469,.064)
 cyl(mount,navy,1.388,.567,.054)
 bolts(mount,1.42,.503,10,.014)
 for(let i=0;i<60;i++){
  const a=new T.Matrix4().makeRotationY(i*TAU/60)
  bar(a,i%5?steel:cream,0,1.217,.467,.012,i%5?.021:.042,.009)
 }
 for(let i=0;i<8;i++){
  const a=new T.Matrix4().makeRotationY(i*TAU/8)
  bar(a,steel,0,.619,.338,.061,.742,.036)
  bar(a,navy,0,.616,.354,.024,.673,.011)
 }
 // Twin fork, clutched elevation bearings and hand wheels.
 for(const s of [-1,1]){
  const x=s*.459
  bar(mount,cream,x,1.944,0,.174,1.053,.364)
  bar(mount,navy,x,1.968,0,.192,.87,.216)
  bar(mount,gold,x,1.934,-.208,.123,.018,.012)
  bar(mount,steel,x,1.455,0,.202,.084,.438)
  bar(mount,navy,x,1.503,0,.19,.022,.425)
  const pin=new T.Matrix4().makeRotationZ(-s*Math.PI/2).setPosition(0,pivot,0)
  cyl(pin,black,.389,.133,.139)
  cyl(pin,navy,.467,.246,.176)
  cyl(pin,cream,.568,.224,.029)
  cyl(pin,navy,.587,.193,.013)
  cyl(pin,gold,.601,.131,.018)
  cyl(pin,black,.618,.107,.022)
  cyl(pin,steel,.634,.062,.016)
  cyl(pin,navy,.646,.037,.016)
  bolts(pin,.597,.165,8)
  for(let i=0;i<24;i++){
   const a=pin.clone().multiply(new T.Matrix4().makeRotationY(i*TAU/24))
   bar(a,i%3?steel:cream,0,.634,.094,.008,.015,i%3?.013:.029)
  }
  // Tubular handles provide a grip on each arm.
  bar(mount,steel,x,1.992,.298,.048,.386,.045)
  for(const y of [1.813,2.171])bar(mount,navy,x,y,.249,.059,.055,.127)
  bar(mount,black,x,1.992,.298,.058,.235,.056)
 }
 // Rear mirror cell, brass rails, trunnion cradle and front dew shield.
 cyl(optic,navy,-.48,.224,.164,0,0,.349)
 cyl(optic,black,-.557,.239,.031)
 cyl(optic,gold,-.587,.191,.029)
 cyl(optic,navy,-.385,.353,.094)
 cyl(optic,steel,-.316,.349,.04)
 cyl(optic,navy,-.269,.341,.062)
 cyl(optic,gold,-.223,.337,.025)
 cyl(optic,navy,.018,.343,.181)
 cyl(optic,steel,.134,.337,.032)
 cyl(optic,navy,.585,.343,.091)
 cyl(optic,gold,.645,.332,.012)
 for(const s of [-1,1]){
  const a=optic.clone().multiply(new T.Matrix4().makeRotationY(2.42*s))
  bar(a,steel,0,.471,.329,.066,1.65,.039)
  bar(a,navy,0,.471,.353,.04,1.49,.016)
  for(const y of [-.297,.063,.55,1.26])bar(a,gold,0,y,.358,.068,.031,.02)
 }
 cyl(optic,navy,1.205,.338,.092)
 cyl(optic,cream,1.367,.37,.267)
 cyl(optic,steel,1.26,.378,.033)
 cyl(optic,gold,1.462,.374,.019)
 cyl(optic,navy,1.532,.384,.097)
 cyl(optic,black,1.588,.346,.021)
 bolts(optic,1.584,.364,12,.009)
 lens(optic,1.598,.319)
 cyl(optic,black,1.633,.098,.065)
 cyl(optic,steel,1.67,.077,.014)
 cyl(optic,navy,1.685,.065,.018)
 // Offset guide scope sits above the OTA, clear of the trunnions.
 const finder=at(optic,-.137,0,.449)
 for(const y of [-.135,.333]){
  bar(finder,navy,0,y,-.089,.066,.082,.137)
  cyl(finder,navy,y,.086,.068)
  cyl(finder,gold,y+.036,.083,.011)
 }
 cyl(finder,cream,.039,.069,.925)
 cyl(finder,black,-.507,.039,.18)
 cyl(finder,gold,-.528,.047,.021)
 cyl(finder,navy,-.593,.048,.047)
 cyl(finder,navy,.523,.092,.143)
 cyl(finder,gold,.577,.094,.01)
 lens(finder,.594,.079)
 lens(at(finder,0,-.616,0,Math.PI),0,.033)
 // Rack focuser with knurled fine adjustment, prism and horizontal exit.
 cyl(optic,steel,-.708,.094,.226)
 cyl(optic,black,-.793,.106,.041)
 cyl(optic,navy,-.927,.089,.117)
 for(let j=0;j<5;j++)cyl(optic,black,-.643-j*.026,.097,.008)
 for(const s of [-1,1]){
  const focus=at(optic,0,-.86,0).multiply(new T.Matrix4().makeRotationZ(-s*Math.PI/2))
  cyl(focus,steel,.116,.025,.128)
  cyl(focus,black,.169,.066,.066)
  cyl(focus,gold,.183,.069,.013)
  for(let j=0;j<12;j++){
   const f=focus.clone().multiply(new T.Matrix4().makeRotationY(j*TAU/12))
   bar(f,steel,0,.158,.066,.008,.034,.006)
  }
  cyl(focus,s>0?gold:navy,.208,.042,.022)
  cyl(focus,steel,.219,.019,.007)
 }
 bar(port,navy,0,-.024,0,.195,.213,.197)
 cyl(port,steel,.09,.093,.036)
 cyl(port,black,.147,.081,.084)
 cyl(port,gold,.193,.083,.018)
 cyl(port,navy,.222,.086,.044)
 cyl(port,steel,.241,.088,.009)
 cyl(port,black,.262,.096,.041)
 cyl(port,'#384559',.284,.089,.01)
 cyl(port,black,.291,.073,.009)
 lens(port,.297,.054)
 // Red-filtered hand controller hung from the observer's left fork.
 const pad=at(mount,-.459,1.968,.362,-.053)
 bar(pad,black,0,0,-.062,.141,.169,.062)
 bar(pad,navy,0,0,0,.258,.408,.081)
 bar(pad,steel,0,0,.04,.231,.382,.012)
 bar(pad,black,0,0,.048,.224,.37,.011)
 const front=at(pad,0,0,0,Math.PI/2)
 for(let j=0;j<8;j++){
  const x=(j%4-1.5)*.047,z=j<4?.06:.113
  cyl(front,j===7?red:steel,.061,.017,.019,x,z)
  cyl(front,j===7?'#ff5949':navy,.071,.012,.004,x,z,.012,12,j===7)
 }
 for(let i=-1;i<=1;i++)bar(pad,i===0?red:'#803539',i*.049,-.157,.056,.03,.008,.005,true)
 build()
 controller(g.clone().multiply(pad))
}

function controller(frame){
 const map=texture(512,328,(c,w,h)=>{
  c.fillStyle='#330f20';c.fillRect(0,0,w,h)
  c.fillStyle='#fe9d78';c.font='bold 49px Microsoft YaHei,sans-serif'
  c.fillText('仰 角',28,74)
  c.font='bold 124px Consolas,monospace';c.fillText('53°',273,171)
  c.fillStyle='#973f3b';c.fillRect(28,226,456,4)
  c.fillStyle='#ff7764';c.font='bold 41px Microsoft YaHei,sans-serif'
  c.fillText('MZ   /   主镜控制',28,296)
  c.strokeStyle='#ff7764';c.lineWidth=5;c.beginPath()
  c.moveTo(31,191);c.lineTo(91,166);c.lineTo(136,185);c.lineTo(213,99);c.stroke()
  for(const [x,y] of [[31,191],[91,166],[136,185],[213,99]])c.fillRect(x-9,y-9,18,18)
 })
 const screen=plane(frame,map,0,.081,.055,.194,.124)
 screen.material.dispose()
 screen.material=new T.MeshBasicMaterial({map})
 screen.userData.noWalk=true
}
