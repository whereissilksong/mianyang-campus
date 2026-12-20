import assert from 'node:assert/strict'
import * as T from 'three'
import {root,submit} from '../src/shapes.js'
import {landmarks} from '../src/landmarks.js'
import {groundFrame,reliefEdge} from '../src/deck.js'
import {APRON} from '../src/sports-levels.js'
import {relief} from '../src/relief.js'

// Build the real geometry in Node without a browser or an audio context.
const context=new Proxy({},{get:(o,k)=>o[k]??(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>context})}
const inv=groundFrame.clone().invert()
const ray=new T.Raycaster()
const down=new T.Vector3(0,-1,0)
function height(group,x,z,from=8){
 ray.set(new T.Vector3(x,from,z).applyMatrix4(groundFrame),down)
 const hit=ray.intersectObjects(group,true)[0]
 assert.ok(hit,'Missing surface at field coordinates '+[x,z])
 return hit.point.y
}
const close=(a,b)=>assert.ok(Math.abs(a-b)<.00005,a+' != '+b)
function boxes(group){
 const bounds=[]
 group.traverse(o=>{
  if(!o.isMesh)return
  o.geometry.computeBoundingBox()
  const world=inv.clone().multiply(o.matrixWorld)
  for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
   const m=new T.Matrix4()
   if(o.isInstancedMesh)o.getMatrixAt(i,m)
   bounds.push(o.geometry.boundingBox.clone().applyMatrix4(m.premultiply(world)))
  }
 })
 return bounds
}
relief();submit();root.updateMatrixWorld(true)
const carving=boxes(root)
root.clear()
landmarks();submit();root.updateMatrixWorld(true)
const wall=root.getObjectByName('reliefRetainingWall')
const deck=root.getObjectByName('fieldReliefDeck')
const walk=root.getObjectByName('reliefPromenade')
const [front]=boxes(wall),[slab]=boxes(deck)
const surfaces=[]
root.traverse(o=>{
 if(!o.isMesh||o.isInstancedMesh||o===wall||o===deck||o===walk)return
 if(!['ShapeGeometry','ExtrudeGeometry'].includes(o.geometry.type))return
 const [b]=boxes(o)
 if(b.max.x>-44.99&&b.min.x< -44.90&&Math.abs(b.max.y-APRON)<.001)surfaces.push(o)
})

// Independently measure the built solids: a cover plane alone cannot pass.
close(front.max.x,slab.min.x)
close(slab.max.x,-45)
close(front.min.z,slab.min.z)
close(front.max.z,slab.max.z)
close(slab.max.y,APRON)
assert.ok(front.max.y>=APRON&&slab.min.y<=0&&front.min.y<=0)
assert.ok(front.max.x-front.min.x>.5&&slab.max.x-slab.min.x>2)
assert.equal(surfaces.length,2,'Expected running track and court terrace')
const {from,to}=reliefEdge
for(let i=0;i<500;i++){
 const z=from+(to-from)*(i+.5)/500
 // Sample both sides of each seam from the front wall all the way to
 // the actual track, including the separate slab along the northern bend.
 close(height([wall],front.max.x-.002,z),front.max.y)
 close(height([deck],front.max.x+.002,z),APRON)
 close(height([deck],-45.002,z),APRON)
 close(height(surfaces,-44.998,z),APRON)
 const promenade=height([walk],-50.21,z)
 assert.ok(promenade>=0&&promenade<3.48)
}
// Check all carvings, caps, planting and canopies against the flat approach
// to the stair, the garage throat and the outer envelope of the flag dais.
const stair=new T.Box3(new T.Vector3(-65,2.9,-75.22),new T.Vector3(-45,9,-64.78))
const ramp=new T.Box3(new T.Vector3(-79,-.8,38.5),new T.Vector3(-34,3.8,47.5))
const dais=new T.Box3(new T.Vector3(-47.14,APRON,-4.335),new T.Vector3(-45,22,4.335))
for(const b of [...carving,...boxes(walk)]){
 assert.ok(!b.intersectsBox(stair),'Blockage at the west staircase')
 assert.ok(!b.intersectsBox(ramp),'Blockage at the garage entrance')
 assert.ok(!b.intersectsBox(dais),'Intrusion into the flag platform')
}
assert.ok(!slab.intersectsBox(stair)&&!slab.intersectsBox(ramp))
for(const z of [-3.65,0,3.65])close(height([deck],-46.22,z),APRON)
close(height([walk],-51,from+.01),3.47)
console.log('Relief joins the track and court apron at 500 sections. Stair, flag dais and garage clear.')
