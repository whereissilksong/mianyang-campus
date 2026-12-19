import * as T from 'three'
import {groundFrame,reliefEdge} from './deck.js'
import {APRON} from './sports-levels.js'
import {anchor,box,round,root} from './shapes.js'
import {rad} from './places.js'
import {pathFoundations,projectPaving} from './paving.js'

// West edge of the common court/track terrace. Local +X climbs from the
// sloping promenade to the track, and local Z follows its western parapet.
const lower=3.47,upper=APRON,start=-57,run=.47,rise=(upper-lower)/15
const middle=start+7*run,second=middle+1.5,finish=second+8*run
const span=10.44,wall=.26,side=span/2+wall/2
const limestone='#ddc5a6',trim='#f5ead3',steel='#63747b'

// Both aprons share the first ten vertices at the foot of the wall.
// The three extra cells along the wall extend beyond the stair nosing.
export function apronPoint(p,j,height){
 if(j>=9)return [start+(reliefEdge.x-2.6-start)*(j-9)/3,height]
 const t=j/8
 const f=p.x< -65?t:t*t*(3-2*t)
 return [p.x+(-58.32-p.x)*t,p.y+(height-p.y)*f]
}
function apron(g,edge,material){
 // Read the real right-hand edge, including the mitre and grade. Joining the
 // apron to the centreline instead would leave a lip at one end of the slope.
 const inv=g.clone().invert()
 const points=edge.map(p=>p.clone().applyMatrix4(inv))
 const border=[]
 const half=span/2
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i]
  if(a.z< -half||b.z>70+reliefEdge.from||b.z>=a.z)continue
  for(const z of [Math.min(a.z,70+reliefEdge.from),Math.max(b.z,-half)]){
   if(border.length&&Math.abs(border.at(-1).z-z)<1e-5)continue
   border.push(a.clone().lerp(b,(z-a.z)/(b.z-a.z)))
  }
 }
 if(border.length<2)throw new Error('Missing promenade edge at the first field')
 const xyz=[],indices=[]
 for(const p of border){
  for(let j=0;j<=9;j++){
   const [x,y]=apronPoint(p,j,lower)
   const n=xyz.length/3
   xyz.push(x,y,p.z)
   if(j&&n>=10)indices.push(n-11,n-10,n,n-11,n,n-1)
  }
 }
 const surface=new T.BufferGeometry()
 surface.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 projectPaving(surface,5.4,g)
 surface.setIndex(indices);surface.computeVertexNormals()
 const mesh=new T.Mesh(surface,material)
 mesh.name='fieldStairApron'
 mesh.applyMatrix4(g);mesh.receiveShadow=true
 root.add(mesh)
 const base=pathFoundations()
 base.add(surface,9)
 const fill=base.mesh()
 fill.name='fieldStairApronBase'
 fill.applyMatrix4(g)
 root.add(fill)
}

function flight(g,x,count,base){
 for(let k=0;k<count;k++){
  const y=base+(k+1)*rise,u=x+(k+.5)*run
  box(g,k%2?'#d3baa2':'#dfc9ad',u,(y-.2)/2,0,run,y+.2,span)
  box(g,trim,u-run/2+.041,y+.005,0,.081,.01,span)
  for(const side of [-1,1])box(g,'#a0907d',u,y+.005,side*4.37,.086,.011,run-.083)
 }
}

function landing(g,a,b,y){
 box(g,limestone,(a+b)/2,(y-.212)/2,0,b-a,y+.188,span)
 const n=Math.max(2,Math.round((b-a)/.74))
 for(let i=0;i<n;i++)for(let j=-6;j<=6;j++){
  box(g,(i+j)%2?'#eadbca':'#ebdfcf',a+(i+.5)*(b-a)/n,y-.024,j*span/13,
   (b-a)/n-.013,.048,span/13-.014)
 }
}

function balustrade(g,z){
 const mid=lower+7*rise
 const profile=[[start-.51,lower],[start,lower],[middle,mid],[second,mid],[finish,upper],[-45,upper]]
 for(let i=1;i<profile.length;i++){
  const [a,h]=profile[i-1],[b,H]=profile[i]
  const length=Math.hypot(b-a,H-h),slope=Math.atan2(H-h,b-a)/rad
  const x=(a+b)/2,y=(h+H)/2
  // A vertical masonry base supports each section. Step the base so its
  // visible face has no void even above the sunken field foundation.
  const n=Math.ceil((b-a)/.47)
  for(let j=0;j<n;j++){
   const t=(j+.5)/n,height=h+(H-h)*t+.14
   box(g,'#c6af96',a+t*(b-a),height/2-.1,z,(b-a)/n+.001,height+.2,wall)
  }
  box(g,trim,x,y+.25,z,length+.025,.17,wall+.04,0,'body',slope)
  for(const dh of [.71,1.19])box(g,steel,x,y+dh,z,length+.018,.087,.09,0,'body',slope)
  const posts=Math.ceil((b-a)/1.32)
  for(let j=0;j<posts;j++){
   const t=j/posts
   round(g,steel,a+t*(b-a),h+t*(H-h)+.75,z,.085,.9)
  }
 }
 round(g,steel,-45,upper+.75,z,.085,.9)
}

export function fieldStairs(edge,material){
 const g=anchor(0,0,-70,0,groundFrame)
 apron(g,edge,material)
 flight(g,start,7,lower)
 landing(g,middle,second,lower+7*rise)
 flight(g,second,8,lower+7*rise)
 landing(g,finish,-45,upper)
 for(const s of [-1,1])balustrade(g,s*side)
 // Seal the narrow joint between the back of the cheek and retaining wall.
 const seam=70+reliefEdge.from-(side+wall/2)
 box(g,'#c6af96',(start-45)/2,lower/2-.1,70+reliefEdge.from-seam/2,-45-start,lower+.2,seam)
}
