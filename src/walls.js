import {X,Z,rad,unit} from './places.js'
import {elevation,BASE,RISE,FAMILY_DROP,familyEdge} from './hill.js'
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
// A separate retaining face, capped by the blue guardrail on the playing-field side.
function familyTerrace(){
 const edge=familyEdge
 for(let k=1;k<edge.length;k++){
  const [x,z]=edge[k-1],[u,v]=edge[k]
  const length=Math.hypot(u-x,v-z)*unit
  const g=anchor(X((x+u)/2),BASE+RISE,Z((z+v)/2),Math.atan2(v-z,u-x)/rad)
  const dx=FAMILY_DROP
  box(g,'#bba994',0,-dx/2-1,0,length+.43,dx+2,.84)
  const shoulder=k===edge.length-1?1.5:6.15
  box(g,'#d6d0bc',0,-.08,.405-shoulder/2,length+.07,.32,shoulder)
  box(g,'#f8eddd',0,.15,0,length+.12,.26,.96)
  for(let i=1;i<4;i++)box(g,'#dccab1',0,-dx*i/4,.42,length+.04,.12,.14)
  const n=Math.ceil(length/2.15)
  for(let j=0;j<=n;j++){
   const x=length*(j/n-.5)
   box(g,'#1565ab',x,.93,0,.115,1.56,.115)
   if(j%3===0)box(g,'#a99883',x,-dx/2,.44,.53,dx,.63)
   if(j<n)for(let i=1;i<=7;i++)box(g,'#2787c9',x+length*i/n/8,.94,0,.049,1.12,.058)
  }
  for(const y of [.41,1.43,1.68])box(g,'#1264b5',0,y,0,length+.09,.1,.104)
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
 [[434,1352],[428,1414]],[[417,1455],[408,1491]],
 [[429,1282],[425,1244]],[[422,1195],[419,1154]]
 ])for(let i=1;i<path.length;i++)run(path[i-1],path[i],false,true)
}
