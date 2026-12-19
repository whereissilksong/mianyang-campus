// Routes in the local frame of the second track, in guide pixels. The fork
// behind 远翔楼 and the lower housing streets are inferred from the aerial view.
import * as T from 'three'
import {unit,X,Z,rad} from './places.js'
import {root,texture,tree} from './shapes.js'
import {localHill,elevation,nearest,BASE,RISE,stairs,shortcut,familyDepth,familyEdge} from './hill.js'
import {gymClear,gymRoute} from './gym-route.js'

const roads=[
 // From the gym road past 远翔楼 and the top of the narrow stairs.
 [13,[-82,291],[-57,313],[-16,338],[41,372],[56,374],[72,345],[81,324],[98,305],[119,251],[159,163],[186,121],[211,65]],
 [16,[-140.66,303.74],[-128,294],[-92,292],[-82,291],[-76.7,288.8]],
 [9,[-142,294],[-137,301],[-131,309]],
 [9,[-82,291],[-94,267],[-99,236],[-107,198],[-110,165],[-110,137],[-107,107],[-96,96]],
 // The visitor side of the refectory and the exposed end of field 2.
 [12,[-199,-76],[-180,-66],[-165,-47],[-158,-53],[-136,-74],[-130,-85],[-130,-97]],
 [10,[-199,-105],[-199,-76],[-199,-35],[-181,-25],[-165,-47]],
 [7,[-181,-25],[-172,0],[-168,25],[-162,41],[-151,57],[-136,69],[-125,76],[-115,80.5],[-104,87],[-96,96],[-64,99],[-48,115],[-44,150],[-38,183],[-23,220],[-18,247],[3,269],[32,292],[39,301],[47,307],[61,315],[81,324]],
 [7,[-64,99],[-40,94],[64,94],[102,94],[125,82],[141,69],[154,52],[162,34]],
 [7,[-31,255],[-18,247],[14,215],[48,193],[68,172],[102,94]],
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
apron(465,455,40,6.1,-12.85,5.8)
apron(648,514,108,21.9,9.15,6.94)
// The last curve joins the grey carriageway rather than terminating on the
// stair apron. Keep the pedestrian forecourt to the west of the bend.
const approach=gymRoute.slice(-6).map(([u,v])=>[
 (u-449)*.97029573-(v-181)*.2419219,(u-449)*.2419219+(v-181)*.97029573
])
const junction=[17.3,...approach,roads[1][3],roads[1][4]]
roads.push(junction)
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
 for(const r of routes)line(r,2.06,r===roads[0]?'#aeb1b0':r[0]>=10?'#d8c2ab':'#e4d4bf')
 // Staggered expansion joints in the stone, restricted to paved pixels.
 c.globalCompositeOperation='source-atop'
 c.beginPath()
 for(let j=-50;j<=166;j++){
  const y=j*3
  c.moveTo(-402,y);c.lineTo(256,y)
  for(let i=-68;i<44;i++){
   const x=i*6+(j%2)*3
   c.moveTo(x,y);c.lineTo(x,y+3)
  }
 }
 c.strokeStyle='#89765958';c.lineWidth=.126;c.stroke()
 if(routes===roads){
  // Pale edge lines on the two-way lane, with the centre left open for walkers.
  for(const road of [roads[0],junction,carLane])line(road,2.38,'#f5ece0')
  for(const road of [roads[0],junction,carLane])line(road,3.08,'#a9adad')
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
    const low=q=>[q[0],q[1]-1.55,q[2]]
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
   // A terrace cap covers the steep shoulder along the blue fence.
   if(Math.hypot(u-shortcut[2][0],v-shortcut[2][1])<15)y=BASE+RISE+.093
   if(familyDepth(u,v)>-22&&u<435&&v<472)y=BASE+RISE+.115
   const dist=Math.hypot(u-stairs[1][0],v-stairs[1][1])
   if(dist<25)y=Math.max(y,BASE+RISE+.093+(.27-.093)*Math.min(1,(25-dist)/12))
   // Cut back the stair landing's raised shoulder at the road mouth.
   if(u>370&&!gymClear(u,v,3.5))y=Math.min(y,BASE+RISE+.093)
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
function vergeTrees(){
 const rows=[
  [-189,-101,-189,-80],[-182,-47,-177,-39],[-103,110,-75,111],
  [-94,167,-75,240],[-63,139,-48,186],[-57,117,-33,116],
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
 paving(roads,100,61,102,81,4)
 paving(lower,100,79,45,44,4)
 vergeTrees()
}
