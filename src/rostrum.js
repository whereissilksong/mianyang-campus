import * as T from 'three'
import {box,shape,root,anchor,sign,texture,round} from './shapes.js'
import {unit,rad} from './places.js'

// The two stadiums share a lectern but have different elevations and axes.
const brass='#d9af65',burgundy='#8e2b27',walnut='#773529',dark='#502721'
const paint=new T.MeshBasicMaterial({color:'#a72f1e'})
const disc=new T.CircleGeometry(.388,80)
export const speakerStarts={}

// Use the same original school badge as the masthead. Reconstruct the
// clipped rim before fitting to the circular face of the metal medallion.
export function loadSchoolSeal(url,request){
 const img=new Image()
 img.onload=()=>{
  paint.map=texture(512,512,(c,w,h)=>{
   c.fillStyle='#9e301e';c.fillRect(0,0,w,h)
   c.scale(w/466.5,h/466.5)
   c.beginPath();c.arc(233.25,233.25,227,0,2*Math.PI)
   c.clip();c.drawImage(img,0,0,474,474)
  })
  paint.color.set(0xffffff);paint.needsUpdate=true
  request()
 }
 img.src=url
}
function microphone(g,s){
 const x=.55*s
 round(g,'#24262b',x,1.153,.16,.127,.056)
 const path=new T.CatmullRomCurve3([
  new T.Vector3(x,1.17,.16),new T.Vector3(x,1.33,.16),
  new T.Vector3(.51*s,1.41,.09),new T.Vector3(.38*s,1.47,-.11)
 ])
 const stem=new T.Mesh(new T.TubeGeometry(path,12,.012,7,false),new T.MeshLambertMaterial({color:'#272b33'}))
 stem.applyMatrix4(g);stem.userData.noWalk=true;root.add(stem)
 const tip=anchor(.38*s,1.47,-.11,-s*33,g)
 shape(tip,'ball','#24242c',0,.011,-.05,.057,.057,.139,0,'body',0,15)
 shape(tip,'cylinder','#bf4c39',0,.001,-.008,.049,.013,.049,0,'body',0,105)
}
function lectern(g){
 box(g,dark,0,.048,0,1.62,.096,.79)
 box(g,brass,0,.103,0,1.53,.022,.76)
 box(g,walnut,0,.545,0,1.42,.875,.62)
 box(g,burgundy,0,.583,.317,1.27,.92,.04)
 box(g,dark,0,1.034,0,1.75,.085,.859)
 box(g,brass,0,1.077,0,1.762,.018,.865)
 box(g,walnut,0,1.108,0,1.78,.058,.875)
 for(const s of [-1,1]){
  box(g,brass,s*.595,.555,.343,.012,.84,.014)
  for(let j=0;j<3;j++)box(g,dark,s*(.632+j*.033),.558,.345,.021,.88,.048)
  box(g,'#fff5db',s*.131,1.142,-.017,.26,.01,.329)
  for(let j=0;j<10;j++)box(g,'#8a8074',s*.131,1.148,.1-j*.023,j%4?.211:.164,.002,.003)
  microphone(g,s)
 }
 shape(g,'cylinder',dark,0,.545,.353,.83,.044,.83,0,'body',0,90)
 shape(g,'cylinder',brass,0,.545,.377,.806,.014,.806,0,'body',0,90)
 const seal=new T.Mesh(disc,paint)
 seal.position.set(0,.545,.386);seal.applyMatrix4(g)
 seal.name='四川省绵阳中学校徽';seal.userData.noWalk=true;root.add(seal)
}

// The stage replaces part of the concrete tiers. Local +z points to the pitch.
// Eight shallow steps on either side lead up to a level speaking area. The
// rear flight continues from that same landing to the upper concourse.
export function rostrum(g,main,front,back,gallery,top,slab){
 const level=gallery+(top-gallery)*.4
 const width=5.56,base=2.8,landing=.36,rear=-2.42
 const stone='#e1d5c5',trim='#f5ede0'
 function platform(x,w,z0,z1,y,color){
  const z=(z0+z1)/2,d=z0-z1
  box(g,color,x,(gallery+y)/2,z,w,y-gallery,d)
  slab.face(g,color,x,y,z,w,d)
  box(g,trim,x,y-.025,z0+.006,w,.049,.014)
 }
 function stairs(x,w,z0,z1,start,end,n){
  const step=(z0-z1)/n
  for(let i=0;i<n;i++)platform(x,w,z0-i*step,z0-(i+1)*step,start+(end-start)*(i+1)/n,stone)
 }
 for(const s of [-1,1]){
  const x=s*(width+base)/4,w=(width-base)/2
  stairs(x,w,front,landing,gallery,level,8)
  platform(x,w,landing,rear,level,stone)
 }
 stairs(0,width,rear,back,level,top,12)
 platform(0,base,2.19,rear,level,'#cfbeab')
 const stage=anchor(0,level,0,0,g)
 // Red stone skirting, bronze reveals and a narrow runner under the lectern.
 box(stage,'#834237',0,-.76,2.205,base,1.36,.043)
 for(const y of [-1.31,-.19])box(stage,brass,0,y,2.23,2.74,.022,.014)
 for(const s of [-1,1]){
  box(stage,'#a5523f',s*1.31,-.75,2.234,.14,1.33,.021)
  box(stage,brass,s*1.18,-.75,2.235,.017,1.12,.015)
 }
 box(stage,trim,0,-.054,2.205,base,.1,.15)
 box(stage,'#9b3632',0,.009,.28,2.39,.018,3.69)
 for(const s of [-1,1])box(stage,brass,s*1.145,.02,.28,.012,.005,3.65)
 lectern(anchor(0,.018,1.39,0,stage))

 // This fascia sits against the outside of the existing gallery rail.
 // It never extends into the running lanes or across the stair approaches.
 const rail=main?4.295:6.07
 box(g,dark,0,gallery+.585,rail+.167,5.92,1.035,.12)
 sign(g,'四川省绵阳中学',0,gallery+.59,rail+.234,5.7,.818,'#fff0c5','#872823','KaiTi')
 for(const s of [-1,1]){
  box(g,brass,0,gallery+.586+s*.461,rail+.236,5.86,.031,.028)
  box(g,brass,s*2.91,gallery+.586,rail+.236,.03,.922,.028)
 }
 const e=stage.elements,p=new T.Vector3(0,.018,.18).applyMatrix4(stage)
 const id=main?'stand1':'stand2'
 speakerStarts[id]={id:'speaker-'+id,u:p.x/unit+432,v:p.z/unit+1025,y:p.y,
  yaw:Math.atan2(-e[8],-e[10])/rad,pitch:-12}
 return width
}
