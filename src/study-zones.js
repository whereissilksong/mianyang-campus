import {plans,painted,strips} from './study-layout.js'
import {BASE,RISE,UPPER_LEVEL,stairs,cross,crossing,flights,stairLink,elevation,nearest} from './hill.js'
import {office,huiStair,elbow,ridgeBase} from './academic-layout.js'
import {fromQixin} from './residence-layout.js'
import {gymLocal} from './gym-access.js'
import {gymDoor} from './gym-route.js'
import {SPORTS_BASE,APRON} from './sports-levels.js'

// No renderer or mutable session state. Both ends look up the same signed
// multiplier from the actual foot position sent in the presence packet.
export const zones=[
 ['classroom','教室',1],['dorm','寝室',1.2],['path','人行道',1.5],
 ['gallery','走廊',1.3],['field','运动场',1.4],['stand','看台',1.6],
 ['dining','食堂',1.3],['pavilion','子云亭',1.7],['tree','树上',20],
 ['dome','天文台穹顶',2.5],['stairs','楼梯',-.5],['road','公路',-1],
 ['garage','车库车道',-1],['toilet','卫生间',-1.5],['stage','主席台',-2],
 ['campus','校园',1]
].map(([id,name,multiplier])=>({id,name,multiplier}))
const zone=Object.fromEntries(zones.map(z=>[z.id,z]))
// Kept separate from the renderer so a room server can recompute the award.
const limbs=[
 {bearing:0,length:2.9,width:.93,top:1.18},
 {bearing:65,length:2.56,width:.88,top:2.46},
 {bearing:132,length:2.42,width:.86,top:3.63}
]
export const treeSeats=[[515,1229,60],[537,1231,100],[508,1198,230],[584,1223,180],[522,1153,340]].map(([u,v,angle])=>({u,v,angle,ground:8.9,limbs}))

const unit=.46,rad=Math.PI/180,X=u=>(u-432)*unit,Z=v=>(v-1025)*unit
const between=(x,a,b)=>x>=a&&x<=b
const near=(a,b,r)=>Math.abs(a-b)<=r
function local(p,[u,v,a]){
 const dx=p.x-X(u),dz=p.z-Z(v),c=Math.cos(a*rad),s=Math.sin(a*rad)
 return [dx*c+dz*s,dz*c-dx*s]
}

function insideSchool({x,y,z}){
 for(const b of plans){
  const dx=x-b.cx,dz=z-b.cz,h=y-b.base
  if(Math.abs(dx)+Math.abs(dz)>75||h< -(b.drop||1.4)-.12||h>=b.pitch*b.n-.1)continue
  const c=Math.cos(b.angle),s=Math.sin(b.angle),u=dx*c+dz*s,v=dz*c-dx*s
  if(b.drop&&near(u,b.door,2.4)&&between(v,b.front,b.front+b.run)&&h<=.06)return zone.stairs
  if(b.id==='art'&&Math.abs(u)<7.5&&between(v,13.94,15.88)&&h<.1)return zone.stairs
  if(Math.abs(u)>b.w/2||v>b.front||v< -b.front-1.5||h<-.3)continue
  if(!b.bridge&&near(u,b.x,b.half)&&between(v,b.wall,b.start))return zone.stairs
  if(b.id==='art'){
   if(u>28.35||Math.abs(u)<8.35&&v>10.21||v< -12)continue
   return Math.abs(u)>8.35&&(h<3.65||Math.abs(v)>1.76)?zone.classroom:zone.gallery
  }
  if(b.bridge&&h<2*b.pitch-.27)return zone.gallery
  if(b.side&&h<.84&&between(b.side*u+b.w/2,1.6,3.1)&&v>=b.start)return zone.stairs
  if(v>=b.start)return zone.gallery
  for(const [cx,width,back] of b.rooms){
   if(!near(u,cx,width/2))continue
   if(!b.dorm){if(v>=back)return zone.classroom;continue}
   if(v<back&&Math.hypot(u-cx+width*.25,v-back)>width*.243)continue
   // Same recess and depth scaling as the washroom model, including
   // the shallower balconies beside the aviation and dormitory annexes.
   const scale=(b.start-back-.095)/10.76
   return u>cx&&v<b.start-.09-(4.21+4.32)*scale?zone.toilet:zone.dorm
  }
 }
}

// Spatial index of actual pavement strips. The terrain can pass below a
// gallery, road or staircase. A plan-only lookup would reward the wrong floor.
const cells=new Map(),key=(x,z)=>Math.floor(x/12)*256+Math.floor(z/12)
function register(left,right,lo,hi,kind,contains){
 const item={kind,contains}
 for(let i=Math.floor(left/12);i<=Math.floor(right/12);i++)for(let j=Math.floor(lo/12);j<=Math.floor(hi/12);j++){
  const k=i*256+j
  if(!cells.has(k))cells.set(k,[])
  cells.get(k).push(item)
 }
}
function triangle(kind,[a,h,b],[c,l,d],[e,m,f]){
 const ux=c-a,uz=d-b,vx=e-a,vz=f-b,det=ux*vz-vx*uz
 if(Math.abs(det)<1e-7)return
 register(Math.min(a,c,e),Math.max(a,c,e),Math.min(b,d,f),Math.max(b,d,f),kind,({x,y,z})=>{
  const u=((x-a)*vz-(z-b)*vx)/det,v=((z-b)*ux-(x-a)*uz)/det
  return u>=-.001&&v>=-.001&&u+v<=1.001&&near(y,h+u*(l-h)+v*(m-h),.33)
 })
}
for(const [kind,...line] of strips){
 if(kind==='bend'){
  const [points,index]=line
  for(let i=0;i<index.length;i+=3)triangle('road',points[index[i]],points[index[i+1]],points[index[i+2]])
 }else for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],c=a.slice(3),d=b.slice(3)
  triangle(kind,a,c,b);triangle(kind,b,c,d)
 }
}
for(const [kind,r,...line] of painted)for(let i=1;i<line.length;i++){
 const a=line[i-1],b=line[i],x=X(a[0]),z=Z(a[1]),u=X(b[0]),v=Z(b[1])
 const [lo,hi]=kind==='garden'?[8.6,9.28]:kind==='south'?[-.4,.6]:[30,47.6]
 register(Math.min(x,u)-r,Math.max(x,u)+r,Math.min(z,v)-r,Math.max(z,v)+r,
  kind==='road'?'road':'path',p=>between(p.y,lo,hi)&&nearest(p.x,p.z,[x,z],[u,v])[1]<=r)
}
function paving(p){
 const list=cells.get(key(p.x,p.z))
 if(!list)return
 let result
 for(const s of list)if(s.contains(p)){
  if(s.kind==='road')return zone.road
  result=zone.path
 }
 return result
}

function grandstand(x,z,y,first){
 // x follows the rows, z points towards the track. The lecture platform
 // is inset between two half-flights, independently of the outer stairs.
 const end=first?64.5:54.75,mid=first?13:15,step=(end-mid)/(first?3:4)
 if(first){
  if(between(z,-11.52,-9.27)&&[-51.6,-25.8,0].some(c=>near(x,c,6.02)))return zone.stairs
  if(near(z,5.48,.99)&&[12.7,62.27].some(k=>between(Math.abs(x),k-6.5,k)))return zone.stairs
 }else if(near(Math.abs(x),55.875,1.075)&&between(z,-2.36,4.41))return zone.stairs
 if(y<3.34||y>7.19||Math.abs(x)>end||z< -9.27||z>(first?4.41:6.17))return
 if(between(z,-6.52,2.88)){
  const t=Math.abs(x)
  if(t<2.78){
   if(z< -2.42||t>1.4&&z>.36)return zone.stairs
   if(t<=1.4&&z<=2.19)return zone.stage
  }
  const k=Math.max(0,Math.round((t-mid)/step))
  if(near(t,mid+k*step,.9))return zone.stairs
 }
 return zone.stand
}
function sports(p){
 const main=p.z>0
 const [x,z]=local(p,main?[526,1714,13]:[449,181,-104])
 const y=p.y-(main?SPORTS_BASE:UPPER_LEVEL),r=main?45:38.5
 if(main){
  if(p.y<2&&(Math.abs(x)<34&&Math.abs(z)<54||between(x,-79,-34)&&near(z,43,4.51)))return zone.garage
  if(near(z,-70,5.22)&&between(x,-57,-48.45))return zone.stairs
  if(between(x,47.5,68)&&between(z,x>57?-71.6:-75.1,-64.5))return zone.stairs
  const [u,v]=local(p,[681.5,1415.55,91.5])
  if(between(v,92.9,96.5)&&Math.abs(u)<4.65)return zone.stairs
  if(near(p.y,APRON,.26)&&between(v,4,92.9)&&Math.abs(u)<8.75)return zone.path
  if(near(p.y,APRON,.26)&&between(v,14.4,92.9)&&between(u,-41,56))return zone.field
 }
 const stand=grandstand(z,r+7-x,y,main)
 if(stand)return stand
 if(near(y,.12,.46)&&Math.hypot(x,Math.max(0,Math.abs(z)-(main?37:36.5)))<r)return zone.field
}
const bridge=[...fromQixin(0,0),-38]
function hill(p,u,v){
 const [x,z]=local(p,[465,455,40])
 if(Math.abs(x)<4.78&&between(z,-20.21,-10.84)||Math.abs(x)<10.85&&between(z,8.92,10.67))return zone.stairs
 const [a,b]=gymLocal(u,v)
 if(near(a,gymDoor.x,6.2)&&between(b,-gymDoor.depth+gymDoor.half,-gymDoor.depth+gymDoor.half+1.34))return zone.stairs
 if(nearest(u,v,...cross)[1]*unit<4.06&&near(p.y,BASE+RISE/2+.5,.3))return zone.road
 const [f,d]=nearest(u,v,...stairs)
 if(d*unit<6.5&&f>0&&f<1&&!between(f,crossing.lo,crossing.hi))return zone.stairs
 for(const [j,flight] of flights.entries()){
  const [t,gap]=nearest(u,v,[flight.x,flight.z],[flight.u,flight.v])
  if(gap*unit<1.24&&t>0&&t<1&&near(p.y,stairLink(j,t,true),.25)){
   if((j||t*flight.length>=flight.start)&&(!j||(1-t)*flight.length>=flight.finish))return zone.stairs
  }
 }
 const [l,k]=local(p,bridge)
 if(near(l,4.3,1.9)&&between(k,34.2,42.2)&&p.y>10.5||
    near(l,8.2,1.46)&&between(k,9.3,14.3)&&p.y>10.5||
    near(k,16.2,1.9)&&between(l,37.3,41.86)&&p.y>=13.87)return zone.stairs
 if(near(p.y,13.895,.12)&&(near(l,4.3,1.9)&&between(k,14.3,34.2)||
    near(k,16.2,1.9)&&between(l,4.3,37.3)))return zone.path
}
const shipHeight=elevation(356,1421)
function lower(p,u,v){
 const [a,b]=local(p,elbow),h=p.y-ridgeBase
 if(Math.abs(a)<=4.9&&between(b,-7.33,9.31)){
  if(near(h,21.74,.08))return zone.dome
  if(Math.abs(a)<4.53&&between(b,1.14,4.8)&&between(h,.12,21.74))return zone.stairs
 }
 const [l,k]=local(p,office)
 if(between(Math.abs(l),huiStair.inner,huiStair.outer)&&between(k,huiStair.head,huiStair.foot))return zone.stairs
 if(between(v,1288,1324)&&near(u,462,7/unit)||between(v,1106,1133)&&near(u,439,7.5/unit)||
    between(v,1283,1319)&&(near(u,531,8.3/unit)||near(u,639,5.8/unit)))return zone.stairs
 if(Math.hypot(u-529,v-1209)*unit<4.3&&near(p.y,9.42,.12))return zone.pavilion
 const [i,j]=local(p,[356,1421,-77]),m=Math.abs(i)
 if(m<=11.8&&between(j,27.79,32.494)||near(m,32,4.835)&&between(j,24.93,29.08)||
    between(m,22.06,25.59)&&Math.abs(j)<13)return zone.stairs
 if((m<22.06&&between(j,-14,17)||between(m,25.59,50.2)&&between(j,-10,18.16))&&
    near(p.y,shipHeight+1.19+(m<22.06?0:Math.sign(i)*1.26),.3))return zone.dining
 if(near(p.y,10.52,.1)&&between(l,-46,145)&&between(k,-14,16))return zone.path
}
function onBranch(p){
 if(p.grounded===false)return false
 for(const tree of treeSeats)for(const limb of tree.limbs){
  if(!near(p.y,tree.ground+limb.top,.05))continue
  const [x,z]=local(p,[tree.u,tree.v,tree.angle+limb.bearing])
  if(between(x,.45,limb.length+.03)&&Math.abs(z)<=limb.width/2+.03)return true
 }
 return false
}

export function studyZone(p){
 if(!p||![p.x,p.y,p.z].every(Number.isFinite))return zone.campus
 const u=p.x/unit+432,v=p.z/unit+1025
 if(v>1140&&v<1275&&onBranch(p))return zone.tree
 const school=insideSchool(p)
 if(school)return school
 const location=v<850?hill(p,u,v):lower(p,u,v)
 return location||sports(p)||paving(p)||zone.campus
}
