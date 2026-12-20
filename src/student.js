import * as T from 'three'

// Rigid blocks in one skinned draw. Box centres and joint positions below
// are all given in the standing pose, in metres from the soles.
function blockRig(){
 const cube=new T.BoxGeometry(),src=cube.attributes
 const bones=[],positions=[],normals=[],colors=[],joints=[],weights=[],index=[]
 function joint(name,parent,x,y,z){
  const node=new T.Bone()
  node.name=name
  node.position.set(x,y,z)
  node.rest=node.position.clone()
  if(parent){node.position.sub(parent.rest);parent.add(node)}
  node.slot=bones.length;bones.push(node)
  return node
 }
 function box(node,color,x,y,z,w,h,d){
  const first=positions.length/3,c=new T.Color(color)
  for(let i=0;i<src.position.count;i++){
   positions.push(x+src.position.getX(i)*w,y+src.position.getY(i)*h,z+src.position.getZ(i)*d)
   normals.push(src.normal.getX(i),src.normal.getY(i),src.normal.getZ(i))
   colors.push(c.r,c.g,c.b)
   joints.push(node.slot,0,0,0);weights.push(1,0,0,0)
  }
  for(const i of cube.index.array)index.push(first+i)
 }
 function finish(){
  const geometry=new T.BufferGeometry()
  geometry.setIndex(index)
  for(const [key,data] of [['position',positions],['normal',normals],['color',colors],['skinWeight',weights]]){
   geometry.setAttribute(key,new T.Float32BufferAttribute(data,key==='skinWeight'?4:3))
  }
  geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
  cube.dispose()
  const cloth=new T.MeshLambertMaterial({vertexColors:true,emissive:0x070b13})
  const body=new T.SkinnedMesh(geometry,cloth)
  body.name='绵中学生'
  body.add(bones[0]);body.bind(new T.Skeleton(bones))
  body.frustumCulled=false
  body.userData.noWalk=true
  return body
 }
 return {box,joint,finish}
}

// Alpha falls to zero at the rim. No texture load or shadow-map update.
function footShadow(){
 const pos=[],colors=[],idx=[],n=24
 for(const [i,[r,alpha]] of [[0,.44],[.42,.33],[.76,.13],[1,0]].entries()){
  for(let j=0;j<n;j++){
   const a=2*Math.PI*j/n
   pos.push(.30*r*Math.cos(a),0,.20*r*Math.sin(a))
   colors.push(.018,.026,.047,alpha)
   if(i){
    const k=n*i+j,l=n*i+(j+1)%n
    idx.push(k-n,l-n,k,k,l-n,l)
   }
  }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(colors,4))
 geom.setIndex(idx)
 const m=new T.Mesh(geom,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}))
 m.name='脚下软影';m.userData.noWalk=true
 m.position.set(0,.021,-.025)
 return m
}

const blue='#2163cd',royal='#19419c',ink='#172f57',sky='#61c4ef'
const white='#faf9ec',seam='#c4d9e9',gold='#ffc347',orange='#e18033'
const skin='#ffcf9e',peach='#e99265',hair='#272339',brown='#48354a'
const hipY=.765,kneeY=.412,ankleY=.091

function makeHead(box,h){
 box(h,skin,0,1.503,-.024,.312,.298,.275)
 box(h,skin,0,1.361,-.049,.247,.036,.201)
 box(h,hair,0,1.589,.091,.352,.234,.157)
 box(h,hair,0,1.664,-.005,.367,.128,.344)
 box(h,brown,-.008,1.734,-.005,.298,.035,.274)
 box(h,hair,.017,1.75,-.065,.127,.040,.101)
 box(h,brown,.075,1.729,-.144,.11,.038,.058)
 box(h,hair,-.098,1.736,.062,.098,.041,.125)
 // Choppy fringe, stepped nape and a small highlight across the crown.
 for(const [i,l] of [.09,.036,.074,.029,.048,.017,.091].entries()){
  box(h,hair,(i-3)*.049,1.617-l/2,-.161,.049,l+.027,.048)
 }
 for(const [i,l] of [.041,.068,.055,.079,.047,.064,.032].entries()){
  box(h,i%3===0?'#342940':hair,(i-3)*.048,1.491-l/2,.128,.048,l+.048,.087)
 }
 for(const [x,y,w] of [[-.121,1.695,.051],[-.068,1.708,.055],[.107,1.678,.043]]){
  box(h,brown,x,y,.170,w,.018,.013)
 }
 for(const s of [-1,1]){
  box(h,skin,.161*s,1.476,-.011,.034,.063,.051)
  box(h,peach,.178*s,1.475,-.019,.004,.031,.022)
  box(h,hair,.16*s,1.574,-.025,.039,.111,.244)
  box(h,hair,.16*s,1.516,-.089,.035,.073,.052)
  box(h,brown,.177*s,1.604,.029,.012,.03,.073)
  box(h,hair,.071*s,1.511,-.165,.036,.051,.012)
  box(h,'#633d3c',.071*s,1.496,-.172,.031,.013,.004)
  box(h,white,.071*s-.006,1.522,-.173,.012,.014,.006)
  box(h,brown,.075*s,1.557,-.165,.051,.011,.008)
  box(h,'#f3927c',.101*s,1.459,-.165,.045,.017,.008)
  box(h,'#a35144',.02*s,1.439,-.165,.009,.01,.008)
 }
 box(h,'#a35144',0,1.432,-.165,.033,.009,.008)
}

function schoolbag(box,bag){
 // Navy shell, handle, top pocket and a contrasting roll of binding.
 box(bag,ink,0,1.051,.146,.267,.374,.089)
 box(bag,ink,0,1.238,.139,.219,.048,.079)
 box(bag,'#13365d',0,1.285,.133,.092,.018,.022)
 for(const s of [-1,1])box(bag,ink,s*.037,1.265,.133,.018,.048,.022)
 box(bag,'#287fbe',0,1.108,.185,.244,.245,.044)
 box(bag,sky,0,1.217,.207,.222,.012,.006)
 box(bag,ink,0,1.196,.208,.225,.009,.006)
 box(bag,gold,.082,1.181,.216,.014,.037,.012)
 box(bag,'#17426e',0,.947,.195,.229,.134,.048)
 box(bag,'#1497a6',0,.94,.219,.213,.109,.022)
 box(bag,'#52d2c6',0,.979,.231,.206,.009,.005)
 box(bag,'#0d687f',0,.9,.231,.195,.008,.005)
 // Pixel paper aeroplane and a trailing dashed line. Merge adjacent pixels.
 const plane=[
  '            W','         WWWW','      WWWWWB ','   WWWWWWBB  ',
  'WWWWWWWBWWB  ','  BBBBWWWW   ','     BWWWW   ','     BW W    ','     B       '
 ]
 for(const [i,row] of plane.entries())for(let pattern=/W+|B+/g,run;(run=pattern.exec(row));){
  const len=run[0].length
  box(bag,run[0][0]==='W'?white:'#8ae1f2',
   (run.index+len/2-6)*.012,1.163-i*.012,.211,len*.012,.012,.006)
 }
 for(let i=0;i<3;i++)box(bag,white,-.087+i*.022,1.048+i*.009,.211,.013,.006,.006)
 box(bag,gold,-.077,1.153,.211,.03,.009,.006)
 box(bag,gold,-.077,1.153,.211,.009,.03,.006)
 for(const s of [-1,1]){
  box(bag,'#1c5075',s*.13,.96,.15,.044,.132,.073)
  box(bag,'#5188a9',s*.13,1.016,.152,.048,.012,.08)
  box(bag,ink,s*.102,.889,.226,.017,.049,.01)
 }
 box(bag,'#8ce4e1',.137,1.078,.15,.043,.113,.046)
 box(bag,white,.137,1.14,.15,.046,.019,.049)
 box(bag,gold,.137,1.16,.15,.036,.022,.041)
 box(bag,'#ef933a',-.069,.949,.234,.018,.056,.007)
 box(bag,white,.048,.946,.234,.071,.038,.006)
 box(bag,blue,.048,.949,.238,.051,.01,.003)
}

export function createStudent(){
 const root=new T.Group(),{joint,box,finish}=blockRig()
 root.name='步行学生';root.userData.noWalk=true
 const hips=joint('hips',null,0,hipY,0)
 const torso=joint('torso',hips,0,.81,0)
 const head=joint('head',torso,0,1.337,0)
 const bag=joint('backpack',torso,0,1.227,.118)
 box(hips,royal,0,.79,0,.269,.115,.174)
 box(torso,blue,0,1.005,0,.271,.429,.20)
 box(torso,royal,0,.815,0,.276,.051,.21)
 box(torso,sky,0,.85,0,.273,.012,.204)
 box(torso,white,0,1.203,0,.284,.155,.205)
 box(torso,sky,0,1.12,0,.276,.016,.204)
 box(torso,skin,0,1.327,0,.117,.086,.119)
 box(torso,blue,0,1.287,0,.202,.062,.174)
 box(torso,seam,0,1.051,-.106,.012,.466,.012)
 box(torso,gold,0,1.221,-.116,.017,.032,.009)
 box(torso,blue,-.055,1.176,-.106,.049,.046,.011)
 box(torso,white,-.055,1.177,-.113,.031,.009,.006)
 makeHead(box,head)
 schoolbag(box,bag)
 const limbs=[]
 for(const s of [-1,1]){
  const tag=s<0?'L':'R',x=s*.072,a=s*.185
  const arm=joint('arm'+tag,torso,a,1.226,0)
  const elbow=joint('elbow'+tag,arm,a,.969,0)
  const thigh=joint('thigh'+tag,hips,x,hipY,0)
  const shin=joint('knee'+tag,thigh,x,kneeY,0)
  const foot=joint('shoe'+tag,shin,x,ankleY,0)
  limbs.push({s,arm,elbow,thigh,shin,foot})
  // Bag straps travel over the shoulders to the front buckles.
  box(torso,ink,s*.105,1.257,0,.038,.068,.23)
  box(torso,ink,s*.105,1.108,-.113,.038,.307,.021)
  box(torso,'#537fa0',s*.105,1.16,-.125,.012,.202,.004)
  box(torso,seam,s*.105,1.032,-.128,.045,.045,.009)
  box(torso,ink,s*.105,1.032,-.135,.03,.019,.007)
  // White yoke, blue sleeves, ribbed cuffs and small block hands.
  box(arm,white,a,1.18,0,.093,.169,.151)
  box(arm,blue,a,1.032,0,.092,.157,.139)
  box(arm,sky,a,1.101,0,.095,.024,.152)
  box(arm,blue,a+s*.047,1.202,0,.005,.031,.125)
  box(elbow,blue,a,.87,0,.086,.228,.131)
  box(elbow,white,a+s*.044,.887,0,.005,.174,.021)
  box(elbow,royal,a,.757,0,.092,.048,.135)
  box(elbow,white,a,.768,0,.094,.009,.137)
  box(elbow,skin,a,.687,-.004,.083,.098,.107)
  box(elbow,skin,a-s*.034,.701,-.049,.037,.058,.041)
  // Twin trouser stripes continue to the ankle, with a dark inset at the knee.
  box(thigh,royal,x,.595,0,.131,.399,.155)
  box(shin,royal,x,.26,0,.123,.349,.143)
  for(const [bone,y,h,w] of [[thigh,.6,.347,.066],[shin,.26,.324,.062]]){
   box(bone,white,x+s*w,y,0,.005,h,.024)
   box(bone,sky,x+s*w,y,.024,.005,h,.009)
  }
  box(shin,ink,x,.129,0,.126,.044,.147)
  box(foot,ink,x,.018,-.036,.128,.024,.222)
  for(const z of [-.131,-.094,-.057,.022,.059]){
   box(foot,z<-.1||z>.04?royal:ink,x,.003,z,.123,.006,.032)
  }
  box(foot,white,x,.043,-.036,.13,.029,.225)
  box(foot,seam,x,.074,-.037,.122,.037,.217)
  box(foot,white,x,.103,-.014,.122,.053,.159)
  box(foot,blue,x,.07,-.147,.093,.014,.006)
  box(foot,blue,x+s*.062,.076,-.059,.004,.021,.052)
  box(foot,blue,x,.087,.066,.123,.05,.022)
  box(foot,gold,x,.092,.078,.048,.017,.005)
  for(const z of [-.064,-.034])box(foot,blue,x,.132,z,.084,.007,.011)
  for(const z of [-.118,-.09,.017,.046])box(foot,sky,x+s*.064,.017,z,.006,.016,.014)
 }
 const shadow=footShadow()
 root.add(finish(),shadow)
 const upper=hipY-kneeY,lower=kneeY-ankleY,leg=upper+lower
 const acos=v=>Math.acos(T.MathUtils.clamp(v,-1,1))
 function pose({wave=0,flip=0,phase=0,speed=0,grounded=true,vy=0,pitch=0,strafe=0,forward=0,floor}={}){
  const walk=T.MathUtils.clamp(speed/2.75,0,1)
  const run=T.MathUtils.clamp((speed-2.75)/3,0,1)
  const n=Math.hypot(strafe,forward)
  const f=n?forward/n:1,side=n?strafe/n:0
  const swing=Math.cos(phase),step=Math.sin(phase),stride=walk*.209+run*.091
  const air=grounded?0:1,launch=T.MathUtils.clamp(vy/4.82,-1,1)
  // The hips fall slightly at full stride. The stance shoe stays level,
  // while the swinging shoe rolls off the toe and lifts through mid-step.
  const reach=stride*swing*Math.hypot(f,side*.64)
  const drop=grounded?leg-Math.sqrt(leg*leg-reach*reach)+.012*walk:.026
  // Rotate about the pelvis, not the soles. Draw the knees in through
  // the fast middle portion, then extend for contact. Local forward is -Z.
  const t=T.MathUtils.clamp(flip,0,1)
  const tuck=Math.sin(Math.PI*t)**1.35
  hips.position.y=hipY-drop+.15*tuck
  hips.rotation.x=2*Math.PI*t*t*(3-2*t)
  torso.rotation.set(-.078*walk*f-.055*run-.105*air,.082*swing*walk*f,-.074*side*walk+.018*step*walk,'YXZ')
  head.rotation.set(T.MathUtils.clamp(pitch*.52,-.4,.4)-torso.rotation.x*.67,
   -torso.rotation.y*.77-side*.16*walk,-torso.rotation.z*.56,'YXZ')
  bag.position.y=bag.rest.y-torso.rest.y+.009*walk*step*step
  bag.rotation.x=-.028*walk*(1+step)-.056*air
  for(const {s,arm,elbow,thigh,shin,foot} of limbs){
   const cycle=swing*s,lift=Math.max(0,-step*s)
   const dx=grounded?s*Math.max(-.007,s*side*stride*cycle*.64):s*.034
   const dz=grounded?-f*stride*cycle:-s*.105-.046*f
   const roll=grounded?cycle*lift*.36*walk:-.26+.11*s
   // Keep the ends of the rectangular sole above the contact plane even
   // during slow toe-off, before the normal swing curve gains height.
   const clearance=Math.sin(roll)*(roll<0?-.147:.075)-ankleY*(1-Math.cos(roll))
   let up=grounded?Math.max(clearance,lift**1.55*(.107*walk+.079*run)):.124+.052*s+.027*launch
   if(grounded&&floor){
    // One foot can already be over the next riser while the body is still
    // on the previous step. Sample both sides of the heel and toe before IK.
    const p=root.position,c=Math.cos(root.rotation.y),sn=Math.sin(root.rotation.y)
    let contact=0
    for(const gz of [dz-.15,dz+.078])for(const gx of [s*.072+dx-.063,s*.072+dx+.063]){
     const h=floor(p.x+gx*c+gz*sn,p.z+gz*c-gx*sn,p.y+.37)
     if(h>p.y&&h<=p.y+.37)contact=Math.max(contact,h-p.y)
    }
    up=Math.max(up,contact+clearance)
   }
   // Solve the two rigid leg lengths in the plane of each foot target.
   const down=leg-drop-up,vertical=Math.hypot(dx,down),length=Math.hypot(vertical,dz)
   const bend=acos((upper*upper+length*length-lower*lower)/(2*upper*length))
   thigh.rotation.set(Math.atan2(-dz,vertical)+bend,0,Math.atan2(dx,down),'ZXY')
   shin.rotation.x=-acos((length*length-upper*upper-lower*lower)/(2*upper*lower))
   foot.quaternion.copy(thigh.quaternion).multiply(shin.quaternion).invert()
   foot.rotateX(roll)
   arm.rotation.x=grounded?-.066-cycle*f*(walk*.49+run*.18)-.21*run:-s*.63+.25*launch
   arm.rotation.z=s*(.004+.039*walk+.23*air)+.024*side*cycle*walk
   elbow.rotation.x=.14+.18*walk+.47*run+.39*air
  }
  if(tuck>0){
   torso.rotation.x-=.50*tuck
   head.rotation.x-=.33*tuck
   for(const {s,arm,elbow,thigh,shin,foot} of limbs){
    const blend=(x,y)=>x+(y-x)*tuck
    thigh.rotation.x=blend(thigh.rotation.x,1.79)
    shin.rotation.x=blend(shin.rotation.x,-2.17)
    foot.rotation.x=blend(foot.rotation.x,.18)
    arm.rotation.x=blend(arm.rotation.x,.84)
    arm.rotation.z=blend(arm.rotation.z,s*.13)
    elbow.rotation.x=blend(elbow.rotation.x,.95)
   }
  }
  // Lift, wave and return to the current walking pose over the network gesture.
  if(wave>0&&wave<1&&grounded){
   const {arm,elbow}=limbs[1],weight=Math.min(1,wave*7,(1-wave)*7)
   arm.rotation.x+=(.25-arm.rotation.x)*weight
   arm.rotation.z+=(2.31+.18*Math.sin(8*Math.PI*wave)-arm.rotation.z)*weight
   elbow.rotation.x+=(.12-elbow.rotation.x)*weight
   elbow.rotation.z=(.37+.26*Math.sin(8*Math.PI*wave))*weight
  }else limbs[1].elbow.rotation.z=0
  shadow.visible=grounded
 }
 pose()
 return {root,pose}
}
