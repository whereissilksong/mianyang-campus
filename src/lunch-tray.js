import * as T from 'three'

// First-person view model. Reserve a very thin slice of the near depth
// range for the tray so walls don't cut into it and its parts self-occlude.
const finish=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
finish.onBeforeCompile=shader=>{
 shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
  #include <project_vertex>
  gl_Position.z=gl_Position.w*(-0.998+0.005*(-mvPosition.z));
 `)
}
const cube=new T.BoxGeometry(),grain=new T.IcosahedronGeometry(.5,0)
const round=new T.IcosahedronGeometry(.5,1),stick=new T.CylinderGeometry(.40,.52,1,8)
const sun=new T.Vector3(-.48,.82,.31).normalize()

// Bake the small pieces of each dish into a single draw call. The lighting
// belongs to the view model and stays legible in the shaded dining room.
function batch(draw){
 const pts=[],rgb=[],object=new T.Object3D()
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),color=new T.Color()
 function part(geo,col,x,y,z,w,h,d,turn=0,tilt=0,pitch=0){
  object.position.set(x,y,z);object.rotation.set(pitch,turn,tilt,'YXZ')
  object.scale.set(w,h,d);object.updateMatrix()
  const ix=geo.index,pos=geo.attributes.position
  function vertex(p,i){
   p.fromBufferAttribute(pos,ix?ix.getX(i):i).applyMatrix4(object.matrix)
   pts.push(p.x,p.y,p.z)
  }
  for(let i=0;i<(ix?.count??pos.count);i+=3){
   vertex(a,i);vertex(b,i+1);vertex(c,i+2)
   const k=.61+.47*Math.max(0,b.sub(a).cross(c.sub(a)).normalize().dot(sun))
   color.set(col).multiplyScalar(k)
   for(let j=0;j<3;j++)rgb.push(color.r,color.g,color.b)
  }
 }
 draw(part)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const mesh=new T.Mesh(g,finish)
 mesh.renderOrder=200
 return mesh
}
function rounded(w,d,r){
 const path=new T.Shape(),x=w/2,z=d/2
 path.moveTo(-x+r,-z);path.lineTo(x-r,-z);path.quadraticCurveTo(x,-z,x,-z+r)
 path.lineTo(x,z-r);path.quadraticCurveTo(x,z,x-r,z);path.lineTo(-x+r,z)
 path.quadraticCurveTo(-x,z,-x,z-r);path.lineTo(-x,-z+r);path.quadraticCurveTo(-x,-z,-x+r,-z)
 return new T.ExtrudeGeometry(path,{depth:1,bevelEnabled:false,curveSegments:4}).rotateX(-Math.PI/2)
}
const grid=[-1.51,0,1.51]
function plate(part){
 const rim=rounded(4.93,1.97,.19),well=rounded(1.41,1.52,.24)
 part(rim,'#758b9e',0,-.165,0,1,.135,1)
 part(rim,'#deedf1',0,-.054,0,1.022,.072,1.032)
 part(rim,'#b3cad5',0,.018,0,.983,.006,.933)
 for(const x of grid){
  part(well,'#f4faff',x,.023,-.064,1.035,.021,1.01)
  part(well,'#879eab',x,.044,-.064,1,.008,.98)
  part(well,'#b1c3cb',x,.052,-.059,.914,.005,.916)
 }
 for(const s of [-1,1]){
  // Uniform cuffs, hands below the steel lip and thumbs above it.
  part(cube,'#163b86',s*2.465,-.425,.765,.55,.55,.556,s*.26,0,.82)
  part(cube,'#3177d3',s*2.85,-2.06,2.13,.57,.63,4.8,s*.26,0,.89)
  part(cube,'#f7f8e3',s*2.91,-1.858,2.367,.119,.034,4.76,s*.26,0,.89)
  part(cube,'#efac74',s*2.33,-.21,.44,.43,.30,.61,-s*.26)
  part(cube,'#ffce96',s*2.53,-.09,.45,.29,.39,.58,-s*.09)
  part(cube,'#ffd8a8',s*2.41,.098,.44,.42,.165,.243,-s*.29,-s*.095)
  part(cube,'#ffe3c7',s*2.29,.18,.397,.134,.02,.159,-s*.29,-s*.095)
 }
}
function chopsticks(part){
 for(const s of [-1,1]){
  part(stick,'#a14d26',0,0,s*.064,.049,2.94,.05,0,Math.PI/2+s*.022)
  part(stick,'#f4bd72',-.94,0,s*.064,.049,.023,.049,0,Math.PI/2)
 }
}

// Fixed local scatter keeps food still while walking, including on mobile.
function portion(index){
 let seed=4359+index
 function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 return batch(part=>{
  if(index===0){
   part(round,'#e5dcc1',0,.051,0,1.17,.51,1.2)
   for(let j=0;j<80;j++){
    const a=rnd()*6.28,r=Math.sqrt(rnd()),x=Math.cos(a)*r*.535,z=Math.sin(a)*r*.54
    part(grain,rnd()>.5?'#fffcec':'#fffbf4',x,.112+Math.sqrt(1-r*r)*.179,z,.162,.11,.096,rnd()*6)
   }
   for(let k=0;k<13;k++)part(grain,k%4?'#403034':'#569044',rnd()*.31-.15,.322,rnd()*.31-.15,.059,.024,.039,rnd()*4)
  }else if(index===1||index===2){
   const chicken=index===1
   part(round,chicken?'#984626':'#cb4a1c',0,.043,0,1.36,.15,1.35)
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    if(Math.abs(i)+Math.abs(j)===4)continue
    const x=i*.21+rnd()*.066,z=j*.22+(rnd()-.5)*.12,y=.182-(i*i+j*j)*.014
    part(cube,chicken?['#c37328','#e58439','#e6a058'][Math.floor(rnd()*3)]:rnd()>.48?'#ffc488':'#ffdfa8',
      x,y,z,.206,.187,.201,rnd()*.8,rnd()*.5,rnd()*.4)
    if((i+j)%2===0)part(grain,chicken?'#f4c478':'#8f3c16',x+.065,y+.113,z,.152,.082,.092,rnd()*4)
    part(cube,j%2?'#6a9d39':'#c13712',x-.058,y+.116,z-.051,.074,.056,.119,rnd()*3,rnd()*.7)
   }
  }else if(index===3){
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const x=i*.33+.128*(rnd()-.5),z=j*.33+.122*(rnd()-.5),y=.235+.105*rnd()-.049*(i*i+j*j)
    part(cube,'#bfdb6d',x,.121,z,.14,.19,.31,rnd()*3)
    for(let k=0;k<4;k++)part(grain,['#389245','#73b738','#4c9421','#79b327'][k],x+(k%2-.5)*.163,y+rnd()*.12,z+(k<2?-.09:.09),.231+rnd()*.06,.22+rnd()*.066,.231+rnd()*.048,rnd()*5)
    part(grain,'#fff7d0',x,.107,z+.19,.086,.069,.16,rnd()*4)
   }
  }else{
   for(let i=0;i<37;i++){
    const a=i*2.4,r=Math.sqrt(i/37)*.53,x=r*Math.sin(a),z=r*Math.cos(a)
    part(grain,['#ffd54e','#f94c29','#ffb422','#f56427','#ffe169'][i%5],x,.23-.24*r,z,.312,.194,.245,a,.3,a)
    if(i%4===0)part(cube,'#51803a',x,.36-.24*r,z,.055,.026,.076,a)
   }
  }
 })
}
export function makeTray(){
 const rig=new T.Group(),tray=new T.Group(),sticks=batch(chopsticks)
 const foods=Array.from({length:5},(_,i)=>portion(i))
 tray.add(batch(plate),sticks,...foods)
 rig.add(tray)
 function update(camera,eye,order,progress,now,changed){
  rig.visible=!eye.third&&!eye.study
  if(!rig.visible)return
  rig.position.copy(camera.position);rig.quaternion.copy(camera.quaternion)
  const half=1.15*Math.tan(camera.fov*Math.PI/360),narrow=camera.aspect<.82
  const sit=progress>=4,age=Math.max(0,(now-changed)/1000)
  const walk=eye.moving&&!sit?Math.sin(eye.phase*2)*.012:0
  const bite=progress>4?Math.sin(Math.PI*Math.min(1,age/.4)):0
  const eating=sit?Math.min(age*3,1):0
  const sitLift=progress>4?1:eating
  const scale=half*Math.min(.246,camera.aspect*.266)*(1+.12*sitLift)
  tray.position.set(0,half*((narrow?-.462:-.659)+walk+.19*sitLift),-1.15)
  tray.rotation.set(.36+.18*sitLift,0,walk*.86)
  tray.scale.setScalar(scale)
  sticks.position.set(.1+.83*bite,.092+bite*.83,.827-bite*.78)
  sticks.rotation.set(0,-.032+bite*.17,bite*.42)
  for(let i=0;i<foods.length;i++)foods[i].visible=false
  for(let k=0;k<3;k++){
   if(k>=progress||progress>5+k)continue
   const item=foods[order[k].dish],arrive=progress===k+1,leaving=progress===k+5
   const f=leaving?Math.max(0,1-age/.34):arrive?Math.min(age*5.8,1):1
   item.visible=f>.001
   item.position.set(grid[k],.071+(leaving?bite*.55:arrive?(1-f)*.4:0),-.059+(leaving?.82*bite:0))
   item.scale.setScalar(f)
  }
 }
 return {rig,update}
}
