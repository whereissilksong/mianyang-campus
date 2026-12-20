// Routes in the local frame of the second track, in guide pixels. The fork
// behind 远翔楼 and the lower housing streets are inferred from the aerial view.
import * as T from 'three'
import {unit,X,Z,rad} from './places.js'
import {root,texture,tree,anchor,shape,box,sign,plane} from './shapes.js'
import {localHill,elevation,bankHeight,nearest,BASE,RISE,stairs,shortcut,familyDepth,familyEdge,fieldLaneLift} from './hill.js'
import {shadeTree} from './hill-verges.js'
import {markings} from './hill-markings.js'
import {gymClear,gymRoute} from './gym-route.js'

const roads=[
 // From the gym road past 远翔楼 and the top of the narrow stairs.
 [13,[-82,291],[-57,313],[-16,338],[41,372],[56,374],[72,345],[81,324],[98,305],[119,251],[159,163],[186,121],[211,65]],
 [16,[-140.66,303.74],[-128,294],[-92,292],[-82,291],[-76.7,288.8]],
 [9,[-142,294],[-137,301],[-131,309]],
 // Foot of the long-stair plaza to the vehicle junction at the blue rail.
 [12,[-82,291],[-90,276],[-95,258],[-98,245],[-104,234],[-104,223]],
 // The visitor side of the refectory and the exposed end of field 2.
 [12,[-199,-76],[-180,-66],[-165,-47],[-158,-53],[-136,-74],[-130,-85],[-130,-97]],
 [10,[-199,-105],[-199,-76],[-199,-35],[-181,-25],[-165,-47]],
 [7,[-181,-25],[-176,1],[-167,26],[-157,50],[-150,61],[-143,67],[-126,77],[-118,80.2],[-114,82.65],[-111,85],[-109,88],[-107,91],[-96,96],[-64,99],[-48,115],[-44,150],[-38,183],[-23,220],[-7,237],[6,266],[32,292],[39,301],[47,307],[61,315],[81,324]],
 [7,[-64,99],[-40,94],[64,94],[102,94],[125,82],[141,69],[154,52],[162,34]],
 [7,[-10,240],[-7,237],[14,215],[48,193],[68,172],[102,94]],
 [8,[-38,183],[10,181],[53,181],[68,172]],
 [9,[68,172],[38,253],[32,292]],
 [7,[162,34],[177,26],[194,41],[211,65]],
 // Residence side paths and single-storey classrooms.
 [5,[159,163],[166,143],[144,133],[119,121],[102,94]],
 [5,[123,242],[119,231],[85,214.25],[59,206],[48,193]],
 [7,[98,305],[122,314],[136,315],[176,346],[203,370],[211,381]],
 [6,[122,314],[100,347],[78,378],[59,413],[91,433],[125,452],[156,470]],
 [6,[160,334],[138,368],[97,437]],
 [6,[193,360],[172,393],[134,457]],
 [7,[-199,-76],[-210,-76]],
 [5,[125,82],[144,80]],[5,[68,172],[102,168]],[5,[38,253],[59,257]],
 [5,[198,95],[184,98]],[5,[147,188],[143,187]],[5,[109,275],[99,276]]
]
// Walled strip behind the canteen and the footpaths between the second
// field and Yuanxiang. These use the same grade and mask as the main walk.
const carLane=[10.5,[-199,-105],[-199,-120],[-204,-125],[-333,-125]]
roads.push(carLane,
 [4.6,[64,94],[67,133],[63,154],[68,172]],
 [4.6,[67,133],[85,133]],
 [4.6,[14,215],[20,221],[17,239],[12,252],[12,263],[6,271]],
 [4.6,[20,221],[34,218],[50.96,218]],
 // Paved recess for the bench on the garden walk.
 [4.6,[10.5,265],[22,267.4]])
// Lay out the entrance aprons in each facade's frame, then transform into
// the same plan as the adjoining paths. The third apron meets the shop wall.
function apron(u,v,angle,halfLength,offset,width){
 const a=(angle+14)*rad,c=Math.cos(a),s=Math.sin(a)
 const l=(u-449)*.97029573-(v-181)*.2419219,k=(u-449)*.2419219+(v-181)*.97029573
 const at=x=>[l+(x*c-offset*s)/unit,k+(x*s+offset*c)/unit]
 roads.push([width/unit,at(-halfLength),at(halfLength)])
}
apron(465,455,40,9.8,12.85,5.8)
apron(465,455,40,5.35,-24.28,3.24)
apron(648,514,108,21.9,9.15,6.94)
// The lane at the red retaining wall turns north past the blue railing.
// Allow a neck between the end of the west teaching wing and the fence.
// The light stone plaza branches from the inside of the corner.
const [gu,gv]=gymRoute.at(-1)
const start=[(gu-449)*.97029573-(gv-181)*.2419219,(gu-449)*.2419219+(gv-181)*.97029573]
const corner=Array.from({length:11},(_,i)=>{
 const a=i*Math.PI/20
 return [-116+12*Math.sin(a),223+12*Math.cos(a)]
})
const junction=[16.45,[start[0]-1.9,start[1]],...corner,[-104,204]]
const taper=[13.45,[-104,204],[-106.85,192]]
const northLane=[10.35,[-106.85,192],[-108.8,185],[-110.1,174],[-110.35,163],[-110.35,150],[-110.35,124],[-109.6,110],[-107,97],[-107,91]]
const fieldLane=[8.55,[-107,91],[-109,88],[-111,85],[-114,82.65],[-118,80.2],[-126,77],[-143,67],[-150,61],[-157,50],[-167,26],[-176,1],[-181,-25],[-191,-29],[-196,-33],[-199,-39],[-199,-105]]
const courtLink=[15,[-105,118],[-89,118],[-67,118],[-48,115]]
// Paved apron across the end of the teaching wing, up to the through lane.
const endApron=[13,[-101,142],[-77,136],[-58,132],[-46,132]]
roads.push(junction,taper,northLane,fieldLane,courtLink,endApron)
const lower=[
 [9,[-379,119],[-343,116],[-308,111],[-280,107],[-247,103],[-210,97],[-183,94],[-163,92]],
 [7,[-346,-2],[-210,-2],[-191,45],[-183,94]],
 [7,[-327,-2],[-312,59],[-307,111],[-298,159],[-285,211]],
 [7,[-270,-2],[-254,64],[-254,103],[-236,174],[-229,208]],
 [6,[-201,96],[-182,175],[-174,208]],
 [8,[-379,119],[-376,167],[-365,190]],
 [7,[-285,211],[-229,208],[-162,208],[-130,203],[-126,156],[-126,99],[-143,96],[-163,92]]
]

// Continuous curb strokes meet at every junction. Paint all outside bands
// before the inlays so a side road never leaves a curb across the through road.
const stairAngle=Math.atan2(stairs[1][1]-stairs[0][1],stairs[1][0]-stairs[0][0])
const stairCos=Math.cos(stairAngle),stairSin=Math.sin(stairAngle)
apron(...stairs[1],stairAngle/rad-90,4.9,1.78,3.58)
function paint(c,routes,x,z,scale){
 c.scale(scale,scale)
 c.translate(449-x,181-z)
 c.rotate(-14*rad)
 c.lineCap='round';c.lineJoin='round'
 function line([width,...p],shrink,shade){
  c.beginPath()
  for(const [i,point] of p.entries())i?c.lineTo(...point):c.moveTo(...point)
  c.strokeStyle=shade;c.lineWidth=width-shrink;c.stroke()
 }
 for(const [trim,color] of [[0,'#b4a793'],[.46,'#fff6dc'],[1.59,'#c5b7a7']]){
  for(const path of routes)line(path,trim,color)
 }
 for(const r of routes)line(r,2.06,r[0]>=10?'#ded7cb':'#e4dacf')
 // Staggered expansion joints in the stone, restricted to paved pixels.
 c.globalCompositeOperation='source-atop'
 c.beginPath()
 for(let j=-75;j<=250;j++){
  const y=j*2
  c.moveTo(-402,y);c.lineTo(256,y)
  for(let i=-101;i<66;i++){
   const x=i*4+(j%2)*2
   c.moveTo(x,y);c.lineTo(x,y+2)
  }
 }
 c.strokeStyle='#897e7357';c.lineWidth=.102;c.stroke()
 if(routes===roads){
  // Paint all road beds together so branch lines do not cross the lane.
  const lanes=[junction,taper,northLane,fieldLane,carLane]
  for(const road of lanes)line(road,1.23,'#707981')
  for(const road of lanes)line(road,1.76,'#f7f3e7')
  for(const road of lanes)line(road,2.36,'#94999f')
  c.save()
  c.lineCap='butt'
  c.setLineDash([3.78,6.87])
  const route=[...junction.slice(1),...taper.slice(2),...northLane.slice(2),...fieldLane.slice(2)]
  line([1,...route],.72,'#f5d684')
  c.restore()
  // The terrace must terminate at the last riser, not cover the last flight.
  c.save()
  c.rotate(14*rad);c.translate(stairs[1][0]-449,stairs[1][1]-181);c.rotate(stairAngle)
  c.globalCompositeOperation='destination-out'
  c.fillStyle='white';c.fillRect(-8/unit,-6.5/unit,8/unit,13/unit)
  c.globalCompositeOperation='source-over'
  c.fillStyle='#e4d4bf';c.fillRect(0,-6.5/unit,1.5/unit,13/unit)
  c.restore()
 }
}

// Keep the fascia of each paved stroke attached to the exact triangles
// supporting it. Clipping at the three grid directions prevents a long
// straight edge from cutting through a sloping path halfway along a block.
function pathEdges(routes,paths,x,z,dx,dz,cols){
 const faces=[],p=paths.geometry.attributes.position
 function edge(a,b){
  const [u,v]=localHill(...a),[U,V]=localHill(...b)
  const i=(u-x)/dx,j=(v-z)/dz,di=(U-u)/dx,dj=(V-v)/dz
  const cuts=[0,1]
  for(const [start,d] of [[i,di],[j,dj],[i+j,di+dj]]){
   for(let k=Math.floor(Math.min(start,start+d))+1;k<Math.max(start,start+d);k++)cuts.push((k-start)/d)
  }
  cuts.sort((a,b)=>a-b)
  function point(t){
   const a=i+di*t,b=j+dj*t,m=Math.floor(a),n=Math.floor(b),f=a-m,g=b-n
   const k=m+n*(cols+1),A=p.getY(k),B=p.getY(k+1),C=p.getY(k+cols+1),D=p.getY(k+cols+2)
   const y=f+g<=1?(1-f-g)*A+f*B+g*C:(f+g-1)*D+(1-f)*C+(1-g)*B
   return [X(u+t*(U-u)),y-.002,Z(v+t*(V-v))]
  }
  let l=point(0)
  for(const t of cuts.slice(1)){
   const r=point(t)
   const inside=q=>paths.userData.walkMask(q[0],q[2])
   if(inside(l)&&inside(r)){
    // The east wing now sits a storey below the path. At every terrain
    // triangle crossing take the retaining face into the actual soil.
    const low=([x,y,z])=>[x,Math.min(y-1.55,bankHeight(x/unit+432,z/unit+1025)-.24),z]
    faces.push(...l,...r,...low(l),...low(l),...r,...low(r))
   }
   l=r
  }
 }
 for(const [w,...points] of routes){
  const r=w/2-.045
  for(const [k,[u,v]] of points.entries()){
   if(k){
    const [a,b]=points[k-1],h=Math.atan2(v-b,u-a)
    for(const s of [-r,r]){
     const x=s*Math.sin(h),z=-s*Math.cos(h)
     edge([a+x,b+z],[u+x,v+z])
    }
   }
   // Only the outside sweep of the bend is visible. Full circles would
   // duplicate hidden geometry at every point on a straight section.
   const heading=([x,z],[a,b])=>Math.atan2(b-z,a-x)
   const last=k===points.length-1
   const a=k?heading(points[k-1],points[k]):heading(points[0],points[1])+Math.PI
   const delta=last?0:heading(points[k],points[k+1])-a
   const sweep=k&&!last?Math.atan2(Math.sin(delta),Math.cos(delta)):Math.PI
   const start=a-Math.sign(sweep)*Math.PI/2
   const n=Math.ceil(Math.abs(sweep)*Math.max(3,r*.72))
   const pt=i=>[u+r*Math.cos(start+i*sweep/n),v+r*Math.sin(start+i*sweep/n)]
   for(let i=0;i<n;i++)edge(pt(i),pt(i+1))
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(faces,3))
 geo.computeVertexNormals()
 const kerb=new T.Mesh(geo,new T.MeshLambertMaterial({color:'#b4a793',side:T.DoubleSide}))
 kerb.name=paths.name+'Edging'
 kerb.receiveShadow=true
 root.add(kerb)
}

// The blue rail sits on a wide shelf on the school side, above the family
// streets. Its final leg narrows beside the uphill gym road. Mitre the
// backing at each corner, leaving the lower street and the gym lane clear.
function terraceBase(){
 const edge=familyEdge.map(([u,v])=>new T.Vector2(X(u),Z(v)))
 // Continue the high school shelf only as far as the start of the
 // downward grade. Beyond it the stepped wall follows the road.
 const [ex,ez]=localHill(-146,224)
 edge[edge.length-1].set(X(ex),Z(ez))
 const sides=edge.slice(1).map((q,i)=>{
  const d=q.clone().sub(edge[i]).normalize()
  return {n:new T.Vector2(d.y,-d.x),w:i===edge.length-2?1.07:5.72}
 })
 const back=edge.map((q,i)=>{
  const a=sides[i-1],b=sides[i]
  if(!a||!b)return q.clone().addScaledVector((a||b).n,(a||b).w)
  const dot=a.n.dot(b.n),k=(b.w-dot*a.w)/(1-dot*dot)
  return q.clone().addScaledVector(a.n,a.w-dot*k).addScaledVector(b.n,k)
 })
 // Widen the shelf only under the new corner. The lower housing streets
 // remain on the other side of the retaining wall 12 m below this shoulder.
 const rim=(l,c)=>{
  const [u,v]=localHill(l,c)
  return new T.Vector2(X(u),Z(v))
 }
 back.splice(back.length-2,1,rim(-103.57,235.5),rim(-145,235.5))
 const outline=new T.Shape([...edge,...back.reverse()].map(q=>new T.Vector2(q.x,-q.y)))
 const geo=new T.ExtrudeGeometry(outline,{depth:21,bevelEnabled:false})
 geo.rotateX(-Math.PI/2)
 geo.translate(0,BASE+RISE-.18-21,0)
 const base=new T.Mesh(geo,new T.MeshLambertMaterial({color:'#bba994'}))
 base.name='familyTerraceBase'
 base.receiveShadow=true
 root.add(base)
}

// Follow the same triangles as the landscape, including the grade at the far
// classrooms. Use separate surfaces for the school and the recessed housing.
function paving(routes,left,top,cols,rows,scale){
 const dx=2080/300,dz=2660/406
 const x=left*dx-608,z=top*dz-305,w=cols*dx,d=rows*dz
 const map=texture(Math.round(w*scale),Math.round(d*scale),c=>paint(c,routes,x,z,scale))
 const geo=new T.PlaneGeometry(w*unit,d*unit,cols,rows)
 geo.rotateX(-Math.PI/2)
 const p=geo.attributes.position
 for(let i=0;i<p.count;i++){
  const u=x+(i%(cols+1))*dx,v=z+Math.floor(i/(cols+1))*dz
  let y=elevation(u,v,true)+.093
  if(routes===roads){
   if(v>370&&v<515&&u>450&&u<650)y=Math.max(y,elevation(u,v)+.093)
   // A terrace cap covers the steep shoulder along the blue fence.
   if(Math.hypot(u-shortcut[2][0],v-shortcut[2][1])<15)y=BASE+RISE+.093
   if(familyDepth(u,v)>-22&&u<435&&v<472)y=BASE+RISE+fieldLaneLift((u-449)*.2419219+(v-181)*.97029573)+.115
   const dist=Math.hypot(u-stairs[1][0],v-stairs[1][1])
   if(dist<25)y=Math.max(y,BASE+RISE+.093+(.27-.093)*Math.min(1,(25-dist)/12))
   // Cut back the stair landing's raised shoulder at the road mouth.
   if(!gymClear(u,v,3.5))y=Math.min(y,BASE+RISE+.093)
  }
  p.setY(i,y)
 }
 geo.computeVertexNormals()
 const material=new T.MeshLambertMaterial({map,alphaTest:.37})
 const paths=new T.Mesh(geo,material)
 paths.name=routes===roads?'upperPaths':'familyPaths'
 // The paving texture is transparent away from the painted routes.
 // Its collision mask follows the same rounded strokes, even without a DOM.
 const segments=routes.flatMap(([width,...points])=>points.slice(1).map((b,i)=>[width/2,points[i],b]))
 paths.userData.walkMask=(px,pz)=>{
   const u=px/unit+432-449,v=pz/unit+1025-181
   if(routes===roads){
    const dx=px-X(stairs[1][0]),dz=pz-Z(stairs[1][1])
    const end=stairCos*dx+stairSin*dz
    if(end<1.5&&end> -8&&Math.abs(stairCos*dz-stairSin*dx)<6.5)return end>=0
   }
   const a=u*.97029573-v*.2419219,b=u*.2419219+v*.97029573
   return segments.some(([r,start,end])=>nearest(a,b,start,end)[1]<=r)
 }
 paths.position.set(X(x+w/2),0,Z(z+d/2))
 paths.receiveShadow=true
 root.add(paths)
 pathEdges(routes,paths,x,z,dx,dz,cols)
}
// Aerial of the end of the teaching wing. Align the paired transverse
// markings and the grated drain with the carriageway in the narrow section.
function wingJunction(){
 const ink=markings()
 const at=(d,w)=>{
  const c=151-d/unit
  const l=-110.35+Math.max(c-150,0)*.05
  const [u,v]=localHill(l+w*.636/unit,c)
  return [X(u),BASE+RISE+fieldLaneLift(c)+.115,Z(v)]
 }
 for(const start of [-6.6,3.2])ink.comb(at,-10,12,start)
 ink.grate(at,10.3)
 ink.finish()
 // Shade the garden approach and keep the canopies off the track.
 const grove=[[-87,105],[-78,106],[-67,105],[-59,111],
  [-90,130],[-80,129],[-66,126],[-57,124.5]]
 for(const [i,[l,c]] of grove.entries()){
  const [u,v]=localHill(l,c)
  const g=anchor(X(u),bankHeight(u,v),Z(v),-14)
  shadeTree(g,0,.06,0,i,1.17+i%3*.18)
  for(const s of [-1,1])shape(g,'shrub',i%2?'#587d37':'#7a9c42',s*.83,.46,0,1.72,.91,1.42,0,'leaves')
 }
 // Freestanding display at the inside of the junction.
 const [u,v]=localHill(-95,104)
 const screen=anchor(X(u),bankHeight(u,v),Z(v),-46)
 box(screen,'#617580',0,1.68,0,.295,3.5,.28)
 box(screen,'#c4cdca',0,3.05,0,4.1,2.46,.25)
 box(screen,'#364553',0,3.05,-.131,3.93,2.3,.031)
 // The display in the walking video cycles school messages. Use a generic
 // campus title, as individual lines cannot be read reliably at this scale.
 const board=texture(512,288,c=>{
  c.fillStyle='#d32e23';c.fillRect(0,0,512,288)
  c.fillStyle='#fff5dd';c.beginPath();c.moveTo(0,102);c.lineTo(512,12)
  c.lineTo(512,198);c.lineTo(0,256);c.closePath();c.fill()
  c.fillStyle='#b32322';c.font='bold 43px Microsoft YaHei';c.textAlign='center'
  c.fillText('四川省绵阳中学',256,131)
  c.font='25px Microsoft YaHei';c.fillText('高 三 园 区',256,173)
 })
 plane(screen,board,0,3.05,.146,3.93,2.3)
 const [a,b]=localHill(-71,104)
 const post=anchor(X(a),bankHeight(a,b),Z(b),-26)
 box(post,'#87513d',0,1.67,0,.154,3.34,.154)
 for(const [i,name] of ['第二运动场','远翔楼','体育馆'].entries()){
  const f=anchor(0,2.86-i*.34,0,62*i,post)
  box(f,'#884b37',-.49,0,0,1.56,.28,.09)
  sign(f,name,-.49,0,.049,1.04,.181,'#fff7da','transparent')
 }
 for(let j=0;j<5;j++)shape(screen,'shrub',j%2?'#649050':'#769e4d',j*.77-1.54,.43,0,1.16,.86,1.26,0,'leaves')
}
function vergeTrees(){
 const rows=[
  [-184,-94,-183,-73],[-182,-47,-177,-39],[-103,110,-75,111],
  [-63,139,-48,186],[-57,117,-33,116],
  [-26,196,12,196],[0,233,23,211],[20,259,29,228],
  [54,233,66,198],[80,169,99,129],[114,99,127,91],
  [134,267,183,158],[53,288,75,229],[100,206,125,154],
  [-113,240,-108,272],[-128,273,-107,279],[-43,337,27,378],
  [-334,8,-284,8],[-351,148,-338,185],[-190,200,-139,193]
 ]
 for(const [k,[a,b,x,y]] of rows.entries()){
  const count=Math.ceil(Math.hypot(x-a,y-b)/14)
  for(let i=0;i<=count;i++){
   const l=a+(x-a)*i/count,c=b+(y-b)*i/count
   const [u,v]=localHill(l,c)
   const close=routes=>routes.some(([w,...pts])=>pts.slice(1).some((p,j)=>nearest(l,c,pts[j],p)[1]<w/2+4.8))
   if(close(roads)||close(lower)||Math.abs(familyDepth(u,v))<6||!gymClear(u,v,3))continue
   tree(u,v,.84,k%5===1?'fir':(k+i)%11===2?'gold':'normal')
  }
 }
}
export function upperPaths(){
 terraceBase()
 wingJunction()
 paving(roads,100,61,102,81,4)
 paving(lower,100,79,45,44,4)
 vergeTrees()
}
