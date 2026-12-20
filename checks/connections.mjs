import assert from 'node:assert/strict'
import * as T from 'three'
import {root,submit} from '../src/shapes.js'
import {landmarks} from '../src/landmarks.js'
import {landscape} from '../src/terrain.js'
import {residence} from '../src/residence.js'
import {fromQixin,floor} from '../src/residence-layout.js'
import {passagePath,passageWalk,roadMouth,courtyard,bridge,walkTop} from '../src/qixin-walk.js'
import {groundFrame} from '../src/deck.js'
import {APRON} from '../src/sports-levels.js'
import {gymAngle,gymDoor,gymStations} from '../src/gym-route.js'
import {gymMap,gymLocal,accessSections,middle,threshold,lowerLevel} from '../src/gym-access.js'
import {bends,shortcut,stairLink,nearest,roadHalf,roadLegs,roadGrade,roadLevels,BASE,RISE,cross,stairs,crossing} from '../src/hill.js'
import {unit,rad,X,Z} from '../src/places.js'

// Canvas textures are irrelevant to the CPU ray tests. The actual meshes,
// transforms, terrain model and instantiated stairs are built by production code.
const nop=()=>{}
const context=new Proxy({createLinearGradient:()=>({addColorStop:nop})},{get:(obj,key)=>key in obj?obj[key]:nop})
globalThis.document={createElement:()=>({getContext:()=>context})}
landmarks()
landscape()
residence()
submit()
root.updateMatrixWorld(true)
const ray=new T.Raycaster()
const down=new T.Vector3(0,-1,0)
const close=(x,y,eps=1e-4)=>assert(Math.abs(x-y)<eps,x+' != '+y)
function sample(x,z,y,group){
 ray.set(new T.Vector3(x,y,z),down)
 const hit=ray.intersectObjects(group,true)[0]
 assert.ok(hit,'No surface at '+[x,z])
 return hit.point.y
}
function atField(x,z,y=6.75,meshes=root.children){
 const p=new T.Vector3(x,0,z).applyMatrix4(groundFrame)
 return sample(p.x,p.z,y,meshes)
}
// Both sides of every chord in the curved seam, including the side of the
// podium that previously ended at the foot of a non-existent staircase.
for(let i=0;i<96;i++){
 const a=(i+.5)*Math.PI/96
 const edge=45*Math.cos(Math.PI/192)
 // At the west tangent the boundary rail sits above the paving.
 const surfaces=root.children.filter(o=>!o.isInstancedMesh)
 for(const r of [edge-.003,edge+.003])close(atField(r*Math.cos(a),-37-r*Math.sin(a),6.75,surfaces),APRON)
}
for(let x=0;x<9;x++)close(atField(-45.1,-74+x),APRON)
for(let k=0;k<15;k++){
 const x=-57+(k+.5)*.47+(k>=7?1.5:0)
 close(atField(x,-70),3.47+(k+1)*(APRON-3.47)/15)
}
close(atField(-57.4,-70),3.47)
console.log('Track and court junction, 96 chords and 15 steps OK')

// The two straight approaches meet the gym on opposite long walls.
for(const p of [bends[1],cross[1],...gymStations.slice(0,16).map(p=>[p.u,p.v])])
 close(gymLocal(...p)[1],-gymDoor.depth)
const t=crossing.centre
close(gymLocal(...stairs[0].map((v,i)=>v+(stairs[1][i]-v)*t))[1],-gymDoor.depth)
const a=-20*rad,d=5.65/(2*unit)
const left=[237+d*Math.sin(a),674.8-d*Math.cos(a)]
const heading=Math.atan2(stairs[1][1]-stairs[0][1],stairs[1][0]-stairs[0][0])
const right=[stairs[0][0]-(.6*Math.cos(heading)-6.5*Math.sin(heading))/unit,stairs[0][1]-(.6*Math.sin(heading)+6.5*Math.cos(heading))/unit]
const start=middle(left,right),end=middle(...threshold)
const dx=end[0]-start[0],dz=end[1]-start[1]
for(const [l,r] of accessSections(left,right)){
 const [x,z]=middle(l,r)
 close((x-start[0])*dz,(z-start[1])*dx)
}
const streets=root.children.filter(o=>o.name==='residentialRoad')
let prev=0
for(let k=0;k<=100;k++){
 // Keep the last ray inside the asphalt edge. The centre stripe sits above it.
 const f=Math.min(k/100,.999995)
 const u=start[0]+dx*f,v=start[1]+dz*f
 const level=sample(X(u),Z(v),17,streets)
 assert(level>=prev-.002,'Downward step on lower straight at '+k)
 prev=level
}
close(prev,lowerLevel)
const [doorU,doorV]=gymMap(9.2,20.1)
close(sample(X(doorU),Z(doorV),17,root.children),lowerLevel)
console.log('Lower and upper access roads straight, lower entry level OK',gymAngle)

// Check remaining asphalt, both deleted roads and their former end caps.
const roads=root.getObjectByName('switchbackRoad')
assert.ok(roads)
const oldNodes=[...bends,shortcut[1],[431,521]]
let clearCount=0
for(let j=0;j<4;j++){
 const [u,v]=oldNodes[j],dx=oldNodes[j+1][0]-u,dv=oldNodes[j+1][1]-v
 const len=Math.hypot(dx,dv)
 for(let i=16;i<=84;i++){
  const f=i/100,x=X(u+f*dx),z=Z(v+f*dv)
  if(j>=2){
   for(const side of [-3,0,3]){
    const offset=side/len
    const [t,dist]=nearest(u+f*dx-offset*dv/unit,v+f*dv+offset*dx/unit,bends[1],bends[2])
    ray.set(new T.Vector3(x-offset*dv,60,z+offset*dx),down)
    const hits=ray.intersectObject(roads)
    // At the fork an outer probe can still be on the retained carriageway.
    // In that case the only permitted surface is the lower road at its grade.
    if(dist*unit<roadHalf){
     assert.ok(hits.length)
     for(const hit of hits)close(hit.point.y,BASE+RISE*roadGrade(1,t)+.5)
    }else{
     assert.equal(hits.length,0,'Unexpected road on bank at '+[j,f,side])
     clearCount++
    }
   }
  }else{
   close(sample(x,z,60,[roads]),BASE+RISE*roadGrade(j,f)+.5)
  }
 }
}
for(const [u,v] of oldNodes.slice(-2)){
 ray.set(new T.Vector3(X(u),60,Z(v)),down)
 assert.equal(ray.intersectObject(roads).length,0,'Unexpected road end cap')
}
const [u,v]=shortcut[1]
close(sample(X(u),Z(v),39,root.children),stairLink(0,1,true),.025)
console.log('Lower road, stair landing and',clearCount,'clear hillside samples OK',roadLegs)

// Test the installed outdoor gallery, including the adjacent dorms, trees
// and paving. Start rays above the blue handrails to catch blocked openings.
const gallery=root.getObjectByName('qixinBridge')
assert.ok(gallery,'Missing Qixin gallery in the campus')
close(courtyard,BASE+.095)
close(bridge-courtyard,floor)
close(walkTop,14.75)
function checkPoint(actual,expected){
 for(const [i,value] of expected.entries())close(actual[i],value)
}
checkPoint(passagePath[0],[...fromQixin(4.3,42.2),courtyard])
checkPoint(passagePath[4],[...fromQixin(4.3,16.2),bridge])
checkPoint(passagePath.at(-1),[...middle(...roadMouth),walkTop])
for(const t of [0,1]){
 const {point,height}=passageWalk(t)
 checkPoint([...point,height],passagePath.at(-t))
}
function clearAt([u,v],height){
 const found=sample(X(u),Z(v),height+2,root.children)
 assert(Math.abs(found-height)<.002,'Passage at '+[u,v]+': expected '+height+', hit '+found)
}
// Probe every main tread and every landing, comparing the real mesh to
// both the designed riser count and the camera's distance-based traversal.
const runs=passagePath.slice(1).map(([u,v],i)=>Math.hypot(u-passagePath[i][0],v-passagePath[i][1])*unit)
const total=runs.reduce((sum,r)=>sum+r,0)
let distance=0,mainSteps=0
for(const [i,run] of runs.entries()){
 const [u,v,y]=passagePath[i],[x,z,h]=passagePath[i+1]
 const n=[10,0,10,0,0,3,0,2,0,0][i]
 if(n)close((h-y)/n,i<3 ? .17 : .171)
 else close(h,y)
 mainSteps+=n
 const count=n||Math.ceil(run/2)
 for(let k=0;k<count;k++){
  const f=(k+.5)/count,point=[u+(x-u)*f,v+(z-v)*f]
  const level=n?y+(h-y)*(k+1)/n:y
  const walk=passageWalk((distance+run*f)/total)
  checkPoint(walk.point,point)
  close(walk.height,level)
  clearAt(point,level)
  if(!n)close(sample(X(point[0]),Z(point[1]),level+.1,[gallery]),level)
 }
 distance+=run
}
assert.equal(mainSteps,25)
// The side staircase is outside the camera path. Its handrails should
// turn into the bridge rails, leaving the full centre open at the join.
clearAt(fromQixin(8.2,8.85),courtyard)
for(let k=0;k<20;k++)clearAt(fromQixin(8.2,9.3+(k+.5)*5/20),courtyard+(k+1)*floor/20)
for(const s of [-1,0,1]){
 // Both sides of the first riser share the skew aviation courtyard edge.
 clearAt(fromQixin(4.3+s*1.3,42.205),courtyard)
 clearAt(fromQixin(4.3+s*1.3,42.11),courtyard+.17)
 clearAt(fromQixin(8.2+s*1.05,14.395),bridge)
 clearAt(fromQixin(6.105,16.2+s*1.3),bridge)
 clearAt(fromQixin(4.3+s*1.3,18.005),bridge)
}
for(const s of [-1,1]){
 clearAt(fromQixin(4.3+s*1.805,40.55),courtyard+.85+1.345)
 clearAt(fromQixin(8.2+s*1.36,11.8),courtyard+floor/2+1.345)
 clearAt(fromQixin(4.3+s*1.805,24),bridge+1.343)
 clearAt(fromQixin(22,16.2+s*1.805),bridge+1.343)
}
// Check both sides of the skew joint independently: a continuous deck
// cannot substitute for the asphalt, or vice versa. A curb across the
// opening would be found by the second, unfiltered ray at each point.
const [[mu,mv],[nu,nv]]=roadMouth
const mouthWidth=Math.hypot(nu-mu,nv-mv)
assert(mouthWidth*unit>3.8)
for(const f of [.1,.3,.5,.7,.9]){
 for(const s of [-1,1]){
  const off=s*.004/(unit*mouthWidth)
  const u=mu+(nu-mu)*f-(nv-mv)*off,v=mv+(nv-mv)*f+(nu-mu)*off
  close(sample(X(u),Z(v),walkTop+.1,s>0?[gallery]:streets),walkTop)
  clearAt([u,v],walkTop)
 }
}
// Continue along the entry lane from the mouth to the raised turning pad.
let lastHeight=walkTop
for(let i=0;i<64;i++){
 const t=i/64
 const y=sample(X(327.5+13.5*t),Z(700.305-1.455*t),16,streets)
 assert(y>=lastHeight-.0001&&y-lastHeight<.016,'Asphalt step before round landing')
 lastHeight=y
}
close(lastHeight,15.09,.01)
for(let i=-12;i<12;i++){
 const a=(i+.5)*Math.PI/48,edge=4.8*Math.cos(Math.PI/96)
 for(const s of [-1,1]){
  const r=edge+s*.003
  const x=X(bends[0][0])-r*Math.cos(a),z=Z(bends[0][1])+r*Math.sin(a)
  close(sample(x,z,16,s>0?streets:[roads]),roadLevels[0],.001)
 }
}
console.log('Qixin gallery, 25 main and 20 side steps, handrails, road joint and 24 landing chords OK')
