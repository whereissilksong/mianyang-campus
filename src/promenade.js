import * as T from 'three'
import {approach,elevation,nearest,clamp} from './hill.js'
import {root,anchor,box,round,shape} from './shapes.js'
import {X,Z,unit,rad} from './places.js'
import {fieldStairs} from './field-stairs.js'
import {reliefWalk} from './relief.js'
import {granitePaving,pavingRepeat,projectPaving,walkwayMaterial,pathFoundations,westMouth,westWidth,eastMouth,eastWidth,eastAngle,eastTurn} from './paving.js'

// Keep the red insert a constant width through the entrance flare, bends
// and forecourt. Extra pavers on the sides are cropped to each cross section.
const avenueColumns=18,avenueSpan=avenueColumns*.9
function avenuePaving(){
 return granitePaving(avenueColumns,(c,w,h)=>{
  const scale=w/avenueSpan
  c.fillStyle='#783f3b'
  c.fillRect(w/2-.167*scale,0,.334*scale,h)
  c.fillStyle='#9e4841'
  c.fillRect(w/2-.151*scale,0,.302*scale,h)
  for(const side of [-1,1]){
   c.save()
   c.translate(w/2+side*3.15*scale,h/2)
   c.rotate(Math.PI/4)
   c.fillStyle='#7d3d38'
   c.fillRect(-.30*scale,-.30*scale,.60*scale,.60*scale)
   c.fillStyle='#a34940'
   c.fillRect(-.286*scale,-.286*scale,.572*scale,.572*scale)
   c.restore()
  }
  c.fillStyle='#61292969'
  for(let y=0;y<h;y+=h/6)c.fillRect(w/2-.165*scale,y,.33*scale,1.1)
 })
}
const avenues=[
 [approach.slice(0,7),[3.68,3.69,10.34,12.56,12.93,13.4,14]],
 [approach.slice(7,10),[14,14.47,15]]
]
// Fade the approach height under the last course of the main avenue.
// Side paths never cover its centreline or carry stripes across a fork.
function joinLift(u,v,lift){
 // The coarser terrain triangles round off the lower end of this incline.
 // Feather the crosswalk by 18 mm so the lawn never pierces the tiles.
 lift+=.018*clamp(1-Math.abs(v-1133)/4)
 if(u>481||v<1116)return lift
 let edge=Infinity
 for(const [points,widths] of avenues)for(let i=1;i<points.length;i++){
  const [t,d]=nearest(u,v,points[i-1],points[i])
  edge=Math.min(edge,d*unit-(widths[i-1]*(1-t)+widths[i]*t)/2)
 }
 return .068+(lift-.068)*clamp((edge+.35)/.62)
}
function buildRoad(foundations,path,width,material,lift=.079,landing,rightEdge){
 const pts=path.map(([u,v])=>new T.Vector2(u,v))
 const tiled=material===walkwayMaterial()
 const verts=[],idx=[],uv=[],edges=[]
 let length=0
 function left(i){
  const l=pts[i+1].clone().sub(pts[i]).normalize()
  return new T.Vector2(-l.y,l.x)
 }
 for(let i=0;i<pts.length;i++){
  const a=left(Math.max(0,i-1)),b=left(Math.min(i,pts.length-2))
  const normal=a.add(b).normalize()
  const half=(Array.isArray(width)?width[i]:width)/unit/2
  // The three ends adjoining 六艺楼 and 风华苑 are cut across the exact
  // stair line. A normal to the sloping centreline leaves a triangular hole.
  const meetsStairs=!tiled&&(i===pts.length-1||i===0&&path===avenues[1][0])
  edges.push(meetsStairs?new T.Vector2(half,0):normal.multiplyScalar(half/normal.dot(b)))
 }
 const cols=10
 for(let i=0;i<pts.length-1;i++){
  const dist=pts[i].distanceTo(pts[i+1])*unit,n=Math.ceil(dist/.77)
  for(let k=i?1:0;k<=n;k++){
   const t=k/n,p=pts[i].clone().lerp(pts[i+1],t),d=edges[i].clone().lerp(edges[i+1],t)
   for(let j=0;j<=cols;j++){
    const v=p.clone().addScaledVector(d,2*j/cols-1)
    const index=verts.length/3
    let y=elevation(v.x,v.y)+(tiled?joinLift(v.x,v.y,lift):lift)
    if(landing!==undefined&&i===pts.length-2){
     const f=clamp(1-(1-t)*dist/3)
     y+=(landing-y)*f*f*(3-2*f)
    }
    if(rightEdge&&j===cols)rightEdge.push(new T.Vector3(X(v.x),y,Z(v.y)))
    verts.push(X(v.x),y,Z(v.y))
    if(!tiled){
     const span=width[i]+(width[i+1]-width[i])*t
     uv.push(.5+(j/cols-.5)*span/avenueSpan,(length+t*dist)/pavingRepeat)
    }
    if((i||k)&&j)idx.push(index-cols-2,index-1,index,index-cols-2,index,index-cols-1)
   }
  }
  length+=dist
 }
 const geometry=new T.BufferGeometry()
 geometry.setIndex(idx);geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 projectPaving(geometry)
 geometry.computeVertexNormals()
 const mesh=new T.Mesh(geometry,walkwayMaterial())
 mesh.name=tiled?'pedestrianWalk':'mainAvenue'
 foundations.add(geometry,cols)
 mesh.receiveShadow=true;root.add(mesh)
 if(!tiled){
  // Reuse the exact surface and triangle indices for the narrow red inlay.
  // Its station coordinates bend with the path without skewing the granite
  // or introducing a second collision surface along the red course.
  const lines=new T.BufferGeometry()
  lines.setIndex(geometry.index)
  for(const key of ['position','normal'])lines.setAttribute(key,geometry.attributes[key])
  lines.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const mark=new T.Mesh(lines,material)
  mark.name='avenueInlay'
  mark.userData.noWalk=mark.receiveShadow=true
  root.add(mark)
 }
}
function raisedGarden(){
 const ledge=8.9,low=5.8,stone='#ddcbb7',trim='#f6e9d6'
 // Twin flights to the pavilion garden and the Mingzhi side walk.
 for(const [x,w] of [[531,16.6],[639,11.6]]){
  const g=anchor(X(x),low,Z(1319))
  const d=36*unit/20,r=(ledge-low)/20
  // Make continuous landings between the garden paths and the court apron.
  box(g,trim,0,-.33,1.86,w,.90,3.82)
  box(g,stone,0,2.64,-17.36,w,1.14,1.63)
  for(let k=0;k<20;k++){
   const z=-(k+.5)*d,y=r*(k+1)+.11
   // Each tread and riser rests on a continuous core under the entire run.
   box(g,k%2?'#d4bbaa':'#e0cdbd',0,(y-.8)/2,z,w,y+.8,d)
   box(g,trim,0,y-.005,z+d*.5-.04,w,.04,.087)
  }
  for(const s of [-1,1]){
   box(g,'#c7ad99',s*w*.5,1.4,-18*unit-.056,.44,1.25,16.97,0,'body',0,10.6)
   box(g,'#788489',s*w*.504,2.81,-18*unit,.09,.1,16.86,0,'body',0,10.6)
   for(let i=0;i<=7;i++)round(g,'#878886',s*w*.504,2.37+3.1*(i/7-.5),-36*i*unit/7,.095,.93)
  }
 }
 for(const [a,b] of [[485,513],[549,626.5],[651.5,683]]){
  const g=anchor(X((a+b)*.5),ledge,Z(1311)),w=(b-a)*unit
  box(g,'#c2a994',0,-1.92,-5.96,w,3.91,12.31)
  box(g,'#b4cf81',0,-.03,-5.94,w,.24,11.98,0,'leaves')
  box(g,stone,0,-1.44,.32,w,3.25,.57)
  box(g,trim,0,.24,.32,w+.1,.21,.72)
  for(let j=0;j<3;j++)box(g,'#cebfa8',0,-.65-j*.81,.601,w,.066,.064)
  box(g,'#74a53d',0,.44,-.58,w-.06,.91,1.41,0,'leaves')
  const n=Math.floor(w/5.68)
  for(let k=0;k<n;k++){
   const x=w*((k+.5)/n-.5)
   round(g,'#745133',x,2.53,-2.96,.37,5.1)
   shape(g,'crown',k%2?'#439557':'#629d48',x,5.77,-2.96,5.68,6.09,5.83,0,'leaves')
   shape(g,'shrub','#6eac48',x,4.78,-1.87,5.51,3.97,4.68,0,'leaves')
  }
 }
}
export function promenade(){
 const main=avenuePaving(),stone=walkwayMaterial()
 const foundations=pathFoundations(),road=(...args)=>buildRoad(foundations,...args)
 const edge=[]
 road(...avenues[0],main,.079,undefined,edge)
 road(...avenues[1],main)
 road([[445,1412],[462,1409.80],[471.79,1410.06]],9.3,stone,.12,5.40)
 // Both upper stair edges run along v=1283. Lay the last full course
 // across their entire width without draping a diagonal over the treads.
 const top=1283-4.35/(2*unit)
 road([[462,1288],[490,1282],[511,top],[551,top],[605,1277],[625,top],[639+5.8/unit,top]],4.35,stone,.114)
 road([[450,1210],[470,1210]],3.39,stone,.121)
 road([[608,1164],[621,1166],[630,1169],[636.30,1174.59],[641.35,1171.90]],[6,6,6,7.1,7.1],stone,.113)
 road([[639,1280],[628,1253],[626,1203],[627,1154],eastTurn,eastMouth],eastWidth,stone,.095)
 road([westMouth,[315,1110],[322,1121],[333,1132],[392,1140],[439,1138],[505,1136],[565,1136]],westWidth,stone,.095)
 // This short ramp touches two different roads. Place both ends on their
 // actual edges, with the last section normal to the oblique clinic path.
 const c=Math.cos(eastAngle),s=Math.sin(eastAngle)
 const mouth=d=>[eastMouth[0]+(5.6*c-d*s)/unit,eastMouth[1]+(5.6*s+d*c)/unit]
 const flare=2*(565-559)*unit
 road([[559,1136-westWidth/(2*unit)],[559,1127.5],[559.46,1125.47],mouth(4.6),mouth(eastWidth/2)],
   [flare,flare,5.1,4.7,4.6],stone,.095)
 // The three approaches enclose a small triangular landing at the upper
 // garden gate. Follow the grade under the shared edge, not the lawn.
 road([[563.2,1129],[584,1134.75]],[6.44,1.15],stone,.088)
 road([[462,1327],[486,1326],[532,1323],[639,1323],[681,1329]],3.24,stone,.12)
 // Start at the foot of the auditorium steps, perpendicular to the facade.
 road([[421.65,1436.16],[440,1440.4]],7.7,stone,.121)
 road([[437,1220],[455,1212]],6.52,stone,.139)
 road([[300,1640],[314,1672],[337,1695]],4.69,stone,.13)
 // Use one continuous turn beside 六艺楼. The northern end meets the
 // diagonal edge of the west ramp, not its centreline.
 const inset=westWidth/(2*Math.SQRT2*unit)
 road([[328-inset,1127+inset],[314,1141],[310,1155],[304,1220],[308.9,1282],[310,1292],
   [313.8,1295.6],[320,1297.3],[333,1299],[365,1300],[380,1298.9],[396,1299],[422,1312],[438,1330],[462,1330]],
   [4.9,4.9,4.9,4.9,4.9,4.9,4.05,3.7,3.18,3.18,3.18,3.18,3.18,3.18,3.18],stone,.095)
 road([[392,1550],[413,1551]],4.6,stone,.123)
 road([[431,1460],[443,1461]],4.71,stone,.126)
 root.add(foundations.mesh())
 fieldStairs(edge,stone)
 reliefWalk(edge,stone)
 raisedGarden()
 // Align the tree strips with the edge of the walk and the courts, leaving the crossing clear.
 for(let j=1;j<14;j++){
  const v=1329+j*12.83
  if(Math.abs(v-1410)<15)continue
  const u=approach[5][0]+(1415-v)*(v>1415?.2647:.187)+19.1
  const g=anchor(X(u),elevation(u,v),Z(v),13)
  box(g,'#f1e4d2',0,.1,0,2.68,.32,4.08)
  box(g,'#86b24c',0,.29,0,2.44,.17,3.92,0,'leaves')
  round(g,'#886445',0,2.34,0,.38,4.62)
  shape(g,'crown',j%2?'#4b8946':'#639636',0,5.39,0,5.95,6.34,6.08,0,'leaves')
 }
}
