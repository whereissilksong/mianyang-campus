import * as T from 'three'
import {groundFrame} from './deck.js'

// Feet are in world metres. The disc is narrower than the shortest stair
// tread. The upper part of the cylinder cannot step through walls or rails.
const radius=.235, height=1.78, stepUp=.32, airGap=.012, gravity=14, cell=4
const key=(x,z)=>Math.floor(x/cell)*4096+Math.floor(z/cell)
const fieldInverse=groundFrame.clone().invert().elements
function cutout(x,z){
 const m=fieldInverse,u=m[0]*x+m[8]*z+m[12],v=m[2]*x+m[10]*z+m[14]
 // Same openings as the discard in deck.allowSection, evaluated at the
 // foot, not at the centre of the large landscape triangle.
 return Math.abs(u)<34.02&&Math.abs(v)<54.02||u>-79&&u< -33.97&&Math.abs(v-43)<4.51
}

function terrainSampler(geo){
 const {widthSegments:n,heightSegments:m,width:w,height:d}=geo.parameters
 const pos=geo.attributes.position,firstX=pos.getX(0),firstZ=pos.getZ(0)
 return (x,z)=>{
  if(cutout(x,z))return -Infinity
  const u=(x-firstX)*n/w,v=(z-firstZ)*m/d,i=Math.floor(u),j=Math.floor(v)
  if(i<0||j<0||i>=n||j>=m)return -Infinity
  const f=u-i,g=v-j,k=j*(n+1)+i
  return f+g<=1?(1-f-g)*pos.getY(k)+f*pos.getY(k+1)+g*pos.getY(k+n+1)
    :(f+g-1)*pos.getY(k+n+2)+(1-f)*pos.getY(k+n+1)+(1-g)*pos.getY(k+1)
 }
}

// Rectangular instances stay oriented in plan, including thin rail posts.
// Tilted solids, arbitrary decks and retaining walls use their mesh faces.
function spatialIndex(root){
 const cells=new Map()
 let terrain=()=>-Infinity,ground
 function add(item){
  if(item.top< -2||item.bottom>95)return
  const x0=Math.floor((item.left-radius)/cell),x1=Math.floor((item.right+radius)/cell)
  const z0=Math.floor((item.near-radius)/cell),z1=Math.floor((item.far+radius)/cell)
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
   const id=x*4096+z
   let list=cells.get(id)
   if(!list){list=[];cells.set(id,list)}
   list.push(item)
  }
 }
 const corner=new T.Vector3(),aabb=new T.Box3(),mat=new T.Matrix4()
 function faces(geometry,transform,put,mask){
  const p=geometry.attributes.position,ix=geometry.index,vertices=[]
  for(let j=0;j<p.count;j++)vertices.push(new T.Vector3().fromBufferAttribute(p,j).applyMatrix4(transform))
  for(let j=0;j<(ix?.count??p.count);j+=3){
   const a=vertices[ix?ix.getX(j):j],b=vertices[ix?ix.getX(j+1):j+1],c=vertices[ix?ix.getX(j+2):j+2]
   const ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z,vx=c.x-a.x,vy=c.y-a.y,vz=c.z-a.z
   const det=ux*vz-uz*vx
   const gx=det?(uy*vz-uz*vy)/det:0,gz=det?(ux*vy-uy*vx)/det:0
   put({a,b,c,det,gx,gz,mask,walk:Math.abs(det)>1e-10&&gx*gx+gz*gz<1.1,
    left:Math.min(a.x,b.x,c.x),right:Math.max(a.x,b.x,c.x),
    near:Math.min(a.z,b.z,c.z),far:Math.max(a.z,b.z,c.z),
    bottom:Math.min(a.y,b.y,c.y),top:Math.max(a.y,b.y,c.y)})
  }
 }
 root.updateMatrixWorld(true)
 root.traverse(o=>{
  if(!o.isMesh||o.userData.layer==='light'||o.userData.noWalk)return
  const geo=o.geometry,layer=o.userData.layer
  if(o.userData.campusGround){terrain=terrainSampler(geo);ground=geo;return}
  if(geo.type==='PlaneGeometry'&&o.material.transparent&&!o.userData.walkMask)return
  if(!geo.boundingBox)geo.computeBoundingBox()
  const box=geo.type==='BoxGeometry'
  const foliage=layer==='leaves'
  if(foliage&&['DodecahedronGeometry','IcosahedronGeometry','ConeGeometry'].includes(geo.type))return
  const count=o.isInstancedMesh?o.count:1
  for(let i=0;i<count;i++){
   if(o.isInstancedMesh){o.getMatrixAt(i,mat);mat.premultiply(o.matrixWorld)}
   else mat.copy(o.matrixWorld)
   aabb.copy(geo.boundingBox).applyMatrix4(mat)
   const {min,max}=aabb
   if(min.x>235||min.z>510||max.x< -235||max.z< -495||max.y< -2||min.y>95)continue
   const e=mat.elements
   if(box&&Math.abs(e[1])+Math.abs(e[9])+Math.abs(e[4])+Math.abs(e[6])<.00001){
    const l=Math.hypot(e[0],e[2]),w=Math.hypot(e[8],e[10])
    if(!l||!w)continue
    aabb.getCenter(corner)
    add({left:min.x,right:max.x,near:min.z,far:max.z,bottom:min.y,top:max.y,foliage,
     x:corner.x,z:corner.z,cos:e[0]/l,sin:e[2]/l,
     hx:l*(geo.boundingBox.max.x-geo.boundingBox.min.x)/2,hz:w*(geo.boundingBox.max.z-geo.boundingBox.min.z)/2})
   }else if(o.isInstancedMesh||geo.attributes.position.count>100&&max.x-min.x<8&&max.z-min.z<8){
    // Only expand the detailed triangles of nearby cylinders, inclined
    // rails, etc. The instanced meshes remain unchanged in the renderer.
    add({left:min.x,right:max.x,near:min.z,far:max.z,bottom:min.y,top:max.y,foliage,geo,matrix:mat.clone()})
   }else faces(geo,mat,add,o.userData.walkMask)
  }
 })
 const empty=[]
 function expand(obj){
  if(!obj.faces){
   obj.faces=[]
   faces(obj.geo,obj.matrix,f=>obj.faces.push(f))
  }
  return obj.faces
 }
 return {terrain,ground,expand,near:(x,z)=>cells.get(key(x,z))||empty}
}

function inside(t,x,z){
 const {a,b,c,det}=t
 if(Math.abs(det)<1e-10)return false
 const dx=x-a.x,dz=z-a.z
 const u=(dx*(c.z-a.z)-dz*(c.x-a.x))/det,v=(dz*(b.x-a.x)-dx*(b.z-a.z))/det
 return u>=-1e-6&&v>=-1e-6&&u+v<=1.000001
}
function boxDistance(b,x,z){
 const dx=x-b.x,dz=z-b.z
 const u=Math.max(0,Math.abs(dx*b.cos+dz*b.sin)-b.hx)
 const v=Math.max(0,Math.abs(dz*b.cos-dx*b.sin)-b.hz)
 return u*u+v*v
}

// Clip the triangle to the vertical range of the player before testing its
// projection. An inclined handrail must not become a wall across a landing.
function touches(t,x,z,lo,hi){
 if(inside(t,x,z)){
  const h=t.a.y+t.gx*(x-t.a.x)+t.gz*(z-t.a.z)
  if(h>=lo&&h<=hi)return true
 }
 const p=[t.a,t.b,t.c]
 for(let n=0;n<3;n++){
  const a=p[n],b=p[(n+1)%3],dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y
  if(a.y<lo&&b.y<lo||a.y>hi&&b.y>hi)continue
  let s=0,e=1
  if(dy!==0){
   s=Math.max(0,((dy>0?lo:hi)-a.y)/dy)
   e=Math.min(1,((dy>0?hi:lo)-a.y)/dy)
  }
  const f=Math.min(e,Math.max(s,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)))
  const u=a.x+dx*f-x,v=a.z+dz*f-z
  if(u*u+v*v<radius*radius)return true
 }
 // The clipped section itself can cross the disc far from the edges of
 // a large vertical wall. Evaluate the segments at the two clip planes.
 for(const h of [lo,hi]){
  if(h<=t.bottom||h>=t.top)continue
  let u,v
  for(let n=0;n<3;n++){
   const a=p[n],b=p[(n+1)%3]
   if((a.y>h)===(b.y>h))continue
   const f=(h-a.y)/(b.y-a.y),a1=a.x+f*(b.x-a.x)-x,b1=a.z+f*(b.z-a.z)-z
   if(u===undefined){u=a1;v=b1;continue}
   const dx=a1-u,dz=b1-v,r=Math.max(0,Math.min(1,-(u*dx+v*dz)/(dx*dx+dz*dz||1)))
   if((u+r*dx)**2+(v+r*dz)**2<radius*radius)return true
  }
 }
 return false
}

// Sweep a small volume from chest to lens. It encloses the near plane
// (near = .07 m), even when the camera grazes a thin rail or an edge.
// Clip a single interval of travel against the separating axes of each
// obstacle, so there are no blind spots between discrete samples.
function cameraSweep({near,expand,ground},showLeaves){
 const pad=.18
 const origin=new T.Vector3(),dir=new T.Vector3(),axis=new T.Vector3(),edge=new T.Vector3()
 const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),D=new T.Vector3()
 let enter,exit,best
 function clip(x,dx,lo,hi,r=pad){
  if(Math.abs(dx)<1e-12)return x>=lo-r&&x<=hi+r
  const a=(lo-r-x)/dx,b=(hi+r-x)/dx
  enter=Math.max(enter,Math.min(a,b))
  exit=Math.min(exit,Math.max(a,b))
  return enter<=exit
 }
 function box(b){
  enter=0;exit=best
  const x=origin.x-b.x,z=origin.z-b.z,c=b.cos,s=b.sin
  if(clip(origin.y,dir.y,b.bottom,b.top)&&
     clip(x*c+z*s,dir.x*c+dir.z*s,-b.hx,b.hx)&&
     clip(z*c-x*s,dir.z*c-dir.x*s,-b.hz,b.hz))best=enter
 }
 function project(a,b,c){
  const u=a.dot(axis),v=b.dot(axis),w=c.dot(axis)
  return clip(origin.dot(axis),dir.dot(axis),Math.min(u,v,w),Math.max(u,v,w),pad*axis.length())
 }
 function edgeAxes(a,b,c){
  edge.subVectors(b,a)
  const {x,y,z}=edge
  axis.set(0,-z,y)
  if(!project(a,b,c))return false
  axis.set(z,0,-x)
  if(!project(a,b,c))return false
  axis.set(-y,x,0)
  return project(a,b,c)
 }
 function triangle(a,b,c,mask){
  enter=0;exit=best
  if(!clip(origin.y,dir.y,Math.min(a.y,b.y,c.y),Math.max(a.y,b.y,c.y))||
     !clip(origin.x,dir.x,Math.min(a.x,b.x,c.x),Math.max(a.x,b.x,c.x))||
     !clip(origin.z,dir.z,Math.min(a.z,b.z,c.z),Math.max(a.z,b.z,c.z)))return
  axis.subVectors(b,a).cross(edge.subVectors(c,a))
  if(!project(a,b,c)||!edgeAxes(a,b,c)||!edgeAxes(b,c,a)||!edgeAxes(c,a,b))return
  if(mask&&!mask(origin.x+dir.x*enter,origin.z+dir.z*enter))return
  best=enter
 }
 // Read just the intersected cells of the original terrain grid. Reuse
 // the same diagonal as terrainSampler and the same cutouts as deck.js.
 const solid=(x,z)=>!cutout(x,z)
 function landscape(left,right,front,back){
  const {widthSegments:n,heightSegments:m,width:w,height:h}=ground.parameters
  const p=ground.attributes.position
  const x0=Math.max(0,Math.floor((left-p.getX(0))*n/w)),x1=Math.min(n-1,Math.floor((right-p.getX(0))*n/w))
  const z0=Math.max(0,Math.floor((front-p.getZ(0))*m/h)),z1=Math.min(m-1,Math.floor((back-p.getZ(0))*m/h))
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
   const k=j*(n+1)+i
   A.fromBufferAttribute(p,k);B.fromBufferAttribute(p,k+1)
   C.fromBufferAttribute(p,k+n+1);D.fromBufferAttribute(p,k+n+2)
   triangle(A,B,C,solid);triangle(B,C,D,solid)
  }
 }
 return function cameraDistance(x,y,z,dx,dy,dz,limit=4.5){
  best=Math.max(0,Math.min(4.5,limit))
  origin.set(x,y,z);dir.set(dx,dy,dz)
  const left=Math.min(x,x+best*dx)-pad,right=Math.max(x,x+best*dx)+pad
  const front=Math.min(z,z+best*dz)-pad,back=Math.max(z,z+best*dz)+pad
  const low=Math.min(y,y+best*dy)-pad,high=Math.max(y,y+best*dy)+pad
  if(ground)landscape(left,right,front,back)
  const i0=Math.floor(left/cell),j0=Math.floor(front/cell),leaves=showLeaves()
  for(let i=i0;i*cell<=right;i++)for(let j=j0;j*cell<=back;j++){
   for(const o of near(i*cell,j*cell)){
    if(o.bottom>high||o.top<low||o.left>right||o.right<left||o.near>back||o.far<front||!leaves&&o.foliage)continue
    // Each object is indexed in all cells touched by its padded bounds.
    // Test it only at the first overlapping cell of the query rectangle.
    if(i>i0&&o.left-radius<i*cell||j>j0&&o.near-radius<j*cell)continue
    if(o.geo){for(const t of expand(o))triangle(t.a,t.b,t.c,t.mask)}
    else if(o.a)triangle(o.a,o.b,o.c,o.mask)
    else box(o)
    if(!best)return 0
   }
  }
  return best
 }
}

export function createWalkWorld(root){
 const index=spatialIndex(root),{near,terrain,expand}=index
 let leaves=true
 const cameraDistance=cameraSweep(index,()=>leaves)
 function floor(x,z,limit){
  let top=terrain(x,z)
  function hit(t){
   if(t.top<=top||t.bottom>limit||!t.walk||!inside(t,x,z)||t.mask&&!t.mask(x,z))return
   const y=t.a.y+t.gx*(x-t.a.x)+t.gz*(z-t.a.z)
   if(y<=limit&&y>top)top=y
  }
  for(const o of near(x,z)){
   if(o.top<=top||o.bottom>limit||x<o.left-1e-5||x>o.right+1e-5||z<o.near-1e-5||z>o.far+1e-5||!leaves&&o.foliage)continue
   if(o.geo){for(const t of expand(o))hit(t)}
   else if(o.a)hit(o)
   else if(o.top<=limit&&boxDistance(o,x,z)<1e-10)top=o.top
  }
  return top
 }
 function blocked(x,z,lo,hi){
  for(const o of near(x,z)){
   if(o.top<=lo||o.bottom>=hi||x<o.left-radius||x>o.right+radius||z<o.near-radius||z>o.far+radius||!leaves&&o.foliage)continue
   if(o.geo){
    for(const t of expand(o))if(t.top>lo&&t.bottom<hi&&touches(t,x,z,lo,hi))return true
   }else if(o.a){
    if(!o.mask&&touches(o,x,z,lo,hi))return true
   }else if(boxDistance(o,x,z)<radius*radius)return true
  }
  return false
 }
 function spawn(x,z,y){
  const h=floor(x,z,y+.62)
  if(!Number.isFinite(h)||Math.abs(h-y)>1.35||blocked(x,z,h+stepUp,h+height))return null
  return {x,z,y:h,vy:0,grounded:true,jumps:0,flip:0}
 }
 function advance(p,dx,dz){
  const x=p.x+dx,z=p.z+dz
  if(x< -222||x>222||z< -484||z>493)return false
  const cap=p.grounded?stepUp:airGap
  const h=floor(x,z,p.y+cap)
  if(!Number.isFinite(h)||h>p.y+cap)return false
  // Do not climb a cut bank like a staircase. Real stair treads and
  // shoulders are separate meshes above the triangulated landscape.
  if(p.grounded&&h>p.y+.02&&h-p.y>Math.hypot(dx,dz)*1.05&&h===terrain(x,z))return false
  // Without a supporting tread the foot must clear obstacles before falling.
  // The step allowance would let a projecting lip (e.g. a car light) enter
  // above the foot, beyond the reach of the downward landing sweep.
  const atEdge=h<p.y-.38
  const feet=p.grounded&&!atEdge?h:p.y
  if(blocked(x,z,feet+(atEdge?airGap:cap),feet+height))return false
  p.x=x;p.z=z;p.y=feet
  if(atEdge&&!blocked(x,z,feet-.022,feet+.003))p.grounded=false
  return true
 }
 function tick(p,dx,dz,dt){
  if(dx||dz){
   if(!advance(p,dx,dz)){
    // Slide past a wall instead of cancelling both velocity components.
    for(const angle of [.39,-.39,.785,-.785,1.18,-1.18,1.45,-1.45]){
     const c=Math.cos(angle),s=Math.sin(angle)
     if(advance(p,(dx*c-dz*s)*c,(dz*c+dx*s)*c))break
    }
   }
  }
  if(p.grounded)return
  p.vy-=gravity*dt
  const y=p.y+p.vy*dt
  if(p.vy>0&&blocked(p.x,p.z,p.y+height-.001,y+height)){p.vy=0;return}
  let h=floor(p.x,p.z,p.y+airGap)
  // A landing can straddle the edge of a planter or parapet even when
  // the centre ray misses. Sweep the entire footprint down to first contact.
  if(p.vy<0&&h<p.y-.002){
   let lo=Math.max(h,y),hi=p.y+.013
   if(blocked(p.x,p.z,lo,hi)){
    for(let i=0;i<10;i++){
     const mid=(lo+hi)*.5
     if(blocked(p.x,p.z,mid,hi))lo=mid
     else hi=mid
    }
    h=hi
   }
  }
  if(y<=h&&p.vy<=0){p.y=h;p.vy=0;p.grounded=true}
  else p.y=y
 }
 function step(p,dx,dz,dt,jump=false){
  // A second press is available once per actual take-off. Walking off
  // a kerb does not recharge it. Integrate both impulses with the same
  // head, foot and wall sweeps used by normal walking.
  if(jump&&p.grounded){p.vy=4.82;p.grounded=false;p.jumps=1}
  else if(jump&&p.jumps===1){
   p.vy=5.42;p.jumps=2;p.flip=0
  }
  const n=Math.max(1,Math.ceil(dt*90),Math.ceil(Math.hypot(dx,dz)/.069))
  for(let i=0;i<n;i++){
   tick(p,dx/n,dz/n,dt/n)
   if(p.grounded){p.jumps=0;p.flip=0}
   else if(p.jumps===2)p.flip=Math.min(1,p.flip+dt/n/.67)
  }
 }
 return {spawn,step,floor,blocked,cameraDistance,setLeaves(on){leaves=on}}
}
