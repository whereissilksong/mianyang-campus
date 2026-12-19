// Heading follows +u towards +v. Distances, widths and asphalt levels are in
// metres; u,v remain in the coordinates of the hand-drawn guide. The bends
// and levels are estimates. No imports here: the terrain also uses this path.
const unit=.46,rad=Math.PI/180
// The road from the lower hairpin to the gym is a single straight.
// Its line is tangent to the upper entrance, 22.6 m from the hall centre.
export const gymDoor={x:4.4,level:30.87,depth:22.6,half:3.28}
export const lowerTurn=[587,707]
const dx=lowerTurn[0]-207,dz=lowerTurn[1]-554
const angle=Math.atan2(dz,dx)+Math.asin(gymDoor.depth/(unit*Math.hypot(dx,dz)))
const c=Math.cos(angle),s=Math.sin(angle)
export const gymAngle=angle/rad
const onStraight=u=>[u,lowerTurn[1]+(u-lowerTurn[0])*s/c]
export const atCrossing=onStraight(416),gymJoin=onStraight(304)
const clamp=t=>Math.max(0,Math.min(1,t))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
const points=[]
function point(u,v,heading){
 const prev=points.at(-1)
 const dist=prev?prev.dist+Math.hypot(u-prev.u,v-prev.v)*unit:0
 points.push({u,v,nx:-Math.sin(heading),nz:Math.cos(heading),dist})
 return dist
}
function local(x,z,a){
 return point(207+(x*c-z*s)/unit,554+(x*s+z*c)/unit,angle+a)
}
function arc(x,z,r,a,b,n){
 for(let i=1;i<=n;i++){
  const t=a+(b-a)*i/n
  local(x+r*Math.cos(t),z+r*Math.sin(t),t+Math.sign(b-a)*Math.PI/2)
 }
}
// The road climbs straight from the zebra crossing towards the upper door.
// Leave the entire 12.4 m gallery level, then double back along the fence.
const startX=((gymJoin[0]-207)*unit-gymDoor.depth*s)/c
point(...gymJoin,angle-Math.PI)
for(let i=1;i<12;i++)local(startX+(gymDoor.x+6.2-startX)*i/12,-gymDoor.depth,-Math.PI)
const forecourt=local(gymDoor.x+6.2,-gymDoor.depth,-Math.PI)
local(gymDoor.x,-gymDoor.depth,-Math.PI)
const climb=local(gymDoor.x-6.2,-gymDoor.depth,-Math.PI)
local(-3.9,-gymDoor.depth,-Math.PI)
arc(-3.9,-gymDoor.depth-5.4,5.4,Math.PI/2,Math.PI*1.5-angle-14*rad,26)
// Parallel to the blue fence, then blend into the upper forecourt. The last
// section is level so it can join the existing paving without a raised lip.
const {u,v}=points.at(-1)
const z=v-(318-u)*Math.tan(14*rad)
for(let i=1;i<=12;i++)point(u+(318-u)*i/12,v+(z-v)*i/12,-14*rad)
const cubic=(a,b,c,d,t)=>a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3
const slope=(a,b,c,d,t)=>(b-a)*(1-t)**2+2*(c-b)*t*(1-t)+(d-c)*t*t
function curve(xCtrl,zCtrl,n){
 for(let i=1;i<=n;i++){
  const t=i/n
  point(cubic(...xCtrl,t),cubic(...zCtrl,t),Math.atan2(slope(...zCtrl,t),slope(...xCtrl,t)))
 }
}
curve([318,347,362,378],[z,z-29*Math.tan(14*rad),460.5,473.5],20)
// Turn parallel to the existing upper road, tangent to the section between
// (-128,294) and (-92,292) in the local frame of the upper playing field.
const endV=497.23294782-(413.5-395.92718516)*.30917059
curve([378,390,402,413.5],[473.5,483.25,endV+11.5*.30917059,endV],16)
const length=points.at(-1).dist
for(const p of points){
 p.half=gymDoor.half+.78*clamp(1-p.dist/18)
 p.y=26.90+(gymDoor.level-26.90)*clamp(p.dist/forecourt)
       +(42.51-gymDoor.level)*clamp((p.dist-climb)/(length-10.5-climb))
}
export const gymStations=points
export const gymRoute=points.map(({u,v,y})=>[u,v,y])
// Include both ends of each segment in its search bounds. The landscape
// grid is coarser than the ribbon on the turns, so preserve a soil setback.
const segments=points.slice(1).map((b,i)=>{
 const a=points[i],x=b.u-a.u,z=b.v-a.v
 return {a,b,x,z,q:1/(x*x+z*z)}
})
function nearest(u,v){
 let d=Infinity,section,t
 for(const seg of segments){
  const {a,x,z,q}=seg,dx=u-a.u,dz=v-a.v
  const k=clamp((dx*x+dz*z)*q),r=(dx-x*k)**2+(dz-z*k)**2
  if(r<d){d=r;section=seg;t=k}
 }
 const {a,b}=section,lerp=key=>a[key]+(b[key]-a[key])*t
 return {gap:Math.sqrt(d)*unit-lerp('half'),y:lerp('y'),dist:lerp('dist')}
}
export function gymClear(u,v,margin=0){
 if(u<185-margin/unit||u>430+margin/unit||v<433-margin/unit||v>605+margin/unit)return true
 return nearest(u,v).gap>margin
}
export function gradeGym(u,v,terrain,y){
 if(u<187||u>430||v<430||v>609)return y
 const road=nearest(u,v)
 const fade=1-smooth((road.dist-length+11)/6)
 if(!terrain)return y+(road.y-.5-y)*(1-smooth((road.gap-.1)/3.1))*fade
 // Shape the inside bank between the approach and the returning road.
 // Blend the two roadside heights instead of leaving a ridge at the
 // boundary between their nearest-point regions.
 const x=unit*((u-207)*c+(v-554)*s),z=unit*(-(u-207)*s+(v-554)*c)
 if(x>-13&&x<50&&z<-23&&z>-76){
  const returnZ=39+.94*x,run=Math.max(7,returnZ-24)
  const blend=clamp((-z-24)/run)
  const lo=gymDoor.level-.5-Math.max(0,x-10.6)*.14
  const hi=33.48+x*.166
  const inside=smooth((x+13)/9)*smooth((50-x)/17)*smooth((-z-23)/5)*smooth((z+returnZ+7)/7)
  y=Math.min(y,y+(lo+(hi-lo)*blend-y)*inside)
 }
 if(road.gap>6.7)return y
 const top=road.y-.48
 const cut=top<y
 const weight=1-smooth((road.gap-(cut?3.3:.05))/(cut?3.4:3.65))
 // The fill stops outside the lower windows. On the inside of the bend
 // the roadway stands on a retaining face above the original gym terrace.
 const apron=Math.hypot(Math.max(0,Math.abs(x)-23.15),Math.max(0,Math.abs(z)-17.65))
 const fill=cut?1:smooth((apron-1.8)/2)
 return y+(top-y)*weight*fade*fill
}
