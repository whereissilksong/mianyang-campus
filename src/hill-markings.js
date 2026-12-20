import * as T from 'three'
import {root} from './shapes.js'

// Project the paint on the same sections as the deck, including the end
// transitions. A paint stripe must never create a step in the walk mesh.
export function markings(){
 const positions=[],colors=[],indices=[],tint=new T.Color()
 function stroke(at,a,b,l,r,color){
  if(b-a<.001)return
  const n=positions.length/3
  tint.set(color)
  for(const [t,z] of [[a,l],[a,r],[b,r],[b,l]]){
   const [x,y,w]=at(t,z)
   positions.push(x,y+.014,w)
   colors.push(tint.r,tint.g,tint.b)
  }
  indices.push(n,n+1,n+2,n,n+2,n+3)
 }
 function dashed(at,a,b,phase=0){
  const period=4.9
  for(let d=Math.floor((a+phase)/period)*period-phase;d<b;d+=period)
   stroke(at,Math.max(a,d),Math.min(b,d+1.74),-.065,.065,'#f5d684')
 }
 // Aerial reference xzLtU8RXEW9g7guz, two combs of eight strips with
 // a transverse grate on the approach to the bend at the blue railing.
 function comb(at,a,b,start){
  for(let i=0;i<8;i++){
   const d=start+i*.735
   stroke(at,Math.max(a,d),Math.min(b,d+.21),-2.94,2.94,'#f4f0df')
  }
 }
 function grate(at,d){
  for(let j=-15;j<15;j++){
   const z=j*.212
   for(let i=0;i<3;i++)stroke(at,d+.135*i,d+.135*i+.105,z,z+.185,'#333e4a')
  }
 }
 function finish(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
  mesh.name='hillMarkings'
  mesh.userData.noWalk=true
  mesh.receiveShadow=true
  root.add(mesh)
 }
 return {stroke,dashed,comb,grate,finish}
}
