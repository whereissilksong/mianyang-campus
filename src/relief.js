// Yucai Road. Warm sculpted stone, planting strip and red coping, based on
// the Sichuan Wenming photo. Figures illustrate the relief, without assigning names.
import * as T from 'three'
import {unit,rad} from './places.js'
import {groundFrame,reliefEdge} from './deck.js'
import {pathFoundations,projectPaving} from './paving.js'
import {apronPoint} from './field-stairs.js'
import {APRON} from './sports-levels.js'
import {elevation} from './hill.js'
import {root,box,shape,round,anchor} from './shapes.js'
// Leave the stair landing and its two cheek walls clear on the track side.
const {x:axis,from,to,thickness}=reliefEdge
export const wallLine=[from,to].map(z=>{
 const p=new T.Vector3(axis,0,z).applyMatrix4(groundFrame)
 return [p.x/unit+432,p.z/unit+1025]
})
const groves=['#497f40','#658e37','#527c30']
const reliefMaterial=new T.MeshLambertMaterial({color:'#d5ae72'})
const forms=new Map()
function carving(g,points,tint,height,depth){
 const mirror=g.determinant()<0
 const key=JSON.stringify([points,height,depth,mirror,tint.id])
 if(!forms.has(key)){
  const face=new T.Shape(points.map(p=>new T.Vector2(...p)))
  const geo=new T.ExtrudeGeometry(face,{depth,bevelSegments:2,bevelSize:.022,bevelThickness:.026})
  forms.set(key,{geo,tint,mirror,poses:[]})
 }
 const pose=new T.Matrix4().makeTranslation(0,height,.03).premultiply(g)
 // Keep each instance right-handed. Reflect the complete matching batch
 // so the GPU can use the same front-face winding for every carving.
 if(mirror)pose.premultiply(new T.Matrix4().makeScale(-1,1,1))
 forms.get(key).poses.push(pose)
}
const mantle=new T.MeshLambertMaterial({color:'#b48b56'})
function scholar(g,n){
 // Robes, collars, hair and profiles are at distinct depths in the carved plane.
 const s=n%2===0?-1:1
 const t=anchor(0,n%3===0?-.07:0,0,0,g)
 if(s<0)t.multiply(new T.Matrix4().makeScale(-1,1,1))
 const cap=n%5,cloak=cap===1||cap===4
 carving(t,[[-.61,-.83],[-.52,-.28],[-.44,.12],[-.25,.26],[-.19,.45],[.11,.42],[.2,.28],[.42,.12],[.57,-.48],[.41,-.72],[.23,-.77],[.11,-.89]],mantle,0,.073)
 carving(t,[[-.26,.25],[-.15,.43],[-.2,.59],[-.21,.85],[-.12,1],[.14,.99],[.22,.88],[.23,.73],[.29,.61],[.23,.59],[.23,.46],[.14,.42],[.08,.29]],reliefMaterial,0,.15)
 shape(t,'ball','#977042',.153,.724,.203,.082,.039,.042)
 shape(t,'ball','#dfb77d',-.079,.649,.203,.093,.14,.074)
 if(cap===0||cap===2){
  carving(t,[[-.32,.81],[-.25,.99],[-.24,1.15],[.12,1.18],[.19,1.06],[.33,.92],[.25,.88]],mantle,0,.194)
 }else{
  for(let j=0;j<7;j++){
   const a=j*.45+.52
   shape(t,'ball','#b08a59',Math.cos(a)*.24,.78+Math.sin(a)*.2,.17,.147,.19,.125)
  }
 }
 if(cap<3)carving(t,[[.01,.49],[.24,.54],[.29,.24],[.13,.01],[.1,.26]],mantle,0,.188)
 carving(t,[[-.5,-.59],[-.3,.14],[-.1,.21],[.05,-.25],[.36,-.18],[.31,-.57],[-.11,-.69]],reliefMaterial,0,.136)
 if(cloak){
  box(t,'#c49d62',.38,-.21,.218,.56,.42,.103,0,'body',15)
  for(const i of [-1,1])box(t,'#efd297',.38-i*.046,-.21+i*.19,.27,.61,.036,.048,0,'body',15)
 }else{
  box(t,'#be9253',.38,-.19,.217,.124,.77,.122,0,'body',-24)
 }
 shape(t,'ball','#e0bd83',.29,-.289,.26,.235,.154,.135)
 for(let i=0;i<3;i++)box(t,'#d8b77c',-.34+i*.097,-.29-i*.04,.201,.04,.52,.051,0,'body',-17+i*7)
}
const lintel=APRON+.32
const groups=28
const step=(to-from)/groups
const grade=z=>{
 const p=new T.Vector3(-63,0,z).applyMatrix4(groundFrame)
 const road=elevation(p.x/unit+432,p.z/unit+1025)+.125
 const t=Math.max(0,Math.min(1,(from+7-z)/7))
 return road+(3.47-road)*t*t*(3-2*t)
}

// Carry the ramp grade into the forecourt of the relief. The western edge
// follows the same sampled paving as the avenue, stopping short of the gate.
export function reliefWalk(edge,stone){
 const inv=groundFrame.clone().invert()
 const points=edge.map(p=>p.clone().applyMatrix4(inv)),rows=[]
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i]
  if(a.z<from||b.z>to||b.z>=a.z)continue
  for(const z of [Math.min(a.z,to),Math.max(b.z,from)]){
   if(rows.length&&Math.abs(rows.at(-1).z-z)<1e-5)continue
   rows.push(a.clone().lerp(b,(z-a.z)/(b.z-a.z)))
  }
 }
 const pos=[],idx=[]
 for(const p of rows){
  // The avenue turns towards the gate. Carry the pavement across the
  // inside of the bend rather than truncating it along a fixed X line.
  const height=grade(p.z)
  for(let j=0;j<=12;j++){
   const [x,y]=apronPoint(p,j,height)
   const n=pos.length/3
   pos.push(x,y,p.z)
   if(j&&n>=13)idx.push(n-14,n-13,n,n-14,n,n-1)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 projectPaving(geo,5.4,groundFrame)
 geo.setIndex(idx);geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,stone)
 mesh.name='reliefPromenade'
 mesh.applyMatrix4(groundFrame);mesh.receiveShadow=true;root.add(mesh)
 const base=pathFoundations()
 base.add(geo,12)
 const fill=base.mesh()
 fill.name='reliefApronBase'
 fill.applyMatrix4(groundFrame)
 root.add(fill)
}

export function relief(){
 const wall=new T.Mesh(new T.BoxGeometry(thickness,lintel+.42,to-from),new T.MeshLambertMaterial({color:'#cfaa75'}))
 wall.name='reliefRetainingWall'
 wall.position.set(axis,(lintel-.42)/2,(to+from)/2)
 wall.applyMatrix4(groundFrame);wall.receiveShadow=wall.castShadow=true
 root.add(wall)
 const g0=anchor(axis,0,(from+to)/2,90,groundFrame)
 box(g0,'#b05734',0,lintel+.045,0,to-from,.18,.78)
 box(g0,'#b48a56',0,lintel-.16,.32,to-from,.09,.12)
 for(let i=0;i<=groups;i++){
  const z=from+i*step,y=grade(z)
  if(i%4===0){
   const g=anchor(axis,0,z,90,groundFrame)
   box(g,'#bd9260',0,(lintel+y)/2,.31,.22,lintel-y,.13)
   box(g,'#944932',0,lintel+.19,.035,.4,.17,.84)
  }
  if(i===groups)break
  const centre=z+step/2,base=grade(centre)
  const g=anchor(axis,0,centre,90,groundFrame)
  for(let k=0;k<14;k++)box(g,k%2?'#a95331':'#b96136',(k-6.5)*step/14,lintel+.179,0,step/14-.012,.106,.83)
  box(g,'#ba8e58',-step/2,(lintel+base)/2,.303,.029,lintel-base-.3,.022)
  const mid=(base+.81+lintel-.27)/2
  const scale=Math.min(1.19,(lintel-base-1.05)/2.32)
  const group=anchor(0,mid,.31,0,g)
  group.scale(new T.Vector3(1,scale,1))
  for(let k=0;k<8;k++){
   const t=(k-3.5)*step/8
   shape(group,'shrub','#c7a06c',t,-.98+.17*Math.sin(i*5+k*.61),.01,.8,.65,.14,0,'body',k*14)
  }
  scholar(anchor(i%3===0 ? .8 : 0,0,0,0,group),i)
  if(i%3===0)scholar(anchor(-.8,0,0,0,group),i+3)
  else if(i%3===1){
   const t=anchor(1.16,.31,.042,0,group)
   for(let k=0;k<6;k++){
    box(t,'#b38a54',k*.056-.21,0,0,.027,1.34,.046,0,'body',k*6-14)
    for(let h=0;h<3;h++)shape(t,'ball','#b38a54',k*.132-.32,h*.21+k*.067,0,.12,.34,.08,0,'body',h%2?48:-44)
   }
  }
  const slope=Math.atan2(grade(z+step)-y,step)/rad
  const bed=anchor(0,base,0,0,g)
  box(bed,'#906249',0,.18,.31,step+.016,.57,.14,0,'body',slope)
  box(bed,'#f1e3c9',0,-.35,1.45,step+.016,1.15,2.3,0,'body',slope)
  box(bed,'#719843',0,.24,1.41,step+.016,.27,2.13,0,'leaves',slope)
  for(let k=0;k<9;k++){
   const p=(k-4)*step/9,dh=grade(centre+p)-base
   shape(bed,'shrub',groves[(i+k)%3],p,.56+dh,1.05,.96,.83,.89,0,'leaves')
   for(let m=0;m<2;m++)shape(bed,'shrub',['#bd264c','#e84868','#fbab74','#d93850'][(k+i)%4],p+m*.144,.48+.039*(k%3)+dh,2+m*.21,.29,.23,.29,0,'leaves')
  }
  if((i+1)%3===0){
   const tree=anchor(-step*.42,0,0,0,bed)
   round(tree,'#765137',0,3.13,1.65,.37,6)
   round(tree,'#f2ecdb',0,1.02,1.65,.39,1.28)
   shape(tree,'crown',i%2?'#548d41':'#74a945',0,6.76,2.01,4.72,4.8,4.2,0,'leaves')
  }
 }
 for(const {geo,tint,mirror,poses} of forms.values()){
  const mesh=new T.InstancedMesh(geo,tint,poses.length)
  if(mirror)mesh.scale.x=-1
  poses.forEach((m,i)=>mesh.setMatrixAt(i,m))
  mesh.receiveShadow=mesh.castShadow=true
  root.add(mesh)
 }
 forms.clear()
}
