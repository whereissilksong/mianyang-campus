import * as T from 'three'

// One dynamic cube batch for all bodies, plus one depth-tested name atlas.
// Both live outside the static campus root: no physics proxies, map picking,
// shadow rebakes or re-indexing the campus when students arrive or leave.
const LIMIT=100, PARTS=52, TAGS=12, CELL_W=160, CELL_H=48
const ink=new T.Color('#172f57'),skin=new T.Color('#ffcf9e')
const hairTones=['#29263b','#37313a','#24232d','#433239','#313048'].map(s=>new T.Color(s))
const white=new T.Color('#fffdf6'),blue=new T.Color('#2867cf'),navy=new T.Color('#19419c')
const gold=new T.Color('#ffb349'),jade=new T.Color('#5dd5bf'),red=new T.Color('#d45342')
const colors=['#268fd5','#218d8b','#6271c9','#3573ba','#ca8054','#4b9b76'].map(s=>new T.Color(s))
const labels=()=>new Float32Array(TAGS*4)
function createTags(){
 const canvas=document.createElement('canvas')
 canvas.width=CELL_W*10;canvas.height=CELL_H*10
 const ctx=canvas.getContext('2d'),atlas=new T.CanvasTexture(canvas)
 atlas.colorSpace=T.SRGBColorSpace;atlas.generateMipmaps=false;atlas.minFilter=T.LinearFilter
 const geometry=new T.BufferGeometry(),positions=new T.Float32BufferAttribute(new Float32Array(TAGS*12),3)
 const uvs=new T.Float32BufferAttribute(new Float32Array(TAGS*8),2)
 geometry.setAttribute('position',positions);geometry.setAttribute('uv',uvs)
 const indices=[]
 for(let i=0;i<TAGS*4;i+=4)indices.push(i,i+1,i+2,i,i+2,i+3)
 geometry.setIndex(indices)
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({map:atlas,transparent:true,depthTest:true,depthWrite:false}))
 mesh.frustumCulled=false;mesh.name='校园联机 · 姓名';mesh.userData.noWalk=true
 const used=labels(),names=[],point=new T.Vector3()
 function write(id,text){
  const x=(id%10)*CELL_W,y=Math.floor(id/10)*CELL_H
  ctx.save();ctx.translate(x,y);ctx.clearRect(0,0,CELL_W,CELL_H)
  ctx.beginPath();ctx.roundRect(3,3,CELL_W-6,CELL_H-6,18)
  ctx.fillStyle='#123052dc';ctx.fill()
  ctx.lineWidth=2;ctx.strokeStyle='#eaf5ff';ctx.stroke()
  ctx.fillStyle='#63e1ba';ctx.beginPath();ctx.arc(23,24,5.5,0,Math.PI*2);ctx.fill()
  ctx.fillStyle='#ffffff';ctx.font='bold 26px "Microsoft YaHei",sans-serif'
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,90,25,112)
  ctx.restore()
  names[id]=text;atlas.needsUpdate=true
 }
 function render(list,camera,view){
  list.sort(byDistance)
  let n=0
  const c=camera.matrixWorld.elements
  for(let i=0;i<list.length&&n<TAGS;i++){
   const p=list[i],id=p.id-1,y=p.y+2.08
   point.set(p.x,y,p.z).applyMatrix4(view)
   const half=T.MathUtils.clamp(.062*Math.sqrt(p.dist),.39,.85)
   const depth=(camera.position.x-p.x)*c[8]+(camera.position.y-y)*c[9]+(camera.position.z-p.z)*c[10]
   if(depth<.45)continue
   const rx=half*camera.projectionMatrix.elements[0]/depth
   const ry=half*camera.projectionMatrix.elements[5]*CELL_H/CELL_W/depth
   let clash=false
   for(let j=0;j<n*4;j+=4){
    if(Math.abs(point.x-used[j])<rx+used[j+2]&&Math.abs(point.y-used[j+1])<ry+used[j+3]){
     clash=true;break
    }
   }
   if(clash)continue
   if(names[id]!==p.name)write(id,p.name)
   used[n*4]=point.x;used[n*4+1]=point.y;used[n*4+2]=rx;used[n*4+3]=ry
   for(let k=0;k<4;k++){
    const u=k===1||k===2?1:0,v=k>1?1:0
    const dx=(u*2-1)*half,dy=(v*2-1)*half*CELL_H/CELL_W
    positions.setXYZ(n*4+k,p.x+dx*c[0]+dy*c[4],y+dx*c[1]+dy*c[5],p.z+dx*c[2]+dy*c[6])
    uvs.setXY(n*4+k,(id%10+u)/10,1-(Math.floor(id/10)+1-v)/10)
   }
   n++
  }
  mesh.visible=n>0;geometry.setDrawRange(0,n*6)
  if(n)positions.needsUpdate=uvs.needsUpdate=true
 }
 return {mesh,render,dispose(){geometry.dispose();mesh.material.dispose();atlas.dispose()}}
}
const byDistance=(a,b)=>a.dist-b.dist

export function createCrowd(scene,{anonymous=false}={}){
 const capacity=anonymous?32:LIMIT,farLimit=anonymous?90**2:50**2
 const body=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({emissive:0x080d16}),capacity*PARTS)
 body.name=anonymous?'校园同学':'校园联机 · 学生';body.visible=false;body.frustumCulled=false;body.userData.noWalk=true
 body.setColorAt(0,white)
 body.instanceMatrix.setUsage(T.DynamicDrawUsage);body.instanceColor.setUsage(T.DynamicDrawUsage)
 const names=anonymous?null:createTags(),tags=[],occupied=new Set()
 scene.add(body)
 if(names){names.mesh.visible=false;scene.add(names.mesh)}
 const frustum=new T.Frustum(),view=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(),1.05)
 const base=new T.Matrix4(),rig=new T.Matrix4(),joint=new T.Matrix4(),part=new T.Matrix4()
 const yaw=new T.Matrix4(),pitch=new T.Matrix4(),roll=new T.Matrix4()
 const scale=new T.Vector3(),offset=new T.Vector3()
 let camera,n=0
 function begin(cam){
  camera=cam;cam.updateMatrixWorld()
  view.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  frustum.setFromProjectionMatrix(view)
  n=0;tags.length=0;occupied.clear()
 }
 function inView(x,y,z){
  sphere.center.set(x,y+.91,z)
  const d=sphere.center.distanceToSquared(camera.position)
  return d<175**2&&frustum.intersectsSphere(sphere)
 }
 // The shared temporary matrices are consumed before the next block.
 function block(g,c,x,y,z,w,h,d){
  part.copy(g)
  part.setPosition(offset.set(x,y,z).applyMatrix4(g))
  part.scale(scale.set(w,h,d))
  body.setMatrixAt(n,part);body.setColorAt(n,c);n++
 }
 function bind(x,y,z,a,r=0){
  joint.makeRotationX(a)
  if(r)joint.premultiply(roll.makeRotationZ(r))
  return joint.setPosition(x,y,z).premultiply(rig)
 }
 function draw(p,now,stride,flip,wave){
  const loc=camera.position,dx=p.x-loc.x,dz=p.z-loc.z
  const d=dx*dx+dz*dz+(p.y+.9-loc.y)**2
  if(dx*dx+dz*dz<.45**2&&loc.y>p.y-.15&&loc.y<p.y+2.1)return
  // Coincident spawns are common when a whole class chooses the same door.
  // Render one representative until they move apart to avoid flickering.
  const key=(Math.round(p.x*6)*8000+Math.round(p.z*6))*1024+Math.round(p.y*6)
  if(occupied.has(key)||n+PARTS>capacity*PARTS)return false
  occupied.add(key)
  const near=d<16**2,far=d>farLimit,accent=colors[p.id%colors.length]
  const hair=hairTones[p.id%hairTones.length]
  if(names&&d<21**2){p.dist=d;tags.push(p)}
  const air=!!(p.flags&4),meal=!!(p.flags&32),study=!!(p.flags&16)&&!meal,carry=meal||study
  const run=!!(p.flags&2),phase=p.phase??(now*(run?.0144:.0108)+p.id*2.47)
  const step=stride&&!air?Math.sin(phase)*(run?.62:.44):0
  const tuck=Math.sin(flip*Math.PI)
  // Counter the shorter vertical reach of a swung leg. Contact is
  // estimated from the sole projection; no 100-player ground raycasts.
  const drop=air||far?0:Math.min(.007,.79*(Math.cos(step)-1)+.101*Math.abs(Math.sin(step)))
  base.makeRotationY(p.yaw*Math.PI/180).setPosition(p.x,p.y+.87+drop+.085*tuck,p.z)
  const turn=flip*flip*(3-2*flip)*Math.PI*2
  rig.multiplyMatrices(base,pitch.makeRotationX(turn))
  rig.multiply(yaw.makeTranslation(0,-.87,0))
  // A small fixed difference in stature keeps walking pairs distinct.
  // Scale the whole rig about its feet without changing the route height.
  if(anonymous)rig.scale(scale.set(1,.94+(p.id*3%7)*.016,1))
  block(rig,blue,0,1.008,0,.28,.452,.2)
  block(rig,white,0,1.21,0,.293,.146,.208)
  if(far){
   block(rig,hair,0,1.545,0,.35,.379,.325)
   block(rig,navy,0,.407,0,.274,.809,.163)
   block(rig,white,0,.055,-.035,.285,.11,.211)
   return d<60**2
  }
  block(rig,ink,0,1.061,.149,.267,.393,.098)
  block(rig,accent,0,1.071,.204,.236,.306,.049)
  block(rig,skin,0,1.309,0,.12,.104,.12)
  if(near){
   block(rig,navy,0,.81,0,.283,.07,.223)
   block(rig,white,0,1.015,-.104,.016,.342,.011)
   block(rig,accent,-.053,1.187,-.108,.052,.038,.011)
   block(rig,ink,0,.961,.232,.219,.091,.025)
   block(rig,jade,0,.989,.251,.215,.014,.006)
   block(rig,white,0,1.106,.231,.111,.022,.008)
   block(rig,gold,.071,.951,.251,.044,.029,.009)
   for(const s of [-1,1])block(rig,ink,s*.105,1.14,-.106,.032,.28,.026)
  }
  const head=bind(0,1.338,0,carry?-.24:clampHead(p.pitch))
  block(head,skin,0,.166,-.025,.32,.289,.281)
  block(head,hair,0,.321,-.008,.36,.148,.345)
  block(head,hair,0,.163,.091,.343,.211,.146)
  // A bob or tied hair, built from the same cubes as the rest of the batch.
  if(anonymous&&p.id%4===1){
   for(const side of [-1,1])block(head,hair,side*.16,.122,.036,.068,.262,.23)
   if(near)block(head,accent,-.182,.248,-.103,.045,.027,.06)
  }else if(anonymous&&p.id%4===3){
   block(head,hair,.012,.198,.236,.138,.268,.125)
   if(near){
    block(head,accent,.012,.289,.183,.131,.102,.065)
    block(head,hair,stride?.04*Math.sin(phase):0,.031,.255,.112,.129,.097)
   }
  }
  if(near){
   block(head,hair,0,.4,-.008,.302,.041,.278)
   const fringe=(p.id%3-1)*.023
   block(head,hair,-.075+fringe,.25,-.163,.065,.078,.049)
   block(head,hair,.07,.237+fringe*.5,-.152,.081,.063,.053)
   block(head,red,0,.089,-.169,.051,.012,.009)
   for(const s of [-1,1]){
    block(head,hair,s*.072,.167,-.169,.04,.054,.012)
    block(head,white,s*.072,.178,-.177,.013,.016,.006)
    block(head,hair,s*.16,.219,-.063,.042,.134,.149)
   }
  }
  for(const s of [-1,1]){
   const leg=bind(s*.073,.79,0,air?s*.32+tuck*.55:step*s)
   block(leg,navy,0,-.343,0,.132,.723,.151)
   block(leg,white,0,-.731,-.033,.135,.119,.216)
   if(near)block(leg,white,s*.067,-.345,0,.011,.628,.026)
   const hi=s>0&&wave<1?Math.min(1,wave*7,(1-wave)*7):0
   if(near)block(rig,white,s*.17,1.232,0,.084,.108,.131)
   const arm=bind(s*.193,1.232,0,hi?.29:carry?1.23:air?.78:-step*s,
    hi?hi*(2.48+.28*Math.sin(8*Math.PI*wave)):s*(air?.23:.034))
   block(arm,white,0,-.064,0,.102,.187,.15)
   block(arm,blue,0,-.302,0,.099,.321,.129)
   block(arm,skin,0,-.511,0,.094,.103,.104)
   if(near)block(arm,white,0,-.442,0,.103,.02,.13)
  }
  if(carry){
   const table=bind(0,1.053,-.458,study?.51:0)
   block(table,study?accent:ink,0,0,0,.465,.033,.279)
   if(study){
    for(const s of [-1,1])block(table,white,s*.11,.025,0,.206,.034,.249)
   }else{
    block(table,white,-.11,.052,0,.18,.09,.207)
    block(table,gold,.103,.052,.05,.19,.088,.087)
    block(table,jade,.103,.052,-.05,.19,.088,.087)
   }
  }
  return d<60**2
 }
 function end(){
  body.count=n;body.visible=n>0
  if(n)for(const attr of [body.instanceMatrix,body.instanceColor]){
   attr.clearUpdateRanges();attr.addUpdateRange(0,n*attr.itemSize);attr.needsUpdate=true
  }
  names?.render(tags,camera,view)
 }
 function hide(){body.visible=false;if(names)names.mesh.visible=false}
 return {begin,inView,draw,end,hide,dispose(){
  scene.remove(body)
  if(names){scene.remove(names.mesh);names.dispose()}
  body.dispose();body.geometry.dispose();body.material.dispose()
 }}
}
const clampHead=pitch=>T.MathUtils.clamp(pitch*.009,-.36,.36)
