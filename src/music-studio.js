import * as T from 'three'

// 六艺苑 · 室内示意。三角钢琴每间一架，左前方琴位、座位和陈设尺寸按通行空间估算。
// Bake the curved case, angled lid, cast frame and strings into a single
// geometry. White keys, stools and the remaining box details use the room batch.
const lacquer='#171c25',edge='#2c3543',brass='#d6a157',wood='#ca9159',steel='#838c92'
function solids(scene,name){
 const points=[],colors=[],matrix=new T.Matrix4(),point=new T.Vector3(),rgb=new T.Color()
 const tube=new T.CylinderGeometry(1,1,1,8)
 const up=new T.Vector3(0,1,0)
 function add(geometry,tint,m){
  const {position:p}=geometry.attributes,idx=geometry.index
  rgb.set(tint)
  for(let i=0;i<(idx?.count??p.count);i++){
   point.fromBufferAttribute(p,idx?idx.getX(i):i).applyMatrix4(m)
   points.push(point.x,point.y,point.z);colors.push(rgb.r,rgb.g,rgb.b)
  }
 }
 function rod(color,a,b,r,shape=tube){
  const dir=new T.Vector3().subVectors(b,a),length=dir.length()
  const q=new T.Quaternion().setFromUnitVectors(up,dir.normalize())
  matrix.compose(point.lerpVectors(a,b,.5),q,new T.Vector3(r,length,r))
  add(shape,color,matrix)
 }
 function finish(){
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals();tube.dispose()
  const mesh=new T.Mesh(geometry,new T.MeshPhongMaterial({
   vertexColors:true,emissive:0x151719,specular:0x5e605e,shininess:46
  }))
  mesh.name=name;mesh.userData.noWalk=true
  scene.add(mesh)
 }
 return {add,rod,finish}
}

function piano({scene,trim,shadow,barrier,surface}){
 const px=-2.53,pz=-2.42,yaw=.46,c=Math.cos(yaw),s=Math.sin(yaw)
 const {add,rod,finish}=solids(scene,'三角钢琴 · 琴体与弦列')
 const at=(x,y,z)=>new T.Vector3(px+c*x+s*z,y,pz-s*x+c*z)
 const base=new T.Matrix4().makeRotationY(yaw).setPosition(px,0,pz)
 function block(col,x,y,z,w,h,d){
  const p=at(x,y,z)
  trim(col,p.x,p.y,p.z,w,h,d,yaw)
 }
 // In plan, the long straight bass side is the hinge. The curved treble
 // rim shortens towards the upper octaves. Shape coordinates are (x,-z).
 const plan=new T.Shape()
 plan.moveTo(-.773,-.554);plan.lineTo(.773,-.554);plan.lineTo(.773,-.091)
 plan.bezierCurveTo(.773,.5,.338,.49,.175,.859)
 plan.bezierCurveTo(.005,1.248,-.059,1.39,-.435,1.39)
 plan.bezierCurveTo(-.674,1.39,-.773,1.252,-.773,1.075)
 plan.closePath()
 const outline=plan.getPoints(16)
 const hinge=-.765,opening=.566
 const hingeFrame=base.clone().multiply(new T.Matrix4().makeTranslation(hinge,.998,0))
  .multiply(new T.Matrix4().makeRotationZ(opening)).multiply(new T.Matrix4().makeTranslation(-hinge,0,0))
 function shell(col,y,h,size=1,hole=0,raised=false){
  const shape=new T.Shape(outline.map(p=>p.clone().multiplyScalar(size)))
  if(hole)shape.holes.push(new T.Path(outline.map(p=>p.clone().multiplyScalar(hole)).reverse()))
  const geo=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,steps:1})
  geo.rotateX(-Math.PI/2);geo.translate(0,y,0)
  add(geo,col,raised?hingeFrame:base);geo.dispose()
 }
 shell(lacquer,.612,.156)
 shell('#ac6530',.767,.032,.964)
 shell('#dba75f',.797,.044,.954,.882)
 shell(lacquer,.74,.239,1,.948)
 shell('#aa7e47',.959,.006,1.003,.997)
 shell(edge,.977,.018,1.002,.951)
 shell(lacquer,0,.046,1.012,0,true)
 shell('#3e4651',-.008,.009,1.009,.989,true)
 // Cast iron ribs, bridge, copper bass strings and finer steel treble strings.
 function bridge(x){
  let v=0
  for(let i=1;i<outline.length;i++){
   const p=outline[i-1],q=outline[i]
   if(x<Math.min(p.x,q.x)||x>Math.max(p.x,q.x)||p.x===q.x)continue
   v=Math.max(v,p.y+(q.y-p.y)*(x-p.x)/(q.x-p.x))
  }
  return -v*.90
 }
 const wire=new T.CylinderGeometry(1,1,1,3,1,true)
 for(let i=0;i<88;i++){
  const x=(i-43.5)*.01534,u=x*.95-.025
  rod(i<24?'#f6ca86':'#d4d4be',at(x,.842,.374),at(u,.842,bridge(u)),i<24?.0032:.0019,wire)
  block('#76604d',x,.847,.397+i%2*.029,.009,.018,.012)
 }
 wire.dispose()
 for(const x of [-.68,-.29,.12,.466,.677])
  rod(brass,at(x,.869,.387),at(x*.95-.025,.867,bridge(x*.95-.025)),.023)
 block(brass,0,.841,.384,1.385,.049,.059)
 block('#941f25',0,.851,.318,1.365,.015,.011)
 const prop=new T.Vector3(.59,0,.277).applyMatrix4(hingeFrame)
 rod(edge,at(.507,.944,-.357),prop,.017)
 rod(brass,at(.505,.906,-.362),at(.51,.972,-.331),.023)
 for(const z of [-.996,-.372,.24])rod(brass,at(hinge,.994,z),at(hinge,.994,z+.112),.011)
 // Keybed, fallboard, cheeks and 88 individually spaced keys from A0 to C8.
 block(lacquer,0,.652,.741,1.546,.146,.452)
 block(edge,0,.72,.962,1.533,.029,.023)
 block(lacquer,0,.891,.568,1.51,.217,.048)
 block(brass,0,.85,.594,.19,.015,.006)
 block('#932d34',0,.752,.623,1.376,.032,.014)
 for(const side of [-1,1])block(lacquer,side*.727,.758,.748,.092,.163,.442)
 const key=1.351/52
 for(let i=0;i<52;i++){
  const x=(i-25.5)*key
  block('#faf7eb',x,.746,.787,key-.0016,.045,.318)
  if(i<51&&[0,2,3,5,6].includes(i%7))block('#10141d',x+key/2,.784,.722,.0153,.04,.191)
 }
 block(lacquer,0,1.011,.551,.655,.032,.132)
 block(edge,0,1.173,.517,.624,.324,.031)
 block('#191e25',0,1.036,.606,.64,.036,.043)
 const sheet=at(0,1.18,.536)
 surface(sheet.x,sheet.y,sheet.z,.539,.264,yaw,score,0,896,448)
 // Three tapered feet with brass casters and the pedal lyre.
 const leg=new T.CylinderGeometry(1,.56,1,6)
 for(const [x,z] of [[-.665,.682],[.665,.682],[-.429,-1.123]]){
  rod(lacquer,at(x,.082,z),at(x,.63,z),.074,leg)
  rod(brass,at(x,.058,z),at(x,.142,z),.045)
  rod('#675846',at(x-.019,.038,z),at(x+.019,.038,z),.038)
  block(edge,x,.58,z,.156,.089,.156)
 }
 leg.dispose()
 for(const side of [-1,1]){
  block(lacquer,side*.114,.338,.651,.039,.512,.047)
  rod(edge,at(side*.114,.14,.631),at(side*.206,.618,.322),.014)
 }
 block(lacquer,0,.105,.676,.284,.104,.106)
 for(let j=-1;j<=1;j++){
  rod(brass,at(j*.072,.16,.684),at(j*.072,.619,.684),.008)
  block(brass,j*.073,.087,.773,.039,.027,.165)
 }
 // Quilted adjustable bench.
 for(const x of [-.273,.273])for(const z of [1.349,1.628]){
  block(lacquer,x,.216,z,.052,.432,.056)
  block(brass,x,.024,z,.056,.048,.06)
 }
 block(lacquer,0,.411,1.488,.667,.083,.366)
 block('#3b3031',0,.477,1.488,.681,.092,.393)
 for(let j=-2;j<=2;j++)for(const z of [1.399,1.562])block('#241e21',j*.123,.524,z,.014,.005,.014)
 for(const side of [-1,1])rod(edge,at(side*.321,.403,1.487),at(side*.373,.403,1.487),.045)
 // Short unrotated strips follow the bent rim without closing the aisle.
 for(const [x,z,w,h,d] of [[-.425,-1.123,.63,1.22,.59],[-.279,-.616,.94,1.52,.62],
   [-.093,-.14,1.36,1.73,.66],[0,.32,1.552,1.83,.48],[0,.752,1.544,.826,.427],[0,1.488,.674,.514,.389]]){
  const p=at(x,0,z),width=c*w+s*d,depth=s*w+c*d
  barrier(p.x,h/2,p.z,width,h,depth)
  shadow(p.x,p.z,width*.79,depth*.74,.205)
 }
 finish()
}

function staff(ctx,x,y,w,dy,melody,color){
 ctx.fillStyle=ctx.strokeStyle=color
 ctx.lineWidth=Math.max(1,dy*.105)
 for(let i=0;i<5;i++)ctx.fillRect(x,y+i*dy,w,ctx.lineWidth)
 ctx.fillRect(x+w-1,y,ctx.lineWidth*1.5,dy*4)
 const start=x+dy*4,dx=(w-dy*5)/melody.length
 for(let i=0;i<melody.length;i++){
  const u=start+i*dx,v=y+dy*(5-melody[i]/2),down=melody[i]>5
  if(i&&i%4===0)ctx.fillRect(u-dx*.5,y,ctx.lineWidth,dy*4)
  if(!melody[i])ctx.fillRect(u-dy,v,2*dy,ctx.lineWidth)
  ctx.beginPath();ctx.ellipse(u,v,dy*.67,dy*.47,-.37,0,2*Math.PI);ctx.fill()
  ctx.fillRect(u+(down?-.65:.55)*dy,v,ctx.lineWidth,dy*(down?3.15:-3.15))
 }
 // A drawn treble clef keeps tiny printed staves independent of local fonts.
 ctx.save();ctx.translate(x+dy*1.54,y);ctx.scale(dy,dy)
 ctx.lineWidth=.22;ctx.beginPath()
 ctx.moveTo(.35,3.46);ctx.bezierCurveTo(-1.5,2.5,1.62,1.13,1.15,3.22)
 ctx.bezierCurveTo(.86,4.56,-1.98,4,-1.18,2.18)
 ctx.bezierCurveTo(-.91,1.41,1.6,.12,.39,-1.52)
 ctx.bezierCurveTo(-.85,-.45,.25,2.03,.61,4.66)
 ctx.bezierCurveTo(.78,5.97,-.77,5.87,-.61,5.01);ctx.stroke();ctx.restore()
}
function score(c,w,h){
 c.fillStyle='#faf6e6';c.fillRect(0,0,w,h)
 c.fillStyle='#c2bbaa';c.fillRect(w/2-2,0,4,h)
 for(let page=0;page<2;page++){
  const x=page*w*.5+27
  for(let j=0;j<6;j++){
   const notes=Array.from({length:12},(_,k)=>1+(k+page*3+j*2)%7)
   staff(c,x,44+j*64,w/2-54,6,notes,'#4d4847')
  }
 }
}
function notation(c,w,h){
 c.fillStyle='#131519';c.fillRect(0,0,w,h)
 c.fillStyle='#fbf1dc';c.font='46px KaiTi, serif'
 c.fillText('C 大调音阶',86,68)
 const up=[0,1,2,3,4,5,6,7]
 for(let j=0;j<2;j++){
  const notes=j?up.slice().reverse():up,y=128+j*198
  staff(c,92,y,w-184,19,notes,'#edf4ea')
  c.font='italic 35px Georgia';c.fillStyle='#ffdb8a'
  const names=['do','re','mi','fa','sol','la','si','do']
  for(let i=0;i<8;i++)c.fillText(names[notes[i]],150+(w-279)*i/8,y+149)
 }
}
function classroom({box,trim,shadow,surface,barrier}){
 // The gaps between seating banks line up with the door. The side windows,
 // front teaching space and piano are reached without threading through a row.
 const x=.61
 box('#896448',x,1.855,-4.938,5.29,1.88,.106)
 surface(x,1.855,-4.88,5.146,1.73,0,notation,0,1536,518)
 trim('#b58352',x,.925,-4.797,5.24,.064,.236)
 trim('#eae8d7',.78,.972,-4.756,.18,.026,.029)
 trim('#657582',1.254,.983,-4.773,.226,.055,.092)
 for(const side of [-1,1]){
  for(let j=0;j<6;j++){
   const z=-3.81+j*1.381
   trim(j%2?'#c6b6a3':'#afbfc0',side*5.931,1.934,z,.103,2.16,1.318)
   for(let k=-4;k<=4;k++)
    trim(j%2?'#ad9277':'#93a7a8',side*5.869,1.934,z+.135*k,.022,2.078,.032)
  }
  for(let i=0;i<9;i++)trim(wood,side*(3.49+.264*i),1.8,-4.921,.125,3.49,.112)
 }
 // Record cabinet and vertical stacks of score folders.
 box('#936443',4.476,.57,-4.552,2.306,1.138,.598)
 trim(wood,4.476,1.165,-4.552,2.415,.064,.635)
 for(const y of [.332,.817]){
  trim('#543e35',4.476,y,-4.242,2.201,.423,.033)
  for(let k=0;k<26;k++){
   const h=.252+.026*(k%5),u=3.447+k*.081
   trim(['#54758a','#809b95','#ba6f56','#d4bc92'][k%4],u,y-.194+h/2,-4.19,.073,h,.101)
   trim('#faf1e2',u,y-.128,-4.136,.039,.068,.008)
  }
 }
 shadow(4.476,-4.46,2.3,.62)
 for(const side of [-1,1])for(let i=0;i<4;i++)for(let j=0;j<2;j++){
  const u=(1.482+i*1.061)*side,z=.826+j*1.501
  // Paired tablet, backrest and seat on a black steel frame.
  barrier(u,.458,z,.508,.916,.529)
  shadow(u,z,.512,.532,.24)
  trim('#456781',u,.449,z,.498,.082,.483)
  trim('#4c7086',u,.786,z+.218,.491,.253,.069)
  for(const a of [-1,1])for(const b of [-1,1]){
   const h=b>0?.821:.416
   trim(edge,u+a*.183,h/2,z+b*.189,.034,h,.035)
  }
  if(i%2===0){
   const t=u+side*.39,v=z-.584
   barrier(t,.588,v,.493,1.176,.23)
   trim(edge,t,.536,v,.035,1.021,.034)
   for(let k=0;k<3;k++){
    const a=2*Math.PI*k/3
    trim(edge,t+Math.sin(a)*.123,.04,v+Math.cos(a)*.123,.027,.052,.247,a)
   }
   trim(edge,t,1.044,v,.498,.29,.036)
   trim(edge,t,.905,v+.029,.503,.028,.089)
   for(const a of [-1,1]){
    trim('#f5f4e7',t+a*.111,1.048,v+.024,.212,.25,.008)
    for(let k=0;k<4;k++)trim('#9e9892',t+a*.111,1.134-.052*k,v+.03,.17,.011,.004)
   }
  }
 }
}

// A single pane shader projects the static studio walls, floor, lights and
// grab rails from the viewer's reflected ray. No secondary camera or scene
// capture is needed for each copy of the room. Moving avatars are omitted.
function mirror(scene){
 const material=new T.ShaderMaterial({
  vertexShader:`
   varying vec3 panel,eye;
   void main(){
    panel=position;
    eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 panel,eye;
   void main(){
    vec3 ray=normalize(panel-eye);
    ray.z=max(.001,-ray.z);
    vec3 wall=vec3(ray.x<0.?-6.:6.,ray.y<0.?0.:3.8,5.);
    vec3 dist=(wall-panel)/(ray+vec3(.000001));
    float t=min(dist.x,min(dist.y,dist.z));
    vec3 hit=panel+ray*t;
    vec3 col=vec3(.74,.776,.76);
    if(t==dist.y){
     if(ray.y<0.){
      col=vec3(.69,.55,.401);
      col*=.95+.05*fract(.68*hit.x+floor(hit.z*5.)*.37);
     }else{
      vec2 tile=abs(hit.xz-3.2*clamp(floor(hit.xz/3.2+.5),vec2(-1.),vec2(1.)));
      if(tile.x<.91 && tile.y<.17)col=vec3(1.);
     }
    }else{
     if(hit.y<.165)col=vec3(.31,.25,.22);
     if(t==dist.z && abs(hit.x)<1. && hit.y<2.45)col=vec3(.36,.48,.57);
     if(t==dist.x && hit.y<1.17 && hit.y>.78)col=vec3(.65,.54,.41);
    }
    float y=panel.y+.423*ray.y/ray.z;
    if(min(abs(y-.843),abs(y-1.093))<.028)col=vec3(.49,.28,.12);
    col=mix(col,vec3(.51,.68,.78),.25);
    col+=.046*smoothstep(.62,.69,fract(panel.x*.33-panel.y*.14));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 })
 const mesh=new T.Mesh(new T.PlaneGeometry(9.88,2.72).translate(0,1.657,-4.885),material)
 mesh.name='排练室 · 分片练功镜';mesh.userData.noWalk=true;scene.add(mesh)
}

function practice({box,trim,barrier,shadow,scene}){
 mirror(scene)
 box('#556776',0,1.65,-4.953,10.01,2.81,.097)
 for(let i=-3;i<=3;i++)trim('#b7c6c5',i*1.649,1.657,-4.864,.028,2.736,.029)
 for(const y of [.273,3.028])trim(steel,0,y,-4.857,10.07,.055,.092)
 const {rod,finish}=solids(scene,'排练室 · 双层把杆')
 const v=(x,y,z)=>new T.Vector3(x,y,z)
 for(const y of [.843,1.093]){
  rod(wood,v(-4.81,y,-4.462),v(4.81,y,-4.462),.027)
  for(const s of [-1,1])rod(wood,v(s*5.535,y,-3.14),v(s*5.535,y,3.14),.027)
 }
 barrier(0,.56,-4.469,9.65,1.12,.082)
 for(let i=-2;i<=2;i++){
  const x=i*2.293
  rod(steel,v(x,.018,-4.572),v(x,1.078,-4.572),.029)
  for(const y of [.843,1.093])rod(steel,v(x,y-.04,-4.572),v(x,y,-4.465),.016)
  trim(steel,x,.021,-4.572,.128,.042,.172)
 }
 shadow(0,-4.535,9.59,.161)
 for(const s of [-1,1]){
  barrier(s*5.54,.56,0,.079,1.12,6.31)
  for(const z of [-2.905,-.93,.93,2.905]){
   trim(steel,s*5.97,.909,z,.048,.471,.12)
   for(const y of [.843,1.093])rod(steel,v(s*5.966,y-.106,z),v(s*5.535,y-.027,z),.019)
  }
  // Small wall-mounted speaker with a woofer and a tweeter.
  const x=s*5.46
  trim(edge,x,2.51,-4.726,.553,.912,.435)
  for(const [y,r] of [[2.361,.201],[2.793,.088]]){
   rod(lacquer,v(x,y,-4.523),v(x,y,-4.48),r)
   rod('#475566',v(x,y,-4.488),v(x,y,-4.47),r*.74)
   rod(lacquer,v(x,y,-4.478),v(x,y,-4.461),r*.32)
  }
  for(let i=0;i<8;i++){
   trim(i%2?'#c6a47f':'#ddbc94',s*5.932,2.05,-3.556+i*1.002,.08,1.424,.964)
  }
  box('#a57751',s*3.81,.473,4.543,2.946,.944,.697)
  trim('#dbaf80',s*3.81,.961,4.543,2.96,.056,.718)
  for(let j=-2;j<=2;j++){
   const u=s*3.81+j*.58
   trim('#cd9c70',u,.494,4.187,.569,.854,.028)
   trim('#746050',u,.768,4.146,.128,.024,.064)
  }
  shadow(s*3.81,4.485,2.911,.737)
 }
 finish()
}

export function musicStudio(tools,rehearsal=false){
 const {lamp}=tools
 for(const x of [-3.2,0,3.2])for(const z of [-3.2,0,3.2])lamp(x,z,3.354,1.724)
 if(rehearsal)practice(tools)
 else{
  piano(tools)
  classroom(tools)
 }
 return {w:12,d:10,x:0,z:4.2,yaw:0,pitch:-6}
}
