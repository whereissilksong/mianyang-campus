import {gateGround} from './back-slope.js'
import {gymLocal} from './gym-access.js'
import {gradeGym,gymJoin,lowerTurn,atCrossing} from './gym-route.js'
// The two elevations are illustrative. Adjust the rise here after surveying.
export const RISE=32, APPROACH=6.5, ART_STEPS=2.4,COURT_STEPS=1.5, BASE=APPROACH+ART_STEPS+COURT_STEPS
export const clamp=t=>Math.max(0,Math.min(1,t))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
export const at=(x,t)=>[x,t+.25*(x-375)]
// The only vehicle approach here folds back once towards the gym.
// Above it the hillside is traversed on foot by the narrow stairs.
export const bends=[at(356,703),lowerTurn,atCrossing]
// Finished asphalt levels, including the 0.50 m deck above the graded soil.
// Only the lower approach rises from the elevated residential landing.
export const roadLevels=[15.10,BASE+RISE/4+.5,BASE+RISE/2+.5]
export const roadLegs=bends.slice(1).map((_,i)=>i)
// Each junction is a level, mitred pad. The running grades begin past
// the inner corner, keeping both halves at one height through the turn.
export const roadHalf=3.65
export const legs=bends.slice(1).map(([u,v],j)=>{
 const [x,z]=bends[j],theta=Math.atan2(v-z,u-x),length=Math.hypot(u-x,v-z)*.46
 function miter(p,a,b){
  if(!p)return 0
  const angle=Math.atan2(p[1]-b,p[0]-a)-theta
  return Math.sin(angle)/(1-Math.abs(Math.cos(angle)))
 }
 const start=miter(bends[j-1],x,z)
 const end=miter(bends[j+2],u,v)
 return {theta,length,start,end,lo:Math.max(4.81,roadHalf*Math.abs(start)),hi:Math.max(4.81,roadHalf*Math.abs(end))}
})
// Approximate a parabolic transition at both ends of each straight.
// The same stations drive the terrain, geometry and roaming camera.
export const roadProfile=legs.map(({lo,hi,length},j)=>{
 const run=length-lo-hi,blend=5,parts=3
 const cuts=Array.from({length:parts+1},(_,i)=>blend*i/parts)
 const stations=cuts.map(d=>[d,d*d/(2*blend)/(run-blend)])
 return [...stations,...stations.slice().reverse().map(([d,t])=>[run-d,1-t])]
  .map(([d,t])=>({d:lo+d,h:t*(roadLevels[j+1]-roadLevels[j])}))
})
export function roadGrade(i,t){
 const p=roadProfile[i],d=t*legs[i].length
 let j=1
 while(j<p.length-1&&p[j].d<d)j++
 const a=p[j-1],b=p[j],h=a.h+(b.h-a.h)*clamp((d-a.d)/(b.d-a.d))
 return (roadLevels[i]-BASE-.5+h)/RISE
}
// Only the bottom landing is shared with the switchback. At mid-slope
// a pedestrian landing connects both runs on the way to the teaching block.
export const shortcut=[bends[1],at(581,556),[578.77707173,532.03121366]]
export const slopePath=[bends[0],...shortcut]
export const flights=shortcut.slice(1).map(([u,v],j)=>{
 const [x,z]=shortcut[j],length=Math.hypot(u-x,v-z)*.46
 const start=5.15,finish=j?3.55:4.71
 const count=j?4:6,steps=j?12:16,pad=j?2.65:1.25
 const bottom=BASE+RISE*(j?3:1)/4,top=BASE+RISE*(j?4:3)/4
 const run=(length-start-finish+pad)/count-pad
 return {x,z,u,v,length,start,finish,count,steps,pad,run,bottom,top}
})
export function stairLink(j,t,treads=false){
 const {length,start,count,run,pad,steps,bottom,top}=flights[j]
 const d=Math.max(0,t*length-start),i=Math.min(count-1,Math.floor(d/(run+pad)))
 const f=clamp((d-i*(run+pad))/run)
 const pct=(i+(treads?Math.ceil(f*steps)/steps:f))/count
 const lift=j===0?.5:.5+(.093-.5)*pct
 return bottom+(top-bottom)*pct+(treads?lift:0)
}
// Walk the first leg, then both stair flights. The camera and elevation
// indicator use this single distance-based route.
const walkRuns=[legs[0].length,...flights.map(f=>f.length)]
const walkLength=walkRuns.reduce((sum,x)=>sum+x,0)
export function slopeWalk(t){
 let d=clamp(t)*walkLength,j=0
 while(j<walkRuns.length-1&&d>walkRuns[j])d-=walkRuns[j++]
 const f=clamp(d/walkRuns[j])
 const [u,v]=slopePath[j].map((x,i)=>x+(slopePath[j+1][i]-x)*f)
 const y=j===0?BASE+RISE*roadGrade(0,f)+.5:stairLink(j-1,f,true)
 return {u,v,y,onStairs:j>0}
}
export const stairs=[at(262,703),at(386,507)]
export const cross=[gymJoin,bends[2]]
const [A,B]=stairs,[C,D]=cross
const slope=(D[1]-C[1])/(D[0]-C[0])
const centre=(C[1]-A[1]+slope*(A[0]-C[0]))/(B[1]-A[1]-slope*(B[0]-A[0]))
const half=5.22/(.46*Math.hypot(B[0]-A[0],B[1]-A[1]))
export const crossing={centre,lo:centre-half,hi:centre+half}
export const stairGrade=p=>p<crossing.lo?.5*p/crossing.lo:p>crossing.hi?1-.5*(1-p)/(1-crossing.hi):.5
export const approach=[[286,1746],[294,1722],[338,1695],[380,1664],[409,1550],[445,1415],[462,1324],[462,1288],[450,1190],[439,1133],[439,1106]]
export function nearest(u,v,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1]
 const p=clamp(((u-a[0])*dx+(v-a[1])*dy)/(dx*dx+dy*dy))
 return [p,Math.hypot(u-a[0]-p*dx,v-a[1]-p*dy)]
}
// Local datum is at the gate. The running track is level; the promenade rises alongside it.
function mainSlope(u,v){
 const x=u-.24*(1748-v)
 const field=smooth((x-389)/22)*smooth((v-1514)/26)
 const road=clamp((1746-v)/422)
 let rise=APPROACH*road*(1-field)
 const courts=smooth((x-391)/24)*smooth((1530-v)/16)*smooth((v-1335)/30)
 rise+=(5.8-rise)*courts
 let level=Math.max(0,rise-.13*smooth((v-1690)/52))+ART_STEPS*clamp((1324-v)/36)
 // Court terrace and uphill teaching blocks. The track itself remains horizontal.
 const area=smooth((u-478)/18)*smooth((717-u)/23)*smooth((1545-v)/19)*smooth((v-1283)/12)
 const inStairs=Math.abs(u-531)<21||Math.abs(u-639)<16
 const entryGrade=inStairs?clamp((1319-v)/36):smooth((1312-v)/9)
 level+=(5.8+3.1*entryGrade-level)*area
 const radius=(u-526)*.97437+(v-1714)*.22495
 // Keep the stand-side steps clear. The soil rises under the paved
 // library and science courtyard, beyond the head of the top flight.
 const wing=smooth((radius-149)/19)*smooth((v-1450)/81)*smooth((1840-v)/32)
 level+=(BASE-level)*wing
 return level
}
// Reference frame of field 2. The family housing is outside the school boundary.
// The drop is estimated from the user's description of several storeys.
// The rear court is above the open lobby of 远翔楼. Approximate the rise
// with 24 risers above the raised lobby floor. The family street stays put.
export const UPPER_RAISE=4.6,UPPER_LEVEL=BASE+RISE+UPPER_RAISE
export const FAMILY_DROP=12+UPPER_RAISE
export const localHill=(l,c)=>[449+.97029573*l+.2419219*c,181-.2419219*l+.97029573*c]
// The western perimeter lane gains the same height beside the blue fence.
export const fieldLaneLift=c=>UPPER_RAISE*clamp((143-c)/56)
function rearCourtLift(u,v,terrain){
 if(v>540||u<55||u>830)return 0
 const l=(u-449)*.97029573-(v-181)*.2419219,c=(u-449)*.2419219+(v-181)*.97029573
 // Project onto the lobby and the two splayed wings, in metres.
 const x=Math.abs(((u-465)*.76604444+(v-455)*.64278761)*.46)
 const d=((u-465)*.64278761-(v-455)*.76604444)*.46
 const rear=d-Math.max(0,x-9.2)*.42447482
 const wing=smooth((x-7)/16)
 const grade=clamp((rear-12.5+2.1*wing)/(8.2-4.45*wing))
 // A narrower embankment keeps the footpath flat between the eastern
 // wing and 逸馨楼. Beyond the end wall the two lanes descend separately.
 const wingEnd=(l+50.77)*.85716+(c-269.7)*.51504
 const end=clamp((wingEnd-132)/8)
 const shelf=Math.max(end,clamp((rear-9.35)/.65))
 const raised=grade+(shelf-grade)*smooth((l+1)/20)
 const shop=clamp((112-l-.625*(c-317))/21)
 const ramp=1-clamp(((c-326)-.46*(l-81))/54)
 // Clear the coarse terrain grid below both wings. The masonry shelf
 // carries the narrow path on the east, independently of the soil cut.
 const clearance=terrain&&l>-99&&c>145?clamp(Math.max((rear-12.35)/1.5,(wingEnd-136)/3)):1
 return Math.max(fieldLaneLift(c),UPPER_RAISE*raised*shop*ramp*clearance)*smooth((u-55)/20)*smooth((v+45)/45)*smooth((830-u)/74)
}
export const familyEdge=[[-376,-15],[-192,-15],[-153,76],[-116,87],[-116,224],[-374,224]].map(([l,c])=>localHill(l,c))
export function familyDepth(u,v){
 const l=(u-449)*.97029573-(v-181)*.2419219,c=(u-449)*.2419219+(v-181)*.97029573
 const top=l< -192?-15:l< -153?-15+(l+192)*91/39:76+(l+153)*11/37
 return Math.min((c-top)*(l>=-192&&l< -153?.394:.955),-116-l,224-c)
}
export function elevation(u,v,terrain=false){
 const t=v-.25*(u-375)
 let y=clamp((703-t)/196)
 // A recessed level pad for the indoor gym, to the side of the main stair.
 // The ground recedes on the downhill side of the hall. The lower entry
 // is reached from the foot of the main stairs, independently of the upper road.
 if(u>90&&u<330&&v>437&&v<721){
  const [x,z]=gymLocal(u,v)
  const fit=(1-smooth((x-38)/13))*smooth((x+47)/22)*smooth((z+25)/12)*(1-smooth((z-45)/16))
  const level=(16-12.5*smooth((z+13)/27)-3.5*smooth((z-16)/21))/RISE
  y+=fit*(level-y)
 }
 if(t>476&&t<736){
   let limit=1
   for(const i of roadLegs){
     const [p,d]=nearest(u,v,bends[i],bends[i+1])
     const fit=1-smooth((d-14)/7)
     const road=roadGrade(i,p)
     // The two sides of the hairpin overlap in plan. Excavate for the lower deck.
     if(d<21){limit=Math.min(limit,road+1-fit);y+=(road-y)*fit}
   }
   if(terrain)y=Math.min(y,limit)
   else for(const i of roadLegs){const [p,d]=nearest(u,v,bends[i],bends[i+1]);if(d<.01)y=roadGrade(i,p)}
   // Taper the fill south of the raised start. The grid row at v=717
   // must already be at the lower terrace for the tree-lined footpath.
   if(u>320&&u<504&&v>706.5)
     y*=1-smooth((v-706.5)/10.5)*smooth((u-320)/10)*smooth((504-u)/32)
   const [p,d]=nearest(u,v,...stairs)
   y+=(stairGrade(p)-y)*(1-smooth((d-18)/11))
   const away=nearest(u,v,...cross)[1]
   if(terrain&&away<23)y=Math.min(y,.5+smooth((away-15)/8))
 }
 if(t>457&&t<691&&u>549&&u<615){
  for(let i=0;i<2;i++){
   const [p,d]=nearest(u,v,shortcut[i],shortcut[i+1])
   if(d>12)continue
   const h=(stairLink(i,p)-BASE)/RISE
   if(terrain)y=Math.min(y,h-.56/RISE+smooth((d-7.7)/4.3))
   else if(d<3.2)y=h
  }
 }
 const edge=v<1025?568+Math.max(0,(850-v)*.24):620+Math.min(225,(v-1025)*.47)
 const hillside=smooth((u-edge-70)/120)*smooth((edge+340-u)/110)*smooth((v-510)/265)*smooth((1810-v)/270)*(26+5*Math.sin(v*.018)+3*Math.sin(u*.022))
 // Remove the soil directly below the tread edges. Rendered treads meet the
 // adjacent landing, even where the terrain triangle spans multiple risers.
 let cut=0
 if(terrain){
  if(v>1286&&v<1326&&Math.abs(u-462)<17)cut=.145
  if(v>1103&&v<1136&&Math.abs(u-439)<18)cut=.18
  if(v>1278&&v<1323&&(Math.abs(u-531)<24||Math.abs(u-639)<18.5))cut=.34
  if(v>480&&v<697&&u>225&&u<416){
   const [f,d]=nearest(u,v,...stairs)
   if(d<18.7&&f<.999)cut=.60
  }
 }
 const depth=v<542&&u<418?familyDepth(u,v):-99
 const housing=smooth((depth+(terrain?7:0))/6)
 const padDrop=(FAMILY_DROP-UPPER_RAISE)*housing*smooth((u+36)/116)
 const court=rearCourtLift(u,v,terrain)*(1-housing)
 const original=court+hillside-cut-padDrop+COURT_STEPS*clamp((1133-v)/27)+mainSlope(u,v)+RISE*y*smooth((u+57)/136)*smooth((896-u)/113)*smooth((v+106)/138)
 return gradeGym(u,v,terrain,gateGround(u,v,BASE,original))
}

// The planted slopes must follow the triangles of terrain.js, including
// excavations, rather than the idealised road grade above the terrain.
export function bankHeight(u,v){
 const du=2080/300,dv=2660/406
 const U=(u+608)/du,V=(v+305)/dv,x=U%1,y=V%1
 const h=(i,j)=>elevation((Math.floor(U)+i)*du-608,(Math.floor(V)+j)*dv-305,true)
 return x+y<=1?h(0,0)*(1-x-y)+h(1,0)*x+h(0,1)*y:h(1,1)*(x+y-1)+h(1,0)*(1-y)+h(0,1)*(1-x)
}
