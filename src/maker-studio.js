import * as T from 'three'

// Room-local metres. The centre aisle and the cross aisle just inside the
// door stay clear on both floors. The fittings are illustrative, not a survey.
const ink='#233847',aluminium='#acbec1',light='#d6e1df',teal='#258784',orange='#ee8137'
const oak='#c99760',pine='#e2bd87',umber='#906044',ivory='#fff9ed'
const swatches=['#eae4c8','#ecbe4b','#d56342','#9f444c','#495581','#4988a1','#498973','#705348']
const TAU=Math.PI*2
const xyz=(x,y,z)=>new T.Vector3(x,y,z)

// Reuse one mesh per primitive across all the stools, plaster solids, tools,
// reels and motors. The collision proxies are coarse and independent.
function details(scene){
 const parts=new Map(),up=xyz(0,1,0),transform=new T.Object3D()
 function part(kind,color,pos,scale,dir=up){
  transform.position.copy(pos)
  transform.scale.copy(scale)
  transform.quaternion.setFromUnitVectors(up,dir)
  transform.updateMatrix()
  if(!parts.has(kind))parts.set(kind,[])
  parts.get(kind).push([transform.matrix.clone(),color])
 }
 const orb=(color,x,y,z,w,h=w,d=w)=>part('ball',color,xyz(x,y,z),xyz(w,h,d))
 function rod(color,a,b,d,kind='round',width=d){
  const start=xyz(...a),end=xyz(...b),dir=end.clone().sub(start)
  part(kind,color,start.lerp(end,.5),xyz(d,dir.length(),width),dir.normalize())
 }
 const post=(color,x,y,z,d,h,kind)=>rod(color,[x,y-h/2,z],[x,y+h/2,z],d,kind)
 function bake(){
  const shapes={
   ball:()=>new T.SphereGeometry(.5,16,12),
   round:()=>new T.CylinderGeometry(.5,.5,1,16),
   cone:()=>new T.ConeGeometry(.5,1,24),
   bar:()=>new T.BoxGeometry()
  }
  const mat=new T.MeshLambertMaterial({emissive:0x232321})
  for(const [kind,items] of parts){
   const batch=new T.InstancedMesh(shapes[kind](),mat,items.length)
   items.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,new T.Color(c))})
   batch.userData.noWalk=true;scene.add(batch)
  }
 }
 return {orb,rod,post,bake}
}

function oval(c,x,y,r,h,fill){
 c.fillStyle=fill;c.beginPath();c.ellipse(x,y,r,h,0,0,TAU);c.fill()
}
function stroke(c,pts,color,width=2,fill){
 c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
 if(fill){c.fillStyle=fill;c.fill()}
 if(color){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
}
function label(c,x,y,text,size,color){
 c.fillStyle=color;c.font='bold '+size+'px Microsoft YaHei, sans-serif';c.fillText(text,x,y)
}
function study(c,k){
 // Three stages of the same still-life study, plus landscape colour studies.
 const variant=k%4,paper=['#fbf6e9','#ece4d2','#f7edd5','#eef0de'][variant]
 c.fillStyle=paper;c.fillRect(0,0,400,480)
 if(variant===3){
  const g=c.createLinearGradient(0,32,0,406)
  g.addColorStop(0,'#80aecd');g.addColorStop(.65,'#fce8b7');g.addColorStop(1,'#c5d5bf')
  c.fillStyle=g;c.fillRect(21,25,358,430)
  oval(c,k%3?260:120,134,41,41,'#f9db91')
  const colors=['#92afa9','#769c9e','#497e7b','#2e5957']
  for(let j=0;j<4;j++){
   const pts=[[21,455]]
   for(let i=0;i<=36;i++)pts.push([21+358*i/36,213+j*52+37*Math.sin(i*.26+k+j)+17*Math.cos(i*.34-j)+7*Math.sin(i*3.6)])
   stroke(c,[...pts,[379,455]],null,0,colors[j])
  }
  for(let i=0;i<8;i++){
   const x=47+40*i,y=256+65*Math.sin(i+k)
   stroke(c,[[x,430],[x,y]],'#284d49',5)
   for(let j=0;j<5;j++)stroke(c,[[x-12-j*3,y+53+j*16],[x,y+16*j],[x+12+3*j,y+53+j*16]],null,0,'#284d49')
  }
  return
 }
 if(variant===1){
  // Charcoal construction lines and parallel hatching on toned paper.
  const chalk='#5b564e'
  stroke(c,[[22,174],[381,174]],'#8a8072')
  stroke(c,[[63,152],[202,101],[338,142],[197,205],[63,152],[63,313],[197,382],[338,307],[338,142]],chalk,3,'#efeadb')
  stroke(c,[[197,205],[338,142],[338,307],[197,382],[197,205]],chalk,3,'#c1b49e')
  for(let i=0;i<26;i++){
   const x=i*5.13
   stroke(c,[[202+x,211-x*.45],[198+x,375-x*.54]],'#686051',1.7)
   stroke(c,[[65,159+5.72*i],[196,214+6.42*i]],'#a29b89',1.1)
  }
  return
 }
 const line=variant===0?'#676864':'#655941',d=14*Math.cos(k)
 stroke(c,[[18,249],[381,249]],'#948575',1.5)
 oval(c,217,373,158,20,'#80766133')
 const shade=c.createLinearGradient(0,0,225,0)
 shade.addColorStop(0,'#fff8e7');shade.addColorStop(.42,'#f3e8d0');shade.addColorStop(1,'#827b72')
 if(variant===2){
  c.fillStyle='#54929a';c.fillRect(21,48,358,199)
  c.fillStyle='#cd996a';c.fillRect(21,247,358,177)
  oval(c,204,363,142,22,'#62493e7f')
  oval(c,213,248,78,108,'#d4e0d4');oval(c,186,234,46,87,'#eef2d8')
  c.fillStyle='#d8e7d6';c.fillRect(176,120,75,79)
  oval(c,214,120,43,10,'#f0f5db');oval(c,214,119,36,7,'#829585')
  for(const [x,y,r,col] of [[112,321,45,'#d35b38'],[261,330,39,'#b04834'],[185,358,29,'#efb740']]){
   oval(c,x,y,r,r*.9,col);oval(c,x-r*.32,y-r*.45,8,6,'#ffce91')
   stroke(c,[[x,y-r*.72],[x+7,y-r*1.2]],'#49614c',5)
  }
 }else{
  stroke(c,[[72,309],[135,82+d],[219,308]],line,2,shade)
  oval(c,145,308,73,14,'#968975')
  stroke(c,[[163,226],[262,202],[349,233],[251,268],[163,226]],line,2,'#fffbee')
  stroke(c,[[163,226],[251,268],[252,386],[163,341],[163,226]],line,2,'#ded8c9')
  stroke(c,[[251,268],[349,233],[347,350],[252,386],[251,268]],line,2,'#8d8980')
  oval(c,132,326,68,68,shade)
  for(let i=0;i<17;i++)stroke(c,[[267+4.6*i,265-1.62*i],[252+4.6*i,377-1.62*i]],'#533e3537',1.8)
 }
}

// The front board shows the exercise being drawn on the easels.
function artBoard(t){
 const {surface,trim}=t
 trim('#827767',0,2.014,-4.87,4.96,1.62,.239)
 trim(pine,0,1.209,-4.728,4.99,.064,.174)
 surface(0,2.014,-4.744,4.842,1.505,0,c=>{
  c.fillStyle='#131519';c.fillRect(0,0,1280,400)
  label(c,62,86,'石膏几何体写生',48,'#fff6df')
  label(c,68,181,'构图     比例     虚实',30,'#e0e7d2')
  for(let i=0;i<6;i++){
   const v=216-i*29
   c.fillStyle='rgb('+v+','+v+','+v+')';c.fillRect(70+i*54,264,52,55)
  }
  const chalk='#eae8d4'
  stroke(c,[[473,170],[1245,170]],'#a0b2a4')
  stroke(c,[[500,141],[642,92],[755,128],[608,184],[500,141],[500,275],[608,327],[755,264],[755,128]],chalk,3)
  stroke(c,[[608,184],[608,327]],chalk,3)
  for(let i=0;i<20;i++)stroke(c,[[611+i*7,189-i*2.7],[608+i*7,319-i*3]],'#c1cdc1')
  stroke(c,[[763,301],[858,46],[952,301]],chalk,3)
  c.beginPath();c.ellipse(858,301,95,23,0,0,TAU);c.stroke()
  c.beginPath();c.arc(1063,219,112,0,TAU);c.stroke()
  for(let i=0;i<15;i++){
   const t=i*.096
   stroke(c,[[1063+108*Math.cos(t),219-64*Math.sin(t)],[1063+108*Math.cos(t),219+108*Math.sin(t)]],'#dedcca',2)
  }
 },0,1280,400)
 for(const [i,x] of [-4.053,4.053].entries()){
  trim(umber,x,2.054,-4.881,1.21,1.425,.212)
  surface(x,2.054,-4.771,1.14,1.352,0,c=>study(c,i+2+t.variant),0,400,480)
 }
}

function easel(t,x,z,k){
 const {trim,barrier,shadow,post,rod,orb,surface}=t
 const a=-.066*x,sa=Math.sin(a),ca=Math.cos(a)
 const pos=(u,h,v)=>[x+u*ca+v*sa,h,z-u*sa+v*ca]
 const slat=(tone,u,y,v,w,h,d)=>trim(tone,...pos(u,y,v),w,h,d,a)
 shadow(x,z,.81,.53,.22)
 barrier(x,.94,z,.845,1.88,.515)
 for(const s of [-1,1]){
  rod(oak,pos(.33*s,.024,.142),pos(.135*s,1.713,-.12),.056,'bar',.049)
  slat(umber,.33*s,.026,.142,.085,.052,.08)
 }
 rod(umber,pos(0,.027,-.37),pos(0,1.34,-.057),.073,'bar',.062)
 slat(pine,0,.473,.028,.6,.062,.042)
 slat(oak,0,1.39,-.071,.062,1.175,.057)
 slat(umber,0,1.221,.022,.761,.92,.053)
 slat(ivory,0,1.223,.058,.697,.858,.027)
 surface(...pos(0,1.223,.074),.667,.809,a,c=>study(c,k),0,400,480)
 slat(pine,0,.748,.066,.892,.064,.196)
 slat(oak,0,1.675,.026,.192,.062,.12)
 orb('#535557',...pos(0,1.679,.099),.037)
 slat(umber,0,.734,.167,.896,.048,.022)
 for(let j=0;j<3;j++)slat(swatches[(k+j)%8],.277-.1*j,.793,.109,.093,.025,.033)
 const [sx,,sz]=pos(0,0,.638)
 barrier(sx,.24,sz,.382,.48,.382)
 shadow(sx,sz,.402,.402,.2)
 post(umber,sx,.422,sz,.367,.058);post(pine,sx,.462,sz,.373,.057)
 for(const u of [-1,1])for(const v of [-1,1])
  rod(umber,[sx+u*.142,.024,sz+v*.142],[sx+u*.096,.417,sz+v*.096],.044,'bar')
}

function drawingRoom(t){
 const {box,trim,post,orb,rod,shadow,barrier,surface}=t
 artBoard(t)
 for(let row=0;row<3;row++)for(const [i,x] of [-3.748,-1.72,1.72,3.748].entries())
  easel(t,x,-1.476+1.696*row,(i*3+row+t.variant*3)%12)
 // Still-life plinth with a cloth, a faceted bust and plaster primitives.
 box('#e8dfce',0,.406,-3.721,3.52,.812,1.157)
 shadow(0,-3.721,3.51,1.16,.24)
 barrier(0,1.26,-3.711,3.15,.893,1.017)
 trim(['#3e7583','#726286','#557759','#a65941'][t.variant],0,.839,-3.72,3.65,.063,1.195)
 trim(['#416f81','#726286','#557759','#a65941'][t.variant],-.666,.558,-3.106,2.052,.617,.05)
 for(let i=0;i<13;i++)trim((i%2?['#3b6b7a','#625176','#456749','#964931']:['#56879a','#827296','#658769','#b66951'])[t.variant],-1.613+i*.16,.575,-3.079,.11,.598,.034)
 trim(ivory,-1.228,1.085,-3.629,.432,.432,.432,.318)
 post('#efece0',-.647,1.219,-3.975,.443,.704,'cone')
 orb('#fafaf3',-.703,1.065,-3.455,.39)
 post('#eeeae0',.048,.949,-3.776,.425,.161)
 orb('#ede9d9',.048,1.079,-3.776,.548,.206,.262)
 post('#e4decf',.048,1.204,-3.796,.136,.186)
 orb(ivory,.048,1.407,-3.806,.267,.357,.263)
 orb('#dedcd1',.048,1.513,-3.839,.293,.207,.283)
 trim('#e5e1d4',.048,1.383,-3.68,.043,.082,.051)
 for(const s of [-1,1]){
  orb('#dfdacf',.048+s*.131,1.389,-3.794,.04,.084,.06)
  trim('#c9c7bd',.048+s*.047,1.424,-3.682,.043,.018,.017)
 }
 orb('#cedfd3',.866,1.068,-3.889,.438,.449,.438)
 post('#bfd6cc',.866,1.323,-3.889,.179,.27)
 post('#dce7d8',.866,1.461,-3.889,.218,.052)
 for(const [i,x] of [.59,.878,1.161,1.379].entries()){
  const z=i%2?-3.446:-3.546
  orb(['#b63a2a','#d46834','#e7a331','#ad432f'][i],x,.981,z,.233,.221,.233)
  rod('#716141',[x,1.08,z],[x+.024,1.132,z],.013)
 }
 // Storage, brushes, palettes and the colour exercise on the side walls.
 for(const side of [-1,1]){
  const x=5.424*side
  box('#b7855d',x,.414,-.221,.693,.828,5.524)
  trim(pine,x,.846,-.221,.734,.075,5.573)
  shadow(x,-.221,.751,5.57,.2)
  for(let i=0;i<8;i++){
   const z=-2.611+i*.685
   trim('#e4c89b',x-.349*side,.447,z,.024,.709,.667)
   trim(umber,x-.385*side,.684,z,.043,.037,.224)
   if(i%2===0){
    post(swatches[(i+4+side)%8],x,1.002,z,.173,.243)
    for(let b=0;b<6;b++){
     const top=[x+.039*(b-2.6),1.325+.061*(b%3),z+.034*((b*3)%5-2)]
     rod(oak,[x+.017*(b-2.6),1.11,z],top,.013)
     orb(swatches[b],...top,.024,.068,.021)
    }
   }else{
    trim(ivory,x,.901,z,.407,.033,.534)
    for(let j=0;j<8;j++)post(swatches[j],x+.134*(j%2-.5),.927,z+Math.floor(j/2)*.105-.164,.078,.021)
   }
  }
  for(let i=0;i<3;i++){
   const z=-2.33+i*2.119
   trim(umber,5.899*side,2.053,z,.246,1.438,1.21)
   surface(5.77*side,2.053,z,1.14,1.356,-side*Math.PI/2,c=>study(c,i+(side>0?2:1)+t.variant),0,400,480)
  }
 }
}

// Exhibition plinths double as parts cabinets. The reader-facing side of
// every display is +Z, so each machine is identifiable from the corridor.
function plinth(t,x,z,title,index,w=2.68,d=1.364){
 const {box,trim,shadow,surface}=t,front=z+d/2
 box('#415865',x,.379,z,w,.725,d)
 shadow(x,z,w+.05,d+.05,.26)
 trim(ink,x,.066,z,w+.017,.081,d+.029)
 trim(aluminium,x,.761,z,w+.054,.083,d+.049)
 trim(t.accent,x,.697,front+.024,w+.024,.051,.053)
 for(const side of [-1,1]){
  trim('#57707a',x+side*w*.248,.39,front+.017,w*.483,.54,.038)
  trim('#8b9fa4',x+side*w*.421,.587,front+.048,.233,.034,.031)
 }
 const nameWidth=1.24
 trim(ink,x,.47,front+.059,nameWidth+.043,.302,.03)
 surface(x,.47,front+.076,nameWidth,.262,0,c=>{
  c.fillStyle='#ecf3f0';c.fillRect(0,0,768,164)
  c.fillStyle=t.accent;c.fillRect(0,0,141,164)
  label(c,28,113,'0'+index,69,'#fff')
  label(c,181,111,title,64,ink)
 },0,768,164)
}

// Two open-frame FDM machines. Separate linear guides, moving bed, a
// filament spool, feed path and stacked layers make the process legible.
function printers(t,x,z){
 const {barrier,trim,rod,orb}=t
 plinth(t,x,z,'3D 打印机',1)
 barrier(x,1.537,z,2.435,1.474,1.102)
 for(const side of [-1,1]){
  const a=x+side*.642,tint=side<0?t.accent:orange
  const filament=side<0?'#e89b3d':'#28b6bf'
  trim(ink,a,.901,z,.982,.198,.882)
  trim(tint,a,.943,z+.444,.969,.093,.02)
  trim('#182c36',a+.234,.906,z+.477,.341,.144,.057)
  trim('#6bcde2',a+.184,.906,z+.507,.195,.085,.011)
  orb('#dbe3df',a+.349,.908,z+.528,.055)
  for(const u of [-1,1]){
   for(const v of [-1,1]){
    const p=a+u*.452,b=z+v*.386
    trim(ink,p,1.409,b,.058,.852,.057)
    trim(aluminium,p-u*.041,1.409,b,.015,.829,.037)
    trim(tint,p,1.841,b,.089,.111,.086)
   }
   trim(ink,a,1.867,z+u*.387,.918,.051,.054)
   trim(ink,a+u*.451,1.867,z,.056,.051,.776)
   trim(aluminium,a+u*.26,1.026,z,.049,.05,.819)
   trim(aluminium,a+u*.408,1.597,z,.034,.033,.788)
  }
  trim('#839a9f',a,1.076,z,.711,.051,.641)
  trim(ink,a,1.11,z,.711,.017,.641)
  for(let j=0;j<=8;j++){
   trim('#698591',a+(j-4)*.077,1.121,z,.005,.003,.613)
   trim('#698591',a,1.121,z+(j-4)*.075,.633,.003,.005)
  }
  // One model is a twisted tower and the other a flared vase.
  for(let j=0;j<24;j++){
   const y=1.129+j*.012
   if(side<0)trim(filament,a,y,z,.245,.0119,.244,j*.053)
   else t.post(filament,a,y,z,.235+.086*Math.sin(j*.254),.0119)
  }
  trim(aluminium,a,1.588,z-.055,.873,.048,.085)
  trim(tint,a,1.551,z,.17,.176,.165)
  trim(ink,a,1.551,z+.089,.145,.145,.028)
  rod('#92a2a6',[a,1.551,z+.105],[a,1.551,z+.131],.084)
  trim('#e5b970',a,1.435,z,.051,.061,.053)
  const reel=a-side*.211
  trim(ink,reel,1.985,z-.272,.066,.277,.054)
  rod(filament,[reel,2.012,z-.226],[reel,2.012,z-.049],.296)
  for(const v of [-.237,-.033])rod(ink,[reel,2.012,z+v],[reel,2.012,z+v+.016],.337)
  rod(aluminium,[reel,2.012,z-.272],[reel,2.012,z+.003],.077)
  rod(filament,[reel+side*.143,2.024,z-.129],[a,1.782,z],.013)
  rod(filament,[a,1.782,z],[a,1.631,z],.013)
 }
}

function consolePanel(t,x,z,profile){
 const {trim,rod,surface}=t
 trim(ink,x,1.477,z,.543,.978,.274)
 trim('#d1ddda',x,1.477,z+.144,.494,.923,.04)
 trim('#233943',x,1.664,z+.173,.438,.431,.028)
 surface(x,1.664,z+.19,.396,.388,0,c=>{
  c.fillStyle='#152e3d';c.fillRect(0,0,256,256)
  for(let i=0;i<10;i++){
   c.fillStyle='#2e4c5a';c.fillRect(10+26*i,23,1,217);c.fillRect(9,23+24*i,235,1)
  }
  label(c,15,24,profile?'XY  ·  WIRE':'XYZ  ·  CNC',18,'#a5e9d8')
  stroke(c,[[22,143],[49,143],[49,89],[155,89],[180,111],[180,183],[151,210],[62,210],[49,186],[49,143]],'#6bebe5',4)
  c.strokeStyle='#f6be6e';c.beginPath();c.arc(116,149,31,0,TAU);c.stroke()
  c.fillStyle='#ef8651';c.fillRect(43,137,12,12)
 },0,256,256)
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)
  trim(i===3?'#397688':'#67747b',x-.149+.067*i,1.362-.067*j,z+.177,.049,.047,.021)
 for(const [i,tone] of ['#40ab73','#d4452f'].entries()){
  const y=1.333-i*.153
  rod('#e1b458',[x+.162,y,z+.164],[x+.162,y,z+.192],.112)
  rod(tone,[x+.162,y,z+.186],[x+.162,y,z+.236],.08)
 }
}

function wireMill(t,x,z){
 const {trim,barrier,rod,post}=t
 plinth(t,x,z,'电火花线切割机',2)
 barrier(x,1.43,z,2.482,1.292,1.155)
 const u=x-.297
 trim('#47616e',u,.872,z,1.723,.145,1.176)
 trim('#779094',u,.963,z,1.689,.059,1.147)
 for(const s of [-1,1]){
  trim(light,u+s*.819,1.024,z,.055,.183,1.141)
  trim(aluminium,u+s*.49,1.05,z+.129,.142,.121,.72)
  trim('#889b9d',u,1.029,z+s*.544,1.68,.133,.049)
 }
 trim('#3a5768',u,1.412,z-.463,.483,1.14,.258)
 trim(t.accent,u,1.957,z-.126,.385,.158,.886)
 trim(light,u,1.848,z+.189,.229,.167,.222)
 post(ink,u,1.701,z+.196,.121,.167)
 post('#cc9952',u,1.607,z+.196,.041,.049)
 // An actual gap in the workpiece surrounds the taut copper wire.
 for(const s of [-1,1]){
  trim('#b0c2c8',u+s*.221,1.157,z+.195,.409,.085,.367)
  trim(ink,u+s*.43,1.208,z+.17,.202,.064,.095)
  post(aluminium,u+s*.493,1.209,z+.17,.058,.149)
  trim('#657d8c',u+s*.504,1.1,z-.051,.177,.051,.151)
 }
 post('#e48a36',u,1.335,z+.196,.012,.533)
 rod(ink,[u-.718,1.493,z-.418],[u-.718,1.493,z+.066],.075)
 trim('#345063',u-.72,1.255,z-.209,.108,.455,.224)
 rod('#ac6938',[u-.718,1.493,z-.183],[u-.718,1.493,z+.076],.283)
 for(const a of [-.208,.096])rod(ink,[u-.718,1.493,z+a],[u-.718,1.493,z+a+.026],.323)
 trim('#597382',u-.398,1.895,z-.215,.886,.092,.137)
 trim('#5c717a',u-.718,1.614,z-.249,.089,.521,.099)
 for(const [a,b] of [[-.707,1.89],[-.312,1.891],[0,1.891]]){
  rod(aluminium,[u+a,b,z-.164],[u+a,b,z+.013],.105)
  rod('#bf7933',[u+a,b,z+.014],[u+a,b,z+.029],.061)
 }
 rod('#e9ad57',[u-.762,1.608,z-.061],[u-.762,1.916,z-.061],.009)
 rod('#e9ad57',[u-.762,1.916,z-.061],[u,1.916,z-.061],.009)
 trim(ink,x+.922,.929,z+.216,.208,.254,.212)
 consolePanel(t,x+.922,z+.216,true)
 post(ink,x+.923,2.026,z+.216,.036,.121)
 for(let i=0;i<3;i++)post(['#379568','#f6bb4f','#cc4433'][i],x+.923,2.106+i*.069,z+.216,.084,.065)
}

function robot(t,x,z){
 const {trim,rod,post,barrier}=t
 plinth(t,x,z,'工业机器人',3)
 barrier(x,1.53,z,2.01,1.47,.994)
 const base=x-.641,accent=t.variant%2?'#e9a431':orange
 post(ink,base,.864,z,.57,.124)
 post(accent,base,.969,z,.451,.114)
 post(ink,base,1.031,z,.444,.025)
 const nodes=[[base,1.211],[base+.38,2.056],[x+.632,1.741],[x+.687,1.407]]
 for(let k=0;k<nodes.length;k++){
  const [a,b]=nodes[k],r=k<2?.296:.187
  if(k){
   const [u,v]=nodes[k-1]
   rod(accent,[u,v,z],[a,b,z],k===1?.188:.133,'bar',k===1?.205:.151)
   rod(ink,[u,v,z-.112],[a,b,z-.117],.041)
  }
  rod(accent,[a,b,z-.162],[a,b,z+.142],r)
  rod(ink,[a,b,z+.144],[a,b,z+.166],r*.684)
  rod(aluminium,[a,b,z+.165],[a,b,z+.181],r*.456)
 }
 post(ink,x+.679,1.294,z,.138,.154)
 trim(aluminium,x+.68,1.194,z,.288,.049,.101)
 for(const s of [-1,1])trim(ink,x+.68+s*.113,1.13,z,.048,.118,.099)
 for(const [i,tone] of [teal,orange,'#d9af44'].entries())
  trim(tone,x+.682,.897,z+(i-1)*.261,.172,.186,.166)
 for(const s of [-1,1]){
  trim('#edb849',x,.807,z+s*.562,2.46,.009,.04)
  trim('#edb849',x+s*1.206,.807,z,.04,.009,1.124)
 }
}
function mill(t,x,z){
 const {trim,barrier,post}=t
 plinth(t,x,z,'数控铣床',4)
 barrier(x,1.433,z,2.463,1.268,1.13)
 trim(ink,x,.908,z,2.33,.211,1.146)
 trim('#6e8389',x,1.474,z-.5,2.317,1.036,.088)
 for(const s of [-1,1]){
  trim(light,x-.222+s*.909,1.521,z,.148,1.077,1.084)
  trim(aluminium,x-.227+s*.49,1.534,z-.385,.064,.914,.079)
  trim('#344652',x-.214+s*.252,1.043,z+.035,.059,.106,.899)
 }
 trim(t.accent,x-.22,2.037,z,1.963,.118,1.116)
 trim(aluminium,x-.205,1.123,z+.031,1.403,.101,.594)
 for(let i=0;i<4;i++)trim('#445c69',x-.206,1.177,z-.166+i*.129,1.348,.008,.023)
 trim('#e0a767',x-.252,1.237,z,.512,.115,.333)
 trim(light,x-.24,1.844,z-.055,.312,.28,.59)
 post('#4f636c',x-.239,1.626,z,.227,.217)
 post(aluminium,x-.239,1.491,z,.129,.1)
 post(ink,x-.239,1.377,z,.039,.154)
 trim(ink,x+.894,1.5,z-.096,.437,1.01,.878)
 consolePanel(t,x+.932,z+.382,false)
}

function exhibitWall(t){
 const {trim,surface,barrier,post}=t
 trim(ink,0,2.034,-4.886,6.279,1.92,.219)
 surface(0,2.034,-4.77,6.18,1.801,0,(c,w,h)=>{
  c.fillStyle='#174564';c.fillRect(0,0,w,h)
  for(let i=0;i<40;i++){
   c.fillStyle='#23516f';c.fillRect(i*40,0,1,h);c.fillRect(0,i*40,w,1)
  }
  label(c,81,166,'科技馆',103,'#fbfaf1')
  label(c,87,252,'设计    制造    实践',46,'#b5e3d9')
  c.fillStyle='#f6b249';c.fillRect(87,320,123,7)
  const mint='#c6f3df',gold='#f3c66c'
  for(let j=0;j<6;j++){
   const y=237-j*27
   stroke(c,[[645,y],[811,y+65],[975,y],[811,y-61],[645,y]],mint,3)
  }
  stroke(c,[[1152,371],[1152,307],[1245,113],[1422,173],[1404,268]],gold,18)
  for(const [a,b,r] of [[1152,307,32],[1245,113,36],[1422,173,28],[1404,268,21]]){
   oval(c,a,b,r,r,mint);oval(c,a,b,r-5,r-5,'#174564');oval(c,a,b,r*.34,r*.34,gold)
  }
  stroke(c,[[1361,328],[1361,290],[1446,290],[1446,328]],mint,9)
  stroke(c,[[1052,371],[1524,371]],mint,3)
 },0,1600,466)
 // A workbench with electronics and an oscilloscope; the opposite one
 // holds examples of printed and machined parts rather than more monitors.
 for(const s of [-1,1]){
  const x=4.13*s
  plinth(t,x,-4.036,s<0?'电子实验台':'模型与样件',s<0?5:6,2.832,1.203)
  barrier(x,1.191,-4.047,2.69,.78,.928)
  if(s<0){
   trim('#a7babe',x-.423,1.083,-4.12,1.137,.566,.384)
   trim(ink,x-.515,1.093,-3.924,.776,.502,.021)
   surface(x-.514,1.09,-3.909,.714,.451,0,c=>{
    c.fillStyle='#18323c';c.fillRect(0,0,384,240)
    for(let j=0;j<17;j++){c.fillStyle='#375159';c.fillRect(j*24,0,1,240);c.fillRect(0,j*24,384,1)}
    for(let j=0;j<2;j++)stroke(c,Array.from({length:180},(_,i)=>[12+2*i,79+81*j+38*Math.cos(.125*i+1.2*j)]),j?'#7ee7d7':'#f9d769',3)
   },0,384,240)
   for(let i=0;i<3;i++)t.rod(ink,[x-.012,1.257-i*.163,-3.95],[x-.012,1.257-i*.163,-3.878],.084)
   trim('#367964',x+.67,.83,-3.87,.587,.042,.44)
   for(let i=0;i<5;i++)for(let j=0;j<4;j++)trim((i+j)%4?ink:aluminium,x+.461+i*.11,.873,-3.989+j*.083,.073,.061,.042)
   for(let i=0;i<4;i++)t.rod(swatches[i+1],[x+.41,.851,-4.04+i*.097],[x+.66+i*.097,1.118,-4.207],.015)
   trim('#70868d',x+.811,1.005,-4.228,.645,.4,.216)
  }else{
   for(let i=0;i<4;i++)for(let j=0;j<25;j++){
    const r=.277+.086*Math.sin(i+j*(.22+i*.017)),tone=[orange,t.accent,'#678eae','#e1b75d'][i]
    const a=x-.936+i*.631,h=.814+j*(.017+.003*i)
    if(i%2)trim(tone,a,h,-4.077,r,.024,r,.09*j)
    else post(tone,a,h,-4.077,r,.023)
   }
  }
  // Tool pegboards with hanging spanners on the side walls.
  trim('#697b84',5.876*s,1.748,.25,.218,1.663,3.856)
  for(let j=0;j<9;j++){
   const u=j*.398-1.365,v=5.73*s
   t.rod(aluminium,[v-.082,2.113,u],[v+.082,2.113,u],.044)
   const tint=j%2?t.accent:orange
   if(j%3===0){
    trim(tint,v,1.973,u,.086,.36,.104)
    trim(light,v,1.551,u,.033,.501,.028)
    trim(aluminium,v,1.289,u,.027,.046,.055)
   }else if(j%3===1){
    trim(aluminium,v,1.791,u,.056,.66,.067)
    t.rod(aluminium,[v-.026,2.113,u],[v+.026,2.113,u],.147)
    t.rod(ink,[v-.036,2.113,u],[v+.036,2.113,u],.073)
    for(const sign of [-1,1])t.rod(aluminium,[v,1.485,u],[v,1.345,u+sign*.073],.063,'bar')
   }else{
    for(const sign of [-1,1]){
     t.rod(tint,[v,1.776,u],[v,1.298,u+sign*.107],.063)
     t.rod(light,[v,1.776,u],[v,2.109,u+sign*.041],.049,'bar')
    }
    t.rod(ink,[v-.047,1.776,u],[v+.047,1.776,u],.134)
   }
  }
 }
}

function exhibition(t){
 t.accent=['#147f80','#225e94','#8c4a39','#277256'][t.variant]
 const side=t.variant%2?-1:1
 const front=t.variant<2?[printers,wireMill]:[robot,mill]
 const rear=t.variant<2?[robot,mill]:[printers,wireMill]
 front[0](t,-side*2.527,1.546);front[1](t,side*2.527,1.546)
 rear[0](t,-side*2.527,-1.271);rear[1](t,side*2.527,-1.271)
 exhibitWall(t)
}


export function makerStudio({box,trim,surface,shadow,lamp,barrier,scene},kind,variant=0){
 const t={box,trim,surface,shadow,barrier,...details(scene),variant:variant%4}
 for(const z of [-3.09,0,3.09])for(const x of [-3.88,0,3.88])lamp(x,z,3.278,1.571)
 if(kind==='画室')drawingRoom(t)
 else if(kind==='科技馆')exhibition(t)
 t.bake()
 return {w:12,d:10,x:0,z:4.31,yaw:0,pitch:-7}
}
