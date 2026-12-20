import * as T from 'three'

// Preserve the full instance lists for picking, physics and the aerial view.
// Only the prefix used by the walking camera is sent to the GPU.
function dirty(attr,count){
 attr.clearUpdateRanges()
 if(count>0){
  attr.addUpdateRange(0,count*attr.itemSize)
  attr.needsUpdate=true
 }
}
function batches(obj){
 const {count,instanceMatrix:matrix,instanceColor:color,geometry}=obj
 const transforms=matrix.array.slice(),colors=color?.array.slice()
 const mat=new T.Matrix4(),bounds=new Float32Array(4*count)
 if(!geometry.boundingSphere)geometry.computeBoundingSphere()
 if(!obj.boundingSphere)obj.computeBoundingSphere()
 const sphere=new T.Sphere()
 for(let i=0;i<count;i++){
  obj.getMatrixAt(i,mat);mat.premultiply(obj.matrixWorld)
  sphere.copy(geometry.boundingSphere).applyMatrix4(mat)
  sphere.center.toArray(bounds,4*i)
  bounds[4*i+3]=sphere.radius
 }
 const dst=matrix.array,tints=color?.array
 return {
  show(visible){
   let n=0
   for(let i=0;i<count;i++){
    const k=i*4
    if(!visible(bounds[k],bounds[k+1],bounds[k+2],bounds[k+3]))continue
    for(let j=0;j<16;j++)dst[16*n+j]=transforms[16*i+j]
    if(tints)for(let j=0;j<3;j++)tints[3*n+j]=colors[3*i+j]
    n++
   }
   obj.count=n;dirty(matrix,n);if(color)dirty(color,n)
  },
  restore(){
   obj.count=count;dst.set(transforms);dirty(matrix,count)
   if(color){tints.set(colors);dirty(color,count)}
  }
 }
}

// Use the original vertices and triangle diagonals, including underfoot.
// Group indices by patch so a terrain change still takes a single draw call.
function patches(geo){
 const {widthSegments:w,heightSegments:h}=geo.parameters
 const pos=geo.attributes.position,idx=geo.index,original=idx.array.slice()
 const tile=16,tiles=[],v=new T.Vector3(),box=new T.Box3()
 for(let a=0;a<h;a+=tile)for(let b=0;b<w;b+=tile){
  const x1=Math.min(w,b+tile),z1=Math.min(h,a+tile)
  const list=new Uint32Array((x1-b)*(z1-a)*6)
  box.makeEmpty()
  for(let z=a;z<=z1;z++){
   for(let x=b;x<=x1;x++)box.expandByPoint(v.fromBufferAttribute(pos,z*(w+1)+x))
   if(z<z1)list.set(original.subarray(6*(z*w+b),6*(z*w+x1)),(z-a)*(x1-b)*6)
  }
  tiles.push({list,...box.getBoundingSphere(new T.Sphere())})
 }
 return {
  show(visible){
   let n=0
   for(const {center:p,radius:r,list} of tiles){
    if(!visible(p.x,p.y,p.z,r))continue
    idx.array.set(list,n);n+=list.length
   }
   geo.setDrawRange(0,n);dirty(idx,n)
  },
  restore(){
   idx.array.set(original);geo.setDrawRange(0,Infinity);dirty(idx,idx.count)
  }
 }
}
export function roamRenderer(root){
 const sets=[]
 // Only the entry ramp leads outside the enclosed garage. While the
 // doorway is behind the camera we can skip the entire exterior.
 const lot=root.getObjectByName('garage')
 const inv=lot.matrixWorld.clone().invert()
 const portal=new T.Sphere(new T.Vector3(-33.65,1.6,43).applyMatrix4(lot.matrixWorld),5.65)
 const local=new T.Vector3(),hidden=[]
 function showCampus(){
  for(const obj of hidden)obj.visible=true
  hidden.length=0
 }
 function garageOnly(){
  local.copy(last).applyMatrix4(inv)
  if(Math.abs(local.x)>30||Math.abs(local.z)>50||local.y>=3.8||local.y<-.8)return false
  const p=portal.center
  return !visible(p.x,p.y,p.z,portal.radius)
 }
 root.traverse(o=>{
  if(o.visible&&o.isInstancedMesh&&o.count>100)sets.push(batches(o))
  if(o.userData.campusGround)sets.push(patches(o.geometry))
 })
 const f=new T.Frustum(),matrix=new T.Matrix4()
 const last=new T.Vector3(),rotation=new T.Quaternion()
 let valid=false,aspect,fov
 function visible(x,y,z,r){
  const d2=(x-last.x)**2+(y-last.y)**2+(z-last.z)**2
  // Only drop fine details at long distances. Keep the campus skyline.
  if(d2>2500&&d2*.000009>r*r)return false
  const margin=r+3+Math.sqrt(d2)*.09
  for(let i=0;i<6;i++){
   const p=f.planes[i],n=p.normal
   if(n.x*x+n.y*y+n.z*z+p.constant< -margin)return false
  }
  return true
 }
 return {
  update(camera){
   // Pad by more than the largest allowed camera translation and rotation.
   if(valid&&aspect===camera.aspect&&fov===camera.fov&&last.distanceToSquared(camera.position)<6.25&&
    Math.abs(rotation.dot(camera.quaternion))>.9992)return
   valid=true;last.copy(camera.position);rotation.copy(camera.quaternion)
   aspect=camera.aspect;fov=camera.fov
   camera.updateMatrixWorld()
   f.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   showCampus()
   if(garageOnly()){
    for(const obj of root.children)if(obj.visible&&obj!==lot){hidden.push(obj);obj.visible=false}
   }
   for(const s of sets)s.show(visible)
  },
  restore(){showCampus();for(const s of sets)s.restore();valid=false}
 }
}
