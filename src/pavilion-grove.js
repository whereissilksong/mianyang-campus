import * as T from 'three'
import {shape,texture,plane} from './shapes.js'
import {unit} from './places.js'

// DYeES6RfvttcW9EY, viewed through both doors of 子云亭. The tall broadleaf
// trees have open forks, pale lower trunks near the walk and dense crowns.
// Heights and centres are visual estimates. Keep stems clear of the paths
// and pavilion, but allow high branches to meet over the walkway and roof.
const trees=[
 // Behind the pavilion and beside the western stones.
 [479,1152,13,4.9],[496,1168,18.7,6],[509,1173,11.5,4.6],
 [522,1153,17,5.7],[537,1155,18.2,6.1],[529,1169,12.2,4.7],
 [562,1169,14.6,5.5],[575,1158,17.4,5.7],[588,1155,10.1,4],
 [489,1183,12.9,5.3],[495,1197,17.7,6.7],[508,1198,15.3,5.6],
 [516,1187,11.7,4.7],[503,1204,5.1,2.5],
 // Beyond the big rockery and along the eastern path.
 [573,1195,17.5,6.2],[570,1208,12.8,4.8],[556,1221,6.8,3.1],
 [595,1178,14.1,5.1],[598,1194,18.9,6.3],[590,1209,15.4,5.6],
 [600,1226,13,4.3],[584,1223,19,6.4],[574,1238,11.9,4.7],
 [588,1245,15.5,5.5],[597,1261,13.7,4.7],[578,1264,17,5.4],
 // The nearest trees form paired trunks either side of the entrance.
 [489,1229,15.3,5.4],[499,1241,5.5,2.8],[499,1226,20.5,4.7],
 [544,1242,20.6,5.1],[554,1249,19,5.6],[561,1265,13.6,5],
 [543,1261,16.6,5.3],[478,1258,17.9,5.5],[490,1266,8.4,3.6],
 [506,1268,4.6,2.4],[513,1238,4,2.1],[548,1220,3.7,2.1],
 [507,1237,3.1,2.1],[537,1231,20.9,4.8],[554,1171,15.8,5.4],
 [515,1229,20,5.6],[513,1266,18,6.2],[530,1160,18,5.8],
 [501,1196,18.2,6.2],[573,1228,17.5,5.6],[514,1193,18.5,6.4]
]
const palette=[
 ['#16482f','#24613a','#357c47','#56994e','#7eaa4e'],
 ['#23452b','#365e36','#4a7739','#719a40','#98ad48'],
 ['#173f36','#285d46','#378051','#54944e','#7aa94c']
]
// Allocate open ground to the largest trees first. Reserve the banks
// of all three rockeries and a metre of clearance beside each path.
function forest(clearance){
 let state=406
 const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 const grove=trees.filter(([u,v])=>clearance(u,v)>=2).map(([u,v,h,r])=>
  h>=10?[u,v,h*1.53,r*1.44]:[u,v,h*1.25,r*1.26])
 const sites=[]
 for(let v=1146;v<1273;v+=3.8)for(let u=474;u<604;u+=3.8){
  const x=u+random()*3.2,z=v+random()*3.2
  if(clearance(x,z)<2.26||Math.hypot(x-558,z-1206)<12||
    Math.hypot(x-502,z-1183)<8.5||Math.hypot(x-569,z-1251)<10)continue
  sites.push([x,z,random()])
 }
 sites.sort((a,b)=>a[2]-b[2])
 for(const [spacing,minH,maxH,r,limit] of [[11.5,24,33,7.5,75],[8,11,19,4.2,121],[5.4,4.8,9,2.7,168]]){
  for(const [x,z] of sites){
   if(grove.length>=limit)break
   if(grove.some(([u,v])=>(x-u)**2+(z-v)**2<spacing*spacing))continue
   grove.push([x,z,minH+(maxH-minH)*random(),r*(.89+.32*random())])
  }
 }
 return grove
}
const up=new T.Vector3(0,-1,0)
// The pedestal has a wide end at +Y. Aim that end toward the branch base.
function limb(g,a,b,w,color,form='pedestal'){
 const axis=b.clone().sub(a),length=axis.length()
 const pose=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(up,axis.normalize()))
 pose.setPosition(a.clone().lerp(b,.5)).premultiply(g)
 shape(pose,form,color,0,0,0,w,length+.06,w,0,'leaves')
}
function evergreen(g,h,r,i,rnd){
 const tone=palette[i%palette.length],bark=['#59453b','#553f31','#68503d'][i%3]
 const high=h>20,w=.24+h*.039,y=h*(high ? .28 : .34),lean=(rnd()-.5)*r*.32
 const foot=new T.Vector3(0,-.12,0),fork=new T.Vector3(lean,y,.23)
 const white=h>10&&i%3!==1
 limb(g,foot,fork,w,bark)
 if(white)limb(g,foot,fork.clone().lerp(foot,1-1.3/y),w*1.021,'#e0dfce','cylinder')
 const apex=new T.Vector3(-lean*.74,h*.78,-.13)
 limb(g,fork,apex,.66*w,bark)
 if(high&&i%2===0){
  const lower=new T.Vector3(1.37,h*.24,.92),outer=new T.Vector3(2.72,h*.51,.36)
  limb(g,foot,lower,w*.77,bark)
  limb(g,lower,outer,w*.55,bark)
  limb(g,outer,apex,w*.35,bark)
  if(white)limb(g,foot,lower.clone().lerp(foot,1-1.29/lower.y),w*.79,'#e0dfce','cylinder')
 }
 if(high){
  // Wide secondary branches give the mature trees a lower canopy.
  for(let j=0;j<3;j++){
   const a=j*2.11+rnd()*.48,dx=Math.cos(a),dz=Math.sin(a),R=r*(.66+rnd()*.32)
   const start=foot.clone().lerp(fork,.57+j*.19),H=7.3+j*1.95+rnd()*1.2
   const b=new T.Vector3(dx*R*.48,H-1.4,dz*R*.48)
   const c=new T.Vector3(dx*R,H,dz*R)
   limb(g,start,b,w*.39,bark)
   limb(g,b,c,w*.26,bark)
   shape(g,'crown',tone[0],c.x,H,c.z,r*.86,3.55,r*.99,j*65,'grove',18)
   shape(g,'shrub',tone[1],c.x+dz*1.5,H+.67,c.z-dx*1.5,r*.72,3.24,r*.83,j*72,'grove')
   shape(g,'shrub',tone[2],c.x-dz*1.7,H+1.13,c.z+dx*1.7,r*.78,2.81,r*.7,j*96,'grove')
  }
 }
 // Lower, irregular spreading limbs carry the darker skirt of the crown.
 // Fork once more before the outer, brighter leaf clusters.
 for(let j=0;j<6;j++){
  const a=j*2.4+rnd()*.43,dx=Math.cos(a),dz=Math.sin(a)
  const t=j/6,R=r*(.76-.35*t),H=h*((high ? .52+.42*t : .56+.36*t)+.054*rnd())
  const stem=j<2?foot.clone().lerp(fork,.68+j*.18):fork.clone().lerp(apex,t*.8)
  const elbow=new T.Vector3(dx*R*.53,H-h*.13,dz*R*.53)
  const crown=new T.Vector3(dx*R,H,dz*R)
  limb(g,stem,elbow,w*(.55-.25*t),bark)
  limb(g,elbow,crown,w*(.34-.14*t),bark)
  const s=r*(.91+.29*rnd()),height=s*(.69+.23*rnd())
  shape(g,'crown',tone[j>>1],crown.x,H,crown.z,s,height,s*.99,j*42,'grove',rnd()*18)
  shape(g,'shrub',tone[2+(j>>1)],crown.x*.88-dz*s*.18,H+height*.24,crown.z*.89+dx*s*.16,s*.83,height*.84,s*.93,j*57,'grove')
  shape(g,'shrub',tone[1+(j>>1)],crown.x*.93+dz*s*.24,H-height*.11,crown.z*.96-dx*s*.23,s*.78,height*.75,s*.77,j*31,'grove')
 }
 shape(g,'crown',tone[3],apex.x,h*.874,apex.z,r*1.32,h*.27,r*1.25,25,'grove')
 shape(g,'shrub',tone[4],apex.x+r*.16,h*.928,apex.z,r*.92,h*.19,r*.86,3,'grove')
}

// Fine dappled light on the path is visible even when the walkthrough
// disables real-time shadow maps. The single overlay follows the tree layer.
function shade(frame,grove,rnd){
 const map=texture(1024,1024,(c,w,h)=>{
  c.scale(w/138,h/147)
  c.translate(-470,-1136)
  for(const [u,v,H,R] of grove){
   const x=u+H*.31,z=v-H*.2,r=R*1.24/unit
   const wash=c.createRadialGradient?.(x,z,r*.08,x,z,r*1.37)
   if(wash){
    wash.addColorStop(0,'#172f40a8')
    wash.addColorStop(.62,'#172f4065')
    wash.addColorStop(1,'#172f4000')
    c.fillStyle=wash
    c.fillRect(x-r*1.4,z-r*1.4,2.8*r,2.8*r)
   }
   for(let j=0;j<32;j++){
    const a=6.283*rnd(),d=r*Math.sqrt(rnd())*1.15
    c.beginPath()
    c.arc(x+d*Math.cos(a),z+d*Math.sin(a),r*(.055+rnd()*.19),0,6.284)
    c.fillStyle='#18344135';c.fill()
   }
  }
  // Broken shafts of light through the continuous upper canopy.
  c.globalCompositeOperation='destination-out'
  for(let i=0;i<450;i++){
   const x=470+138*rnd(),z=1136+147*rnd()
   for(let j=0;j<15;j++){
    const a=rnd()*6.283,d=rnd()*4.65
    c.beginPath()
    c.arc(x+d*Math.cos(a),z+d*Math.sin(a),.13+rnd()*.94,0,6.284)
    c.fillStyle='#ffffff52';c.fill()
   }
  }
 })
 const mesh=plane(frame(539,1209.5),map,0,.064,0,138*unit,147*unit,0,true)
 mesh.material.opacity=.56
 mesh.material.alphaTest=.008
 mesh.material.depthWrite=false
 mesh.renderOrder=1
 mesh.receiveShadow=false
 mesh.userData.layer='leaves'
 mesh.userData.noWalk=true
 mesh.name='pavilionShade'
}
export function pavilionGrove(frame,clearance,shrub){
 let seed=714
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const grove=forest(clearance)
 for(const [i,[u,v,h,r]] of grove.entries()){
  evergreen(frame(u,v,360*rnd()),h,r,i,rnd)
  for(let j=0;j<(h>20?9:3);j++){
   const a=j*.698
   shrub(u+3*Math.cos(a),v+3*Math.sin(a),1.4+rnd(),i%4===0?'#764454':j%2?'#63933e':'#4d7f42')
  }
 }
 shade(frame,grove,rnd)
}
