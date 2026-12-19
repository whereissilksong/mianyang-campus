import * as T from 'three'
import {X,Z,unit} from './places.js'
import {nearest} from './hill.js'
import {root,anchor,shape,round,texture,plane} from './shapes.js'

// Guide coordinates, shared with the adjoining walks. The openings in the
// six-sided pavilion are on a 10° axis, so both paths finish on that line.
const center=[529,1209], terrace=8.9
const frame=(u,v,a=0)=>anchor(X(u),terrace,Z(v),a)
const paths=[
 [8.6,[[531,1283],[531,1275],[523,1256],[523,1242],[526,1226],[528,1214]]],
 [7.5,[[565,1136],[559,1150],[547,1165],[535,1181],[532,1192],[530,1204]]],
 [7.3,[[470,1210],[482,1210],[495,1216],[507,1214],[520,1209]]],
 [7.3,[[608,1164],[595,1164],[584,1169],[567,1182],[553,1185],[539,1197]]],
 [4.6,[[482,1210],[480,1191],[485,1163],[501,1153],[516,1161],[521,1177],[535,1181]]],
 [4.6,[[584,1169],[587,1194],[579,1212],[568,1227],[551,1232],[537,1221]]],
 [4.6,[[482,1210],[478,1230],[487,1246],[505,1254],[523,1256]]]
].map(([width,points])=>{
 const spline=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
 const line=spline.getSpacedPoints(Math.ceil(spline.getLength()/1.5))
 return {width,line}
})

// Keep the through paths outside the park clear, including the two stair landings.
const verges=[
 [[439,1138],[505,1136],6.4],[[505,1136],[565,1136],6.4],[[565,1136],[627,1154],7.4],
 [[490,1282],[531,1282],5.65],[[531,1282],[605,1277],5.65],[[605,1277],[639,1282],5.65],
 [[531,1279],[531,1283],5.6]
]
function clearance(u,v){
 let distance=Math.hypot(u-center[0],v-center[1])-17
 for(const {width,line} of paths)for(const {x,z} of line)
  distance=Math.min(distance,Math.hypot(x-u,z-v)-width/2-1)
 for(const [a,b,w] of verges)distance=Math.min(distance,nearest(u,v,a,b)[1]-w)
 return distance
}

function paving(){
 const map=texture(1380,1470,c=>{
  c.scale(10,10);c.translate(-470,-1136)
  c.fillStyle='#accc80';c.fillRect(470,1136,138,147)
  c.lineCap='round';c.lineJoin='round'
  // Paint each layer across the entire network before drawing the next.
  // This keeps the paths continuous through every fork.
  for(const [extra,tone] of [[2.3,'#93b269'],[1.6,'#f8f3e4'],[.45,'#bdac99'],[0,'#ede4cf']]){
   for(const {line,width} of paths){
    c.strokeStyle=tone;c.lineWidth=width+extra;c.beginPath()
    for(const {x,z} of line)c.lineTo(x,z)
    c.stroke()
   }
  }
  c.lineWidth=.11;c.strokeStyle='#cfc4b1'
  for(const {line,width} of paths)for(let j=2;j<line.length-2;j+=2){
   const {x,z}=line[j],a=line[j-1],b=line[j+1]
   c.save();c.translate(x,z);c.rotate(Math.atan2(b.z-a.z,b.x-a.x))
   c.beginPath();c.moveTo(0,-width/2);c.lineTo(0,width/2);c.stroke()
   c.restore()
  }
  c.translate(...center)
  for(const [radius,color] of [[17,'#fff9e9'],[16.35,'#b79075'],[15.85,'#eae0c9'],[12.1,'#ae8872'],[11.7,'#f6efe2']]){
   c.fillStyle=color;c.beginPath();c.arc(0,0,radius,0,2*Math.PI);c.fill()
  }
  for(let i=0;i<36;i++){
   c.beginPath();c.moveTo(12.1,0);c.lineTo(15.85,0);c.stroke();c.rotate(Math.PI/18)
  }
 })
 plane(frame(539,1209.5),map,0,.052,0,138*unit,147*unit,0,true)
}

// Each group has a dominant stone, lower companion peaks and a spreading
// base. Dimensions are visual estimates in metres. The east group frames a
// small opening between two standing stones, visible from the south walk.
const rocks=[
 [558,1206,29,[
  [-2.1,0,0,2.9,4.25,3.35],[1.5,0,-.5,3.54,5.76,3.52],
  [.08,2.54,-.16,4.3,1.45,2.68],[.67,3.32,-.3,1.4,1.46,1.68],
  [3.27,0,-1.17,2.7,3.74,3.65],[-3.63,0,-.3,2.4,2.34,2.86],
  [-2.39,0,1.51,2.11,1.42,1.79],[3.15,0,1.04,3.47,1.89,2.49],
  [1.3,0,2.15,2.51,.87,1.8],[-1.23,0,-2.1,3.65,1.2,2.11]
 ]],
 [502,1183,-33,[
  [0,0,0,3.5,3.83,3.2],[-2.1,0,-.6,2.2,2.72,2.75],
  [1.82,0,.67,2.35,1.73,2.33],[-1.42,0,1.56,2.69,1.19,1.76],
  [.18,0,-1.51,2.48,1.9,1.88]
 ]],
 [569,1251,-15,[
  [-1.6,0,.38,2.9,1.96,2.14],[.22,0,-.12,3.83,2.62,3.52],
  [2.4,0,.65,2.85,1.66,2.59],[.77,0,1.72,2.96,1.11,1.66]
 ]]
]
function rockeries(){
 const vertices=[],indices=[],colors=[],sides=24
 const levels=[[-.07,.96],[.12,1],[.25,.81],[.42,.77],[.58,.91],[.71,.74],[.84,.82],[.94,.57],[1,.27]]
 const stone=(g,x,y,z,w,h,d,key)=>{
  const color=new T.Color(['#bcb6a7','#c6baaa','#cbc3b5','#b4b1a7'][key%4])
  const start=vertices.length/3
  for(const [j,[t,r]] of levels.entries())for(let i=0;i<sides;i++){
   const phi=i*2*Math.PI/sides,angle=phi+.12*Math.sin(t*6+key)
   const fold=.18*Math.cos(5*angle+key)+.11*Math.cos(9*angle+t*2)+.12*Math.sin(3*phi+key+t*4)
   const radius=r*(1+fold+.052*Math.cos(i*11+j*13+key))
   const v=new T.Vector3(
    x+w*(.48*radius*Math.cos(angle)+.12*t*Math.sin(key*5)+.054*Math.sin(t*8+key)),
    y+h*(t+.043*Math.sin(phi*2+j*.6+key)+.027*Math.cos(7*phi+key)),
    z+d*(.47*radius*Math.sin(angle)+.12*t*Math.cos(key*3))
   ).applyMatrix4(g)
   vertices.push(v.x,v.y,v.z)
   const shade=.74+.31*t+.29*fold+.035*Math.cos(i+key)
   colors.push(color.r*shade,color.g*shade,color.b*shade)
   const a=start+j*sides+i,b=start+j*sides+(i+1)%sides
   if(j)indices.push(a-sides,a,b,b,b-sides,a-sides)
   if(j===levels.length-1&&i>0&&i<sides-1)indices.push(a-i,b,a)
   if(!j&&i>0&&i<sides-1)indices.push(a-i,a,b)
  }
 }
 let key=0
 for(const [u,v,a,pieces] of rocks){
  const g=frame(u,v,a)
  for(const part of pieces)stone(g,...part,++key)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,flatShading:true}))
 mesh.castShadow=mesh.receiveShadow=true
 root.add(mesh)
}

function planting(){
 // A separate deterministic sequence leaves the rest of the campus unchanged.
 let state=9251
 const rnd=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 const shades=['#588b43','#709b3d','#8bab47','#68944b','#42784a']
 function shrub(u,v,r,c){
  if(clearance(u,v)<r||u<471+r||u>608-r||v<1136+r||v>1283-r)return
  const f=frame(u,v,360*rnd()),s=r*unit
  shape(f,'crown',c,0,.29*s,0,s*2,s*.97,s*1.62,0,'leaves')
  if(rnd()<.24)for(let j=0;j<5;j++)
   shape(f,'shrub',j%2?'#faf1c4':'#f4bd8c',(rnd()-.5)*s,s*.72,(rnd()-.5)*s,.21,.17,.2,0,'leaves')
 }
 for(const [u,v] of rocks)for(let k=0;k<49;k++){
  const a=k*2.39996,r=4+rnd()*8
  shrub(u+Math.cos(a)*r,v+Math.sin(a)*r*.84,1.08+rnd()*1.56,shades[k%5])
 }
 for(const {line,width} of paths)for(const side of [-1,1]){
  const tone=shades[Math.floor(rnd()*5)]
  for(let i=2;i<line.length-2;i+=2){
   if(Math.sin(i*.23+side*1.7)<-.27)continue
   const p=line[i],t=line[i+1].clone().sub(line[i-1]).normalize()
   const offset=side*(width/2+3.05)
   shrub(p.x+t.z*offset,p.z-t.x*offset,1.75,tone)
  }
 }
 const trees=[
  [479,1150,1.14],[518,1149,1.42],[537,1154,1.07],[578,1155,1.34],[599,1156,1.03],
  [488,1177,1.12],[511,1171,.92],[495,1193,.84],[478,1196,.93],
  [557,1173,.88],[572,1198,1.04],[596,1189,1.29],[600,1214,1.31],
  [493,1232,1.25],[510,1238,.82],[481,1265,1.32],[501,1268,1.18],
  [578,1241,1.05],[595,1255,1.44],[582,1265,1.18],[550,1264,.88]
 ]
 for(const [u,v,s] of trees){
  if(clearance(u,v)<2)continue
  const g=frame(u,v,rnd()*360)
  round(g,'#795844',0,2.08*s,0,.41*s,4.16*s,.41*s,'leaves')
  for(let j=0;j<4;j++){
   const f=anchor(0,0,0,j*132,g),h=(3.7+j*.67)*s
   shape(f,'cylinder','#805e49',.75*s,h-1.12*s,0,.22*s,2.82*s,.22*s,0,'leaves',-35)
   shape(f,'crown',j<2?'#36734c':j===2?'#4c9251':'#76a449',1.23*s,h,0,4.8*s,3.1*s,4.42*s,0,'leaves')
  }
  for(let j=0;j<8;j++)shrub(u+3*Math.cos(j*.7854),v+3*Math.sin(j*.7854),1+rnd()*1.25,shades[j%5])
 }
}

export function garden(){
 paving()
 rockeries()
 planting()
}
