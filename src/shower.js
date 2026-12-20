import * as T from 'three'
import {showerHead,showerReader} from './bath.js'
let flow
const streaks=180
function createFlow(){
 const group=new T.Group()
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(6*streaks),3).setUsage(T.DynamicDrawUsage))
 const drops=new T.LineSegments(geo,new T.LineBasicMaterial({color:0x65cdf8,opacity:.72,transparent:true,depthWrite:false}))
 drops.frustumCulled=false
 const lamp=new T.Mesh(new T.BoxGeometry(.009,.017,.028),new T.MeshBasicMaterial({color:0x2fff97}))
 lamp.position.set(showerReader[0]-.007,showerReader[1]+.114,showerReader[2]+.077)
 group.matrixAutoUpdate=false
 group.add(drops,lamp)
 return group
}
export function spray(scene,water,now){
 if(!water){if(flow)flow.visible=false;return}
 if(!flow){flow=createFlow();scene.add(flow)}
 flow.visible=true
 flow.matrix.copy(water.room.matrix);flow.matrixWorldNeedsUpdate=true
 const pos=flow.children[0].geometry.attributes.position
 const [x,y,z]=showerHead
 for(let i=0;i<streaks;i++){
  const a=i*2.39996,r=.033+.077*((i*197)%29)/29
  const t=(now*.0019+i*.6180339)%1
  for(let k=0;k<2;k++){
   const f=Math.min(1,t+k*.037)
   const drift=r*(1+f*1.93)
   pos.setXYZ(2*i+k,x+drift*Math.cos(a),y-(y-.048)*(.34*f+.66*f*f),z+drift*Math.sin(a))
  }
 }
 pos.needsUpdate=true
}
