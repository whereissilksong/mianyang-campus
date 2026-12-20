import {X,Z,rad,unit} from './places.js'
import {elevation,BASE,RISE,FAMILY_DROP,familyEdge,UPPER_RAISE,fieldLaneLift} from './hill.js'
import {gymStations,returnStation} from './gym-route.js'
import {box,anchor} from './shapes.js'
// Breaks at the two vehicle entrances and the separate ramp under the track.
// Endpoints follow the gate masonry. Hidden perimeter runs follow the guide.
export const boundary=[
 [[130.34,765.35],[158,824],[193,907],[239,1026],[272,1180],[289,1269],[242,1461],[181.28,1719.12]],
 [[105.56,714.55],[165,665],[118,535],familyEdge.at(-1)],
 [familyEdge[0],[80,242],[59,144],[227,98],[395,49],[579,5],[694,170],[659,449],[798,503],[760,632],[643,627],[624,735],[490,780],[552,899],[587,984],[694,986],[785,1248],[829,1350],[861,1456],[830,1591],[802,1796],[755,1895],[564,1900],[410,1897],[347,1869],[336,1776]],
 [[331.41,1754.98],[340,1756]]
]
function run(a,b,open,retaining=false){
 const [u,v]=a,[U,V]=b,angle=Math.atan2(V-v,U-u)/rad
 const count=Math.ceil(Math.hypot(U-u,V-v)*unit/(retaining?4.5:5.27))
 const sample=i=>{
  const x=u+(U-u)*i/count,z=v+(V-v)*i/count
  return [X(x),elevation(x,z,true),Z(z)]
 }
 for(let i=0;i<count;i++){
  const [x,y,z]=sample(i),[dx,dy,dz]=sample(i+1)
  const g=anchor((x+dx)/2,(y+dy)/2,(z+dz)/2,angle)
  const L=Math.hypot(dx-x,dz-z),w=Math.hypot(L,dy-y),tilt=Math.atan2(dy-y,L)/rad
  const beam=(color,h,H,D)=>box(g,color,0,h,0,w+.045,H,D,0,'body',tilt)
  const pillar=(s,f)=>{
   box(g,retaining?'#b29e89':'#b5513c',s*L/2,f+.68,0,.54,retaining?1.07:3.24,.54)
   box(g,'#f7ecd6',s*L/2,f+(retaining?1.2:2.33),0,.73,.18,.72)
  }
  if(retaining){
   beam('#bba993',-1.57,4.18,.63)
   beam('#eee6d8',.54,.16,.79)
   beam('#66534a',1.18,.088,.09)
   beam('#88735d',.79,.08,.08)
  }else{
   beam('#c5b6a4',-.63,2.25,.51)
   beam('#f4e3ca',.54,.15,.55)
   if(open){
    for(const h of [.72,1.85,1.99])beam('#364c50',h,.067,.078)
    const n=Math.ceil(L/.29)
    for(let j=1;j<n;j++)box(g,'#3f5057',L*(j/n-.5),1.32+(dy-y)*(j/n-.5),0,.052,1.46,.068)
   }else{
    beam('#d6ac94',1.34,1.53,.31)
    beam('#a94435',2.13,.18,.43)
    beam('#f3e5cf',2.25,.13,.49)
   }
  }
  pillar(-1,(y-dy)*.5)
  if(i===count-1)pillar(1,(dy-y)*.5)
 }
}
// The road-side red wall steps down to the gym instead of staying at
// playing-field height. Each section is set from the nearest road station.
function familySlope(g,length){
 const stations=gymStations.slice(returnStation).map(p=>({
  s:(-116-(p.u-449)*.97029573+(p.v-181)*.2419219)*unit,
  y:p.y-BASE-RISE
 })).reverse()
 const grade=d=>{
  const i=stations.findIndex(p=>p.s>=d)
  if(i===-1)return Math.max(31.95,33.15-(d-stations.at(-1).s)*.13)-BASE-RISE
  if(!i)return 0
  const a=stations[i-1],b=stations[i]
  return a.y+(b.y-a.y)*(d-a.s)/(b.s-a.s)
 }
 const n=Math.ceil(length/3.6),L=length/n
 for(let i=0;i<n;i++){
  const d=(i+.5)*L,y=grade(d),x=d-length/2
  const top=Math.min(1.84,y+2.23)
  box(g,'#af9b88',x,(y-21)/2,0,L+.006,y+21,.82)
  box(g,'#b35c4b',x,(top+y)/2-.21,0,L+.007,top-y+.46,.71)
  box(g,'#db9c79',x,top+.018,0,L+.017,.105,.83)
  box(g,'#b85b49',x,top+.105,0,L+.05,.09,.97)
  if(d>11&&d<80){
   box(g,'#c1b7a5',x,y-.7,-1.13,L+.024,.64,1.53)
  }
 }
}
// From the playing-field bend to the teaching wing. Follow the grade of
// the lane with a continuous coping, a blue rail and then a brick parapet.
function familyClimb(g,length){
 const at=d=>fieldLaneLift(87+d/unit)
 const blue=32*unit,bottom=56*unit
 for(const [a,b] of [[0,blue],[blue,bottom],[bottom,length]]){
  const dx=b-a,dy=at(b)-at(a),w=Math.hypot(dx,dy),r=Math.atan2(dy,dx)/rad
  const x=(a+b-length)/2,y=(at(a)+at(b))/2
  const beam=(color,h,z,t,d)=>box(g,color,x,y+h,z,w+.035,t*dx/w,d,0,'body',r)
  beam('#d6d0bc',-.08,-2.67,.32,6.15)
  beam('#f8eddd',.15,0,.26,.96)
  const n=Math.ceil(dx/1.5),base=UPPER_RAISE-FAMILY_DROP-2
  for(let i=0;i<n;i++){
   const d=a+(i+.5)*dx/n,top=at(d)
   box(g,'#bba994',d-length/2,(top+base)/2,0,dx/n+.01,top-base,.84)
  }
  for(let i=1;i<4;i++)beam('#dccab1',-3.1*i,.42,.12,.14)
  if(a>=blue){
   beam('#ab4d3e',.656,0,1.015,.4)
   beam('#e7d6c0',1.21,0,.095,.47)
  }else{
   const count=Math.ceil(dx/2.15)*8
   for(let j=0;j<=count;j++){
    const d=a+dx*j/count
    if(j%8)box(g,'#2787c9',d-length/2,at(d)+.94,0,.049,1.12,.058)
    else box(g,'#1565ab',d-length/2,at(d)+.93,0,.115,1.56,.115)
   }
   for(const h of [.41,1.43,1.68])beam('#1264b5',h,0,.1,.104)
  }
 }
 const n=Math.ceil(length/6.45)
 for(let i=0;i<=n;i++){
  const d=length*i/n,y=at(d)
  box(g,'#a99883',d-length/2,y/2-6,.44,.53,y+12,.63)
 }
}
// A separate retaining face, capped by the blue guardrail on the playing-field side.
function familyTerrace(){
 const edge=familyEdge
 for(let k=1;k<edge.length;k++){
  const [x,z]=edge[k-1],[u,v]=edge[k]
  const length=Math.hypot(u-x,v-z)*unit
  const g=anchor(X((x+u)/2),BASE+RISE+(k<4?UPPER_RAISE:0),Z((z+v)/2),Math.atan2(v-z,u-x)/rad)
  if(k===4){
   familyClimb(g,length)
   continue
  }
  if(k===edge.length-1){
   familySlope(g,length)
   continue
  }
  const dx=FAMILY_DROP
  box(g,'#bba994',0,-dx/2-1,0,length+.43,dx+2,.84)
  const shoulder=6.15
  box(g,'#d6d0bc',0,-.08,.405-shoulder/2,length+.07,.32,shoulder)
  box(g,'#f8eddd',0,.15,0,length+.12,.26,.96)
  for(let i=1;i<4;i++)box(g,'#dccab1',0,-dx*i/4,.42,length+.04,.12,.14)
  const span=length
  const n=Math.ceil(span/2.15)
  for(let j=0;j<=n;j++){
   const x=span*j/n-length/2
   box(g,'#1565ab',x,.93,0,.115,1.56,.115)

   if(j<n)for(let i=1;i<=7;i++)box(g,'#2787c9',x+span*i/n/8,.94,0,.049,1.12,.058)
  }
  const props=Math.ceil(length/6.45)
  for(let j=0;j<=props;j++)box(g,'#a99883',length*(j/props-.5),-dx/2,.44,.53,dx,.63)
  for(const y of [.41,1.43,1.68])box(g,'#1264b5',(span-length)/2,y,0,span+.09,.1,.104)
 }
}
export function walls(){
 familyTerrace()
 for(const [idx,path] of boundary.entries())for(let i=1;i<path.length;i++){
  run(path[i-1],path[i],idx===0||idx===3||i<2||i>22)
 }
 // Short retaining walls along the planted shoulders of the hill and the promenade.
 for(const path of [
 [[207,649],[162,612],[132,536],[163,496]],
 [[600,566],[618,632],[609,680]],
 [[651,1207],[673,1259],[690,1292]],
 
 [[429,1282],[425,1244]],[[422,1195],[419,1154]]
 ])for(let i=1;i<path.length;i++)run(path[i-1],path[i],false,true)
}
