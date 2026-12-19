import * as T from 'three'
import {garage} from './garage.js'
import {X,Z,rad} from './places.js'
import {box,round,shape,anchor,root,onMap} from './shapes.js'

import {SPORTS_BASE,APRON} from './sports-levels.js'
export const DECK=SPORTS_BASE, FIELD_X=526, FIELD_Z=1714
export const groundFrame=anchor(X(FIELD_X),0,Z(FIELD_Z),13)
// The west wall and the track use the same section. The dais projects to
// x=-47.14. The two ends meet the staircase cheek and the southern tangent.
export const reliefEdge={x:-47.6,thickness:.59,from:-64.48,to:37,track:-45}
function westTerrace(){
 const {x,thickness,from,to,track}=reliefEdge
 const back=x+thickness/2,length=to-from
 const solid=new T.Mesh(new T.BoxGeometry(track-back,APRON+.42,length),new T.MeshLambertMaterial({color:'#e9dbc4'}))
 solid.name='fieldReliefDeck'
 solid.position.set((track+back)/2,(APRON-.42)/2,(from+to)/2)
 solid.applyMatrix4(groundFrame);solid.receiveShadow=solid.castShadow=true
 root.add(solid)
 // Guard the outside edge, returning at both ends without crossing either
 // the stair landing or the garage opening. The poles stay on the podium.
 const g=anchor(x+.18,APRON,(from+to)/2,0,groundFrame)
 for(const y of [.81,1.17])box(g,'#63747b',0,y,0,.078,.082,length)
 for(let i=0;i<=56;i++)box(g,'#788485',0,.825,length*(i/56-.5),.069,.71,.069)
 for(const s of [-1,1]){
  const width=track-x-.18
  for(const y of [.57,1.17])box(g,'#63747b',width/2,y,s*(length/2-.06),width,.082,.078)
  for(let j=1;j<=2;j++)box(g,'#788485',width*j/2,.57,s*(length/2-.06),.07,1.14,.07)
 }
}

let field
export function allowSection(material){
 material.onBeforeCompile=shader=>{
   
   shader.vertexShader='varying vec2 site;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n site=(modelMatrix*vec4(position,1.)).xz;')
   shader.fragmentShader='varying vec2 site;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   vec2 delta=site-vec2(${X(FIELD_X)},${Z(FIELD_Z)});
   vec2 p=mat2(0.974370,-0.224951,0.224951,0.974370)*delta;
   if(p.x>-79. && p.x<-33.97 && abs(p.y-43.)<4.51)discard;
   if(abs(p.x)<34.02&&abs(p.y)<54.02)discard;`)
 }
}
export function section(on){
 
 field.forEach(part=>part.visible=!on)

}
export function buildDeck(t){
 field=t.children.slice()
 const lot=garage()
 field.push(lot.getObjectByName('garageRoof'))

 lot.applyMatrix4(groundFrame);root.add(lot)
 // perimeter wall below the running track, with a gate on the entrance side
 function wall(x,z,angle,len,guard=true){
  const g=anchor(x,0,z,angle,groundFrame)
  box(g,'#e5d5bf',0,(APRON-.48)/2,0,len+.07,APRON+.36,.46)
  if(!guard)return
  box(g,'#bc6a55',0,APRON-.16,0,len+.07,.37,.7)
  box(g,'#fefbf2',0,APRON+.08,0,len+.07,.16,.72)
  box(g,'#6d7979',0,APRON+1.09,0,len+.04,.11,.14)
  box(g,'#788485',0,APRON+.58,0,.12,1.06,.15)
 }
 for(const s of [-1,1]){
   if(s>0)for(let i=0;i<20;i++)wall(45,-35.15+i*3.7,90,3.7,false)
   for(let i=0;i<40;i++){
    const a=(i+.5)*Math.PI/40
    if(s===1&&i>36)continue
    wall(45*Math.cos(a),s*(37+45*Math.sin(a)),s*(a/rad+90),3.55,s>0&&i>=8)
   }
 }
 // Capped garage opening and flag dais. Only the lower opening admits cars.
 box(groundFrame,'#f4e7d4',-44,APRON-.87,42,1,1.69,11)
 for(const z of [38,48])box(groundFrame,'#c0b096',-44.6,2.49,z,1.4,5.21,1.1)
 westTerrace()
 // The stand rests on a filled podium. Its circulation strip meets the
 // northern apron level and follows the running track round the far corner.
 box(groundFrame,'#d0baa2',54.405,(DECK-.42)/2,0,13.81,DECK+.38,129)
 box(groundFrame,'#e9dbc4',46.285,(APRON-.35)/2,0,2.59,APRON+.35,129)
 const skirt=new T.Shape()
 skirt.moveTo(45,-37);skirt.lineTo(45,-64.5)
 for(let i=32;i>=0;i--){
  const z=37+27.5*i/32
  skirt.lineTo(Math.sqrt(45**2-(z-37)**2)-.03,-z)
 }
 skirt.closePath()
 const cap=new T.ExtrudeGeometry(skirt,{depth:APRON+.34,bevelEnabled:false})
 cap.rotateX(-Math.PI/2);cap.translate(0,-.356,0)
 const walk=new T.Mesh(cap,new T.MeshLambertMaterial({color:'#e9dbc4'}))
 walk.receiveShadow=walk.castShadow=true;walk.applyMatrix4(groundFrame);root.add(walk)
 for(let i=0;i<10;i++){
  const x=35.71+i*1.13
  box(groundFrame,'#647e83',x,APRON+.55,64.49,.069,1.1,.073)
 }
 box(groundFrame,'#647e83',40.8,APRON+1.07,64.49,10.32,.089,.08)
 // white tensile membrane canopies
 const white=new T.MeshLambertMaterial({color:'#fffdf1',side:T.DoubleSide})
 for(let i=0;i<10;i++){
   const geo=new T.PlaneGeometry(12.92,16,14,14)
   const ps=geo.attributes.position
   for(let j=0;j<ps.count;j++){
     const x=ps.getX(j),z=ps.getY(j)
     ps.setZ(j,4.55*Math.max(0,1-Math.abs(x/6.46))**1.6*Math.max(0,1-Math.abs(z/8))**1.2+z*.083)
   }
   geo.computeVertexNormals()
   const m=new T.Mesh(geo,white)
   m.position.set(54,12.2,(i-4.5)*12.9);m.rotation.set(-Math.PI/2,Math.PI/2,0,'YXZ')
   m.castShadow=true;m.receiveShadow=true;t.add(m)
   round(groundFrame,'#c6cac7',54,DECK+15.91,(i-4.5)*12.9,.18,3.9)
   round(groundFrame,'#ebebeb',61,DECK+6.27,(i-4.5)*12.9,.53,12.54)
 }
}
