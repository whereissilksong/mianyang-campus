// node checks/road-seams.mjs
// Validate the generated solids and actual triangulated landscape, not the
// nominal grade function alone. A strip can be above its design grade yet
// cut through a coarser terrain triangle at a change in slope.
import assert from 'node:assert/strict'
import {root,submit} from '../src/shapes.js'
import {landscape} from '../src/terrain.js'
import {promenade} from '../src/promenade.js'
import {upperPaths} from '../src/upper-paths.js'
import {residentialPaths} from '../src/residential-paths.js'
import {createWalkWorld} from '../src/walk-world.js'
import {X,Z,unit} from '../src/places.js'
import {elevation,UPPER_RAISE} from '../src/hill.js'

const noop=()=>{},gradient=()=>({addColorStop:noop})
const context=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??noop})
globalThis.document={createElement:()=>({getContext:()=>context})}
landscape();promenade();residentialPaths();upperPaths();submit();root.updateMatrixWorld(true)
const terrain=root.children.find(o=>o.userData.campusGround).geometry
const p=terrain.attributes.position
const {widthSegments:n,heightSegments:m,width:w,height:d}=terrain.parameters
function ground(x,z){
 const u=(x-p.getX(0))*n/w,v=(z-p.getZ(0))*m/d,i=Math.floor(u),j=Math.floor(v)
 const a=u-i,b=v-j,k=j*(n+1)+i
 return a+b<=1?(1-a-b)*p.getY(k)+a*p.getY(k+1)+b*p.getY(k+n+1)
   :(a+b-1)*p.getY(k+n+2)+(1-a)*p.getY(k+n+1)+(1-b)*p.getY(k+1)
}
function triangles(geometry,visit){
 const pos=geometry.attributes.position,ix=geometry.index
 const vertices=Array.from({length:pos.count},(_,i)=>[pos.getX(i),pos.getY(i),pos.getZ(i)])
 const vertex=i=>vertices[ix?ix.getX(i):i]
 for(let i=0;i<(ix?ix.count:pos.count);i+=3)visit(vertex(i),vertex(i+1),vertex(i+2))
}
// The school terrace overhangs the lower street near the blue fence.
const shelf=[]
triangles(root.getObjectByName('familyTerraceBase').geometry,(a,b,c)=>{
 if(Math.min(a[1],b[1],c[1])>42)shelf.push([a,b,c])
})
function onShelf(x,z){
 return shelf.some(([a,b,c])=>{
  const side=(p,q)=>(p[0]-x)*(q[2]-z)-(p[2]-z)*(q[0]-x)
  const s=[side(a,b),side(b,c),side(c,a)]
  return Math.min(...s)>-.0001||Math.max(...s)<.0001
 })
}
for(const name of ['upperPaths','familyPaths']){
 const mesh=root.getObjectByName(name)
 // A high path beside 远翔楼 has a retaining wall of varying depth.
 // Verify both toe vertices on each actual quad against the ground.
 const edges=root.getObjectByName(name+'Edging').geometry.attributes.position
 let deep=0
 for(let i=0;i<edges.count;i+=6)for(const j of [2,5]){
  const x=edges.getX(i+j),z=edges.getZ(i+j),y=edges.getY(i+j)
  assert(y<ground(x,z)-.18,name+' exposed face near '+[x,z])
  if(edges.getY(i+(j===2?0:1))-y>2)deep++
 }
 let samples=0
 triangles(worldGeometry(mesh),(a,b,c)=>{
  for(let j=0;j<=8;j++)for(let k=0;k<=8-j;k++){
   const at=i=>a[i]+((b[i]-a[i])*j+(c[i]-a[i])*k)/8
   const x=at(0),z=at(2)
   if(!mesh.userData.walkMask(x,z))continue
   const clearance=at(1)-ground(x,z)
   const u=x/unit+432,v=z/unit+1025
   const east=name==='upperPaths'&&deep&&u>450&&u<650&&v>370&&v<515
   assert(clearance>.001 && (clearance<1.55||onShelf(x,z)||east&&clearance<=UPPER_RAISE+.12),name+' unsupported near '+[x,z])
   samples++
  }
 })
 assert(samples>10000)
 console.log(name,samples,'paving samples above terrain and supported')
}
const key=a=>a.map(x=>Math.round(x*10000)).join(',')
function edges(a,b,c,visit){
 const triangle=[key(a),key(b),key(c)]
 for(const [i,j] of [[0,1],[1,2],[2,0]]){
  const u=triangle[i],v=triangle[j]
  if(u!==v)visit(u<v?u+'|'+v:v+'|'+u)
 }
}
const west=worldGeometry(root.getObjectByName('fieldStairApron')).attributes.position
const east=worldGeometry(root.getObjectByName('reliefPromenade')).attributes.position
for(let i=0;i<10;i++)for(const get of ['getX','getY','getZ']){
 assert(Math.abs(west[get](i)-east[get](east.count-13+i))<.00005,'Gap at stair/relief junction')
}
const supports=new Set()
function worldGeometry(mesh){
 // The two aprons at the first field share a rotated coordinate frame.
 return mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
}
for(const name of ['walkwayFoundations','residentialFoundations','fieldStairApronBase','reliefApronBase']){
 triangles(worldGeometry(root.getObjectByName(name)),(a,b,c)=>edges(a,b,c,e=>supports.add(e)))
}
let samples=0,least=Infinity,boundaries=0
for(const mesh of root.children){
 if(!['mainAvenue','pedestrianWalk','residentialWalk','residentialRoad','fieldStairApron','reliefPromenade'].includes(mesh.name))continue
 const surface=new Map()
 triangles(worldGeometry(mesh),(a,b,c)=>{
  edges(a,b,c,e=>surface.set(e,(surface.get(e)||0)+1))
  for(let j=0;j<=5;j++)for(let k=0;k<=5-j;k++){
   const at=i=>a[i]+((b[i]-a[i])*j+(c[i]-a[i])*k)/5
   const clearance=at(1)-ground(at(0),at(2))
   assert(clearance>.001,mesh.name+' below terrain near '+[432+at(0)/unit,1025+at(2)/unit,clearance])
   least=Math.min(least,clearance)
   samples++
  }
 })
 for(const [edge,count] of surface)if(count===1){
  assert(supports.has(edge),mesh.name+' has no support at '+edge)
  boundaries++
 }
}
assert(samples>100000&&boundaries>1000)
console.log('Road samples',samples,'minimum clearance',least.toFixed(4),'m, supported edges',boundaries)

const world=createWalkWorld(root)
let stairs=0
for(const [center,start,finish,width] of [[462,1324,1288,14],[439,1133,1106,15],[531,1319,1283,16.6],[639,1319,1283,11.6]]){
 for(let j=-4;j<=4;j++){
  const u=center+j*width*.11/unit
  let last
  for(let k=0;k<=10*(start-finish+2);k++){
   const v=start+1-k/10,x=X(u),z=Z(v)
   const y=world.floor(x,z,elevation(u,v)+.43)
   assert(y>ground(x,z)+.001,'uncovered stair approach at '+[u,v,y])
   if(last!==undefined)assert(Math.abs(y-last)<=.32,'step discontinuity at '+[u,v,y,last])
   last=y;stairs++
  }
 }
}
console.log('Four stair runs including both landings, 9 transects each, samples',stairs)
