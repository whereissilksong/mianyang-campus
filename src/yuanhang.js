// 720 云 · 绵阳中学校园实景 VR
// 正门航拍 CbhoF2wFugfSTL5i 看游泳馆一端，风华苑航拍 458XlZb9sP7QLwU3 看六艺苑一端。
// 篮球场上空俯看侧门、斜顶双筒、圆角平台及设备棚，看台处反看礼堂窗列及四角楼。
// 局部 +Z 朝向毓才路，-X 朝向校门。尺寸及入口标高为图像估计，单位米。
import * as T from 'three'
import {box,round,shape,anchor,onMap,sign,texture,plane,root} from './shapes.js'
import {rad,unit} from './places.js'
import {elevation} from './hill.js'
import {projectPaving,walkwayMaterial} from './paving.js'

const red='#b54b37',warm='#bc503e',white='#f8efdc',glass='#195369',steel='#59808a'
const silver='#dae2e5',ash='#a6acad',teal='#21697e',dark='#164556'
const entrance=1.19
const wingLevel=s=>entrance+s*1.26
const wingEnd=43.4,outerEnd=50.2,curveRadius=outerEnd-wingEnd
const tile='#e2e4dd',metal='#99a8ad'
const lip=22.06,landing=25.59

function curtain(g,x,y,z,w,h,n,m,tint=glass){
 box(g,tint,x,y,z,w,h,.18,0,'windows')
 for(let j=0;j<=m;j++)box(g,steel,x,y+h*(j/m-.5),z+.126,w+.05,.066,.092)
 for(let i=0;i<=n;i++)box(g,steel,x+w*(i/n-.5),y,z+.13,.074,h,.11)
}
function arch(g,half,depth,y,rise,steps,color){
 const profile=x=>y+rise*(1-(x/half)**2)
 for(let i=0;i<steps;i++){
   const left=half*(2*i/steps-1),right=left+2*half/steps
   const mid=(left+right)*.5,avg=(profile(left)+profile(right))*.5
   const tilt=Math.atan2(profile(right)-profile(left),right-left)/rad
   box(g,color,mid,avg,0,Math.hypot(right-left,profile(right)-profile(left))+.032,.24,depth,0,'body',tilt)
   box(g,'#acb9c4',left,profile(left)+.13,0,.044,.068,depth+.012)
   for(const s of [-1,1])box(g,red,mid,(avg+y-1.2)/2,s*(depth/2-.23),right-left+.01,avg-y+1.21,.36)
 }
}
function shaft(g,x,z){
 const frame=anchor(x,0,z,0,g),w=9.3,d=9.05
 box(frame,red,0,12.24,0,w,28.1,d)
 box(frame,warm,0,25.89,0,w+.3,.97,d+.31)
 box(frame,'#8c8173',0,26.4,0,w-.03,.13,d-.02)
 for(const s of [-1,1]){
  box(frame,white,0,26.45,(d/2+.052)*s,w+.39,.29,.28)
  box(frame,white,(w/2+.052)*s,26.45,0,.28,.29,d+.39)
 }
 for(const level of [6.9,13.31,18.56,24.98])box(frame,white,0,level,0,w+.18,.23,d+.19)
 for(const a of [z>0?0:180,x>0?-90:90]){
  const f=anchor(0,0,0,a,frame),l=(a%180===0?d:w)*.5
  for(const [y,h,wid] of [[4.6,4.2,3.24],[10.05,5.64,3.24],[15.94,3.68,3.67],[21.8,3.79,3.9]]){
    curtain(f,0,y,l+.12,wid,h,3,2,teal)
    box(f,dark,0,y+h*.5,l+.33,wid+.18,.19,.43)
    box(f,dark,0,y-h*.5,l+.33,wid+.18,.14,.42)
  }
  if(a%180!==0)for(let j=-1;j<=1;j++)box(f,white,0,13.24+j*.55,l+.39,4.83,.27,.27)
 }
}
// Sloping cap and gridded metal coping. The slope is oriented towards the outside
// of each pair of wings. Start each cylinder on the roof it actually intersects.
function drum(g,x,z,r,base,top){
 const f=anchor(x,base,z,0,g),h=top-base
 const angle=Math.sign(x)*22,slope=Math.tan(angle*rad)
 const height=h-r*Math.abs(slope)-.44
 round(f,glass,0,height/2,0,r*2,height,r*2,'windows')
 for(let i=1;i<=Math.ceil(height/.68);i++)
  round(f,'#9cb1b3',0,height*i/Math.ceil(height/.68),0,r*2+.12,.084)
 for(let i=0;i<24;i++)box(anchor(0,0,0,i*15,f),steel,0,height/2,r,.082,height,.11)
 for(let i=0;i<48;i++){
  const t=i*7.5,extra=h-height+r*Math.cos(t*rad)*slope
  box(anchor(0,0,0,t,f),silver,r,height+extra/2-.03,0,.19,extra+.064,2*Math.PI*r/48+.025)
 }
 const cap=anchor(0,h,0,0,f).multiply(new T.Matrix4().makeRotationZ(angle*rad))
 const rin=r+.14,rout=rin/Math.cos(angle*rad)
 round(cap,'#edf3f6',0,0,0,rout*2,.28,rin*2)
 for(let i=-2;i<=2;i++){
   const t=i/2.8,len=2*Math.sqrt(1-t*t)
   box(cap,'#a9b4be',rout*t,.143,0,.036,.027,rin*len)
   box(cap,'#a9b4be',0,.144,rin*t,rout*len,.025,.033)
 }
}
function plant(g,x,y,z,n,a=0){
 const f=anchor(x,y,z,a,g)
 box(f,'#728083',0,.14,0,n*1.65+.2,.28,1.24)
 for(let i=0;i<n;i++){
  const px=(i-(n-1)/2)*1.65
  box(f,'#d6ddde',px,.78,0,1.52,1.1,1.16)
  for(const s of [-1,1]){
   round(f,'#637582',px+s*.34,1.36,0,.62,.07)
   round(f,'#b1bdc3',px+s*.34,1.4,0,.19,.048)
   box(f,'#708288',px,.71,s*.582,1.31,.55,.038)
  }
 }
}

// One apron follows the rising road rather than flat pads at each door. The
// shared world UVs continue the courses of the paving on 毓才路 at the joints.
function forecourt(g){
 const cols=100,rows=10
 const geo=new T.PlaneGeometry(1,1,cols,rows),p=geo.attributes.position
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const x=-94+145*i/cols,z=17+16.35*j/rows
  const pt=new T.Vector3(x,0,z).applyMatrix4(g)
  p.setXYZ(i+j*(cols+1),pt.x,elevation(pt.x/unit+432,pt.z/unit+1025)+.062,pt.z)
 }
 geo.computeVertexNormals();projectPaving(geo)
 const mesh=new T.Mesh(geo,walkwayMaterial())
 mesh.name='远航楼 · 毓才路沿街铺地'
 mesh.receiveShadow=true;root.add(mesh)
 // Extend the tiled footway around the corner up to the lane by 六艺苑.
 const edge=[[53,-19],[56,-8],[58,2],[57,12],[55,18],[52,23],[50,27]]
 const join=new T.PlaneGeometry(1,1,3,edge.length-1),vertices=join.attributes.position
 for(let j=0;j<edge.length;j++)for(let i=0;i<4;i++){
  const [limit,z]=edge[j],x=48+(limit-48)*i/3
  const pt=new T.Vector3(x,grade(g,x,z)+.036,z).applyMatrix4(g)
  vertices.setXYZ(j*4+i,pt.x,pt.y,pt.z)
 }
 join.computeVertexNormals();projectPaving(join)
 const walk=new T.Mesh(join,walkwayMaterial())
 walk.name='远航楼 · 六艺苑侧道';walk.receiveShadow=true;root.add(walk)
}
function stone(g,x,z,w,d,top,c='#ae7661'){
 const bottom=-3.62
 box(g,c,x,(top+bottom)/2,z,w,top-bottom,d)
}
function grade(g,x,z){
 const pt=new T.Vector3(x,0,z).applyMatrix4(g)
 return elevation(pt.x/unit+432,pt.z/unit+1025)-pt.y
}
// Interpolate between a level landing and the two different sill heights
// at the road. The lower treads have the same crossfall as the plaza.
// Each sheared riser sits on a buried, vertical-sided foundation.
function streetSteps(g,x,z,w,level,n,depth,divider=0){
 const toe=z+(n+1)*depth
 const low=grade(g,x-w/2,toe)+.143,high=grade(g,x+w/2,toe)+.143
 for(let i=0;i<=n;i++){
  const t=i/n,y=level*(1-t)+(low+high)*.5*t,mid=z+(i+.5)*depth
  const frame=anchor(x,y,mid,0,g)
  frame.elements[1]=(high-low)*t/w
  stone(g,x,mid,w,depth+.005,level*(1-t)+Math.min(low,high)*t-.01,'#996453')
  box(frame,'#a26a5e',0,-.47,0,w,.94,depth+.002)
  box(frame,'#cfad99',0,-.018,depth*.5-.023,w,.041,.058)
  box(frame,'#714539',0,.002,depth*.5-.094,w,.007,.032)
  if(divider)for(const d of [-divider,divider])
   box(frame,'#495562',d,-.09,0,.17,.19,depth+.004)
 }
}
// These steps run the full distance between the two tower cores. There
// are no enclosing stairwell walls between the three dining areas.
function innerFlight(g,s){
 const depth=.32,run=[depth,depth,depth,landing-lip-7*depth,depth,depth,depth,depth]
 let x=lip
 for(let i=0;i<run.length;i++){
  const d=run[i],t=s>0?i+1:i,h=entrance+s*1.26*t/run.length
  stone(g,(x+d/2)*s,0,d+.002,25.98,h,'#aca39b')
  for(const [edge,w,c] of [[.03,.057,'#e0dbca'],[.094,.023,'#615d57']])
   box(g,c,s>0?x+edge:-x-d+edge,h+.002,0,w,.006,25.93)
  x+=d
 }
}
function shrub(g,x,y,z){
 round(g,'#884330',x,y+.31,z,.95,.62)
 round(g,'#ab5d40',x,y+.59,z,1.13,.13)
 round(g,'#543927',x,y+.66,z,.94,.045)
 shape(g,'shrub','#508447',x,y+1.15,z,1.48,1.32,1.48,0,'leaves')
}
// Hinged glazing either side of an open passage. The central bay is not
// covered by an invisible pane, allowing entry without a collision override.
function doors(g,x,z,floor,w,h){
 const open=w*.45,panel=(w-open)/2
 for(const s of [-1,1]){
  const mid=x+s*(w-panel)/2
  curtain(g,mid,floor+1.55,z,panel,3.1,2,1,teal)
  for(const j of [-1,1])box(g,silver,mid+.11*j,floor+1.15,z+.22,.033,.67,.065)
  box(g,'#af4035',mid,floor+1.37,z+.188,panel,.1,.028)
  box(g,'#aab2b3',mid,floor+.12,z+.186,panel,.22,.034)
  box(g,'#e6e4de',x+s*open/2,floor+1.55,z,.103,3.1,.24)
 }
 curtain(g,x,floor+(h+3.1)/2,z,w,h-3.1,6,1,dark)
 box(g,'#a4b5b8',x,floor+3.1,z,w,.123,.37)
}
function entranceHall(g){
 // The upper assembly hall rests on the two dining levels and the portico.
 // Ground floor shell, with both side routes left open behind the towers.
 box(g,red,0,14,0,51.5,14.36,40.7)
 box(g,red,0,20.35,0,36.5,4.84,40.92)
 arch(g,18.2,40.78,22.61,2.76,44,'#e0e9f0')
 box(g,red,0,2.23,-19.16,51.5,9.25,2.38)
 for(const s of [-1,1]){
  box(g,red,s*21.4,2.25,-16.71,8.78,9.31,7.54)
  box(g,red,s*21.39,2.24,16.67,8.79,9.32,7.46)
  for(const j of [-1,1])shaft(g,21.66*s,17.44*j)
  const end=anchor(0,0,0,90*s,g)
  // Top of the stairwell core and eight narrow end windows visible from
  // the gate. The service platforms at the ends sit clear of the side doors.
  curtain(end,0,13.21,25.91,24,3.62,16,3)
  for(let i=0;i<8;i++){
    const x=(i-3.5)*2.67
    box(end,'#c7c6ac',x,16.83,25.82,1.49,2.57,.21)
    curtain(end,x,16.83,26,1.25,2.29,1,2)
    box(end,white,x,19.58,25.96,1.3,1.18,.4)
  }
  box(end,white,0,18.55,25.96,26,.23,.24)
  box(end,'#89959c',0,21.53,23.48,24,1.29,4.12)
  box(end,'#bbd7e1',0,22.23,23.48,24.35,.19,4.33)
  for(let i=-7;i<=7;i++)box(end,'#96b4c2',1.48*i,22.33,23.48,.047,.035,4.34)
  const f=anchor(0,0,0,s===1?0:180,g)
  if(s<0)curtain(f,0,4.25,20.53,33,4.6,20,3)
  curtain(f,0,10.01,20.52,33.62,5.93,20,7,'#1b5e78')
  for(let i=-4;i<=4;i++)round(f,red,3.39*i,10.15,20.93,.54,6.18)
  for(const y of [13.31,18.56])box(f,white,0,y,20.89,34.16,.23,.52)
  // The clerestory and 23 projecting square blocks make up two separate rows.
  for(let i=-11;i<=11;i++){
    const x=i*1.44
    box(f,white,x,19.6,20.61,.89,.96,.36)
    box(f,'#d9ccbd',x,19.6,20.81,.64,.69,.091)
    box(f,'#d9cabc',x,16.66,20.52,.96,2.48,.23)
    curtain(f,x,16.66,20.68,.74,2.24,1,3,'#267395')
    if(s>0&&Math.abs(i)%3===1)box(f,teal,x,16.59,20.96,.76,.74,.093,0,'body',0,-29)
  }

 }
 // Recessed entrance depth and a pair of splayed glazed returns. Red piers
 // beside the recess carry the gently curved projection of the terrace.
 stone(g,0,22.97,23.6,9.66,entrance)
 streetSteps(g,0,27.79,23.6,entrance,11,.392,3.73)
 doors(g,0,18.14,entrance,7.53,5.62)
 for(const s of [-1,1]){
  doors(g,s*6.54,18.14,entrance,5.57,5.62)
  // Reflective granite facing, inward-angled glazing and round metal piers.
  box(g,red,s*21.05,1.88,22.65,10.61,8.56,5.12)
  const straight=anchor(s*21.05,0,25.23,0,g)
  const chamfer=anchor(s*12.57,0,21.69,s*47.8,g)
  box(chamfer,red,0,1.84,-2.15,9.58,8.63,4.3)
  for(const [frame,w] of [[straight,10.58],[chamfer,9.57]]){
   curtain(frame,0,3.25,.13,w,3.63,6,2)
   box(frame,'#83594f',0,.18,.12,w,2.56,.26)
   box(frame,white,0,5.62,.08,w,.14,.27)
   for(const y of [6.39,6.61,6.82])box(frame,silver,0,y,.074,w,.057,.07)
   for(let j=-2;j<=2;j++)box(frame,steel,w*j/5,6.48,.07,.053,.74,.052)
   round(frame,'#97a7ad',s*w*.48,2.69,.23,.51,8.16)
  }
  round(g,'#929ca7',s*9.44,4.02,18.47,.79,5.83)
  box(g,'#815952',s*4.68,5.91,18.32,9.37,1.35,.15)
  box(g,'#aa9d93',s*4.68,5.22,18.45,9.37,.063,.23)
  round(g,red,s*3.73,4.02,24.24,.75,5.82)
  for(const [y,h,w] of [[1.45,.51,.93],[1.75,.09,.99],[6.37,.14,.97],[6.64,.33,.93]])
   round(g,silver,s*3.73,y,24.24,w,h)
  couplet(g,s)
  shrub(g,s*3.73,entrance,26.72)
  shrub(g,s*10.5,entrance,26.55)
 }
 for(let i=-24;i<=24;i++){
  const p=i*1.074,depth=5.36+1.31*Math.cos(Math.min(1,Math.abs(p)/11.81)*Math.PI*.5)**2
  const yaw=Math.abs(p)>11.81?0:-9.9*Math.sin(p*Math.PI/11.81)
  const z=20.24+depth
  box(g,'#d9d7ca',p,7,18+(z-18)/2,1.075,.43,z-18)
  box(g,red,p,7.07,z,1.117,.59,.23,yaw)
  box(g,white,p,7.59,z+.01,1.111,.47,.22,yaw)
  box(g,silver,p,6.8,z+.018,1.111,.095,.25,yaw)
 }
 for(let i=-8;i<=8;i++)box(g,'#adaca9',i*1.17,6.77,22.01,.022,.036,7.54)
 for(let i=0;i<=6;i++)box(g,'#adaca9',0,6.77,18.44+i*1.16,18.86,.036,.023)
 for(const x of [-7.2,-3.6,0,3.6,7.2])round(g,'#fff6de',x,6.769,22.56,.4,.047,.4,'light')
 sign(g,'远　航　楼',0,14.43,20.77,10.73,1.55,'#ffd679','transparent','KaiTi, STKaiti, serif')
}

// 远航楼门前地景 kdXmr4gHu8HD7elk，2017 年对联保留全景拍摄时的样式。
function couplet(g,s){
 const text=s<0?'金鸡报晓百强绵中开新风':'神猴辞岁精品教育铸宏业'
 const map=texture(192,1536,(c,w,h)=>{
  c.fillStyle='#b31f30';c.fillRect(0,0,w,h)
  c.strokeStyle='#f4b643';c.lineWidth=6;c.strokeRect(8,10,w-16,h-20)
  c.textAlign='center';c.textBaseline='middle';c.font='bold 126px KaiTi, serif'
  c.fillStyle='#ffde68'
  Array.from(text).forEach((v,j)=>c.fillText(v,w/2,105+j*132))
 })
 const mesh=new T.Mesh(new T.CylinderGeometry(.385,.385,4.42,12,1,true,-.82,1.64),
  new T.MeshLambertMaterial({map}))
 mesh.position.set(s*3.73,4.06,24.24);mesh.applyMatrix4(g)
 mesh.userData.noWalk=true;root.add(mesh)
}

// The two beds flank the public entrance. Keep the entire interval between
// them open for the stairs and avoid tree trunks on the pedestrian axis.
function flowerbeds(g){
 for(const s of [-1,1]){
  for(const [cx,z,n] of [[19.3,27.06,13],[43.57,23.83,9]]){
   const x=s*cx,t=anchor(x,grade(g,x,z),z,0,g)
   t.elements[1]=.03262
   box(t,'#beaa96',0,.19,0,n+.11,.52,2.07)
   box(t,'#eee2cc',0,.46,0,n+.15,.12,2.11)
   box(t,'#5e9043',0,.52,0,n-.21,.09,1.86)
   for(let i=0;i<n;i++)shape(t,'shrub',i%3?'#527f3b':'#648d3c',i-(n-1)/2,.87,0,1.55,.96,1.84,0,'leaves')
   for(const offset of [-2.83,2.83]){
    const f=anchor(x+offset,grade(g,x+offset,z),z,0,g)
    round(f,'#705541',0,2.82,0,.35,4.87,.35,'leaves')
    round(f,'#e5e0ce',0,1.07,0,.37,1.3,.37,'leaves')
    shape(f,'crown','#467744',0,5.61,0,5.79,5.77,5.49,12,'leaves')
    shape(f,'shrub','#578e50',-1.9,5.56,.8,4.19,4.35,4.15,52,'leaves')
    shape(f,'shrub','#638b47',1.41,6.29,-.35,4.41,4.67,4.21,28,'leaves')
   }
  }
 }
}
// Two secondary entrances. The grade differs by about two and a half metres between
// these doors. Short internal flights return both to the same dining floor.
function diningWing(g,s){
 const level=wingLevel(s),end=wingEnd,w=end-25.7,x=s*(end+25.7)/2
 const roof=11.65
 const q=anchor(32*s,0,0,0,g)
 // Thin walls and a supported roof leave the whole first floor open.
 box(g,red,x,2.4,-16.85,w+.04,9.65,8.4)
 box(g,red,s*(end+36.8)/2,2.17,20.12,end-36.8,10.56,.29)
 box(g,red,s*26.68,2.07,16.68,1.06,10.36,7.58)
 box(g,red,s*36.92,2.07,19.26,.25,10.36,1.83)
 box(g,'#dfded7',x,6.69,-.28,w+.3,.28,40.97)
 box(g,red,x,(roof+6.81)/2,-1.44,w,roof-6.81,39.22)
 box(g,ash,x,roof+.09,-1.44,w+.12,.22,39.34)
 for(const side of [-1,1]){
  const face=anchor(x,0,side===1?18.16:-21.05,side===1?0:180,g)
  curtain(face,0,(roof+6.63)*.5,.12,w-1.01,roof-8,Math.floor(w/1.44),3)
  if(side===-1)curtain(face,0,4.4,.1,w-1.2,3.45,Math.floor(w/1.44),3)
  for(let i=-1;i<=1;i++)box(face,red,i*w*.31,(roof+6.83)*.5,.31,.42,roof-6.79,.54)
  box(face,white,0,roof-.59,.12,w,.15,.3)
  box(face,red,0,roof+.38,0,w+.15,.78,.38)
 }
 const outer=anchor(s*end,0,-1.4,-s*90,g)
 box(outer,red,0,roof+.38,0,39.5,.78,.38)
 for(const z of [-13,13])curtain(outer,z,9.48,.134,10,2.45,6,2)
 plant(g,s*27.7,roof+.2,-6.54,5,90)
 plant(g,s*29.59,roof+.2,-8.23,3,90)
 plant(g,s*29.49,roof+.2,4.4,4,90)
 // Freestanding upper slab on grey piers, with tubular balustrade.
 const terrace=anchor(x,0,0,0,g)
 box(terrace,red,0,6.46,19.9,w+.08,.95,4.01)
 box(terrace,white,0,6.46,21.94,w+.12,.15,.11)
 for(const y of [7.21,7.49,7.76])box(terrace,silver,0,y,21.82,w,.062,.075)
 for(let j=0;j<=Math.round(w/1.75);j++)
  box(terrace,steel,w*(j/Math.round(w/1.75)-.5),7.35,21.82,.067,.9,.068)
 for(const axis of [26.71,37.02,42.9])
  round(g,'#a3aeb1',s*axis,2.53,21.97,.5,8.66)
 curtain(g,s*(end+36.98)/2,level+1.78,20.39,end-37.2,3.21,Math.max(3,Math.round((end-37)/1.6)),2,teal)
 // A single recessed opening gives access behind each side tower.
 doors(q,0,18.48,level,9.67,6.79-level)
 stone(q,0,21.7,9.67,6.47,level)
 streetSteps(g,s*32,24.93,9.67,level,10,.377)
 innerFlight(g,s)
 for(const side of [-1,1]){
  const f=q
  box(f,'#b2a18b',side*4.92,level-1,23.02,.2,2.38,4.17)
  for(let i=0;i<9;i++){
   const h=level-.15*i
   box(f,'#a5877c',side*4.92,h-1,25.17+i*.377,.2,2.34,.382)
  }
 }
}
// The two low terraces use exactly the same outline and mirror pair of
// slanted glazed drums. The pool has its own adjacent roof at the gate end.
function curvedEnd(g,s){
 const roof=6.94,r=curveRadius,z=20.28-r,level=wingLevel(s)
 const f=anchor(wingEnd*s,0,z,0,g).scale(new T.Vector3(s,1,1))
 const mid=(z-21.01)/2-z
 box(f,red,r/2,2.34,-16.85-z,r+.02,9.18,8.4)
 box(f,red,r-.12,2.3,mid,.24,9.18,z+21.01)
 box(f,ash,r/2,roof-.17,mid,r,.34,z+21.01)
 // Open arc at eye level. Keep the two quadrant slabs separate so the
 // corner is usable on foot, including the curved window seating.
 for(const [color,bottom,top] of [[tile,-3.62,level],[ash,6.6,roof]]){
  const corner=new T.Mesh(new T.CylinderGeometry(r,r,top-bottom,18,1,false,0,Math.PI/2),
   new T.MeshLambertMaterial({color}))
  corner.position.set(0,(bottom+top)/2,0);corner.applyMatrix4(f)
  corner.castShadow=corner.receiveShadow=true;root.add(corner)
 }
 box(f,red,0,6.46,r+.87,.17,.95,1.59)
 box(f,white,.09,6.46,r+.87,.047,.15,1.59)
 for(const y of [7.21,7.49,7.76])box(f,silver,0,y,r+.77,.074,.062,1.56)
 const n=9,length=2*r*Math.tan(Math.PI/(4*n))
 for(let i=0;i<n;i++){
  const a=anchor(0,0,0,-(i+.5)*90/n,f)
  const sill=level+.61
  box(a,red,0,(sill-3.62)/2,r,length+.07,sill+3.62,.23)
  box(a,teal,0,(6+sill)/2,r,length+.03,6.01-sill,.16,0,'windows')
  for(const side of [-1,1])box(a,steel,side*length*.5,(6+sill)/2,r,.075,6.01-sill,.16)
  box(a,steel,0,(6+sill)/2,r+.103,.078,6.01-sill,.09)
  box(a,silver,0,sill,r-.05,length+.051,.096,.31)
  box(a,silver,0,4.8,r+.103,length+.03,.069,.07)
  box(a,red,0,6.46,r,length+.07,.95,.29)
  box(a,white,0,6.46,r+.146,length+.036,.15,.04)
  for(const h of [7.21,7.49,7.76])box(a,silver,0,h,r,length+.019,.063,.077)
  box(a,steel,0,7.35,r,.066,.92,.068)
  if(i%3===0)round(a,'#9eadb2',0,4.8,r+.21,.38,6.53)
 }
 const end=anchor(r,0,mid,-90,f)
 box(end,red,0,6.46,0,z+21.01,.95,.28)
 box(end,white,0,6.46,.15,z+21.01,.15,.043)
 curtain(end,8.3,4.48,.12,15.7,2.62,10,2)
 box(end,'#e2d7ba',-5.71,3.61,.22,2.42,3.45,.24)
 curtain(end,-5.71,3.61,.4,2.17,3.29,2,1,teal)
 for(const offset of [-.1,.1])box(end,silver,-5.71+offset,3.07,.64,.036,.58,.076)
 for(const y of [7.21,7.49,7.76])box(end,silver,0,y,0,z+21.01,.062,.075)
 for(let j=-9;j<=9;j++)box(end,steel,1.81*j,7.35,0,.078,.94,.075)
 // The second, shorter drum projects from the terrace just beyond the first.
 drum(g,41.86*s,.72,5.32,6.93,17.83)
 drum(g,50.26*s,.72,2.91,6.93,12.54)
 plant(g,45.11*s,roof,12.73,3,90)
 plant(g,47.74*s,roof,7.66,2,90)
 plant(g,46.76*s,roof,-6.67,3)
 box(g,'#d0d6d6',46.76*s,8.11,-15.22,6.2,2.38,10.68)
 box(g,'#72abcd',46.76*s,9.43,-15.22,6.43,.29,10.97)
 for(let i=-7;i<=7;i++)box(g,'#5594bd',46.76*s+i*.42,9.58,-15.22,.035,.053,10.98)
}
function poolWing(g){
 const p=anchor(-69.43,-2,0,0,g)
 box(p,red,0,3.05,0,38.46,12.12,41)
 box(p,ash,0,9.08,0,38.64,.31,41.25)
 for(const s of [-1,1]){
  const f=anchor(0,0,20.53*s,s>0?0:180,p)
  curtain(f,0,2.04,.086,37.4,3.31,23,3)
  curtain(f,0,6.81,.086,37.4,2.61,23,3)
  for(let i=-3;i<=3;i++)box(f,red,5.47*i,4.45,.29,.46,9.02,.52)
  for(const h of [4.52,8.7])box(f,white,0,h,.17,38.46,.17,.53)
  box(f,red,0,9.26,0,38.59,.79,.42)
 }
 arch(p,12.41,28.7,9.56,1.17,24,'#c2cccd')
 for(const s of [-1,1]){
  plant(p,0,9.23,17.27*s,11)
  plant(p,-15.43,9.23,11.71*s,4,90)
  box(p,'#c9c8c1',-15.35,10.46,s*8.11,4.63,2.48,4.66)
  box(p,'#e6e5df',-15.35,11.77,s*8.11,4.96,.17,4.91)
  plant(p,-15.35,11.86,s*8.11,2,90)
 }
 drum(g,-87.1,0,5.26,-2.96,13.22)
 const lobby=anchor(-92.17,0,0,90,g)
 box(lobby,'#316574',0,.49,0,37,8.34,8.1,0,'windows')
 box(lobby,'#536875',0,5.1,0,37.75,.97,8.62)
 for(let i=-9;i<=9;i++)box(lobby,silver,i*1.96,.59,4.1,.14,8.19,.23)
 for(const y of [-.19,2.16])box(lobby,steel,0,y,4.19,36.94,.096,.071)
 sign(lobby,'恒温游泳馆',0,5.23,4.37,12.3,1.05)
}

// The exposed columns and rows follow the dining room visible in the Vlog.
// Bay pitch, column count and serving windows are estimated, not a survey.
function diningRoom(g){
 const zRound=20.28-curveRadius
 stone(g,0,0,2*lip,25.98,entrance,tile)
 stone(g,0,-15.55,34.15,5.124,entrance,tile)
 stone(g,0,15.565,34.16,5.153,entrance,tile)
 const center=anchor(0,entrance,0,0,g)
 for(const s of [-1,1]){
  const level=wingLevel(s)
  stone(g,s*(landing+wingEnd)/2,2.66,wingEnd-landing,31.7,level,tile)
  stone(g,s*(wingEnd+36.85)/2,19.33,wingEnd-36.85,1.72,level,tile)
  stone(g,s*(wingEnd+curveRadius/2),(zRound-13.2)/2,curveRadius,zRound+13.2,level,tile)
  // Pale tiled reveals and kick strips wrap around each tower core.
  for(const j of [-1,1]){
   const side=anchor(21.66*s,0,12.91*j,j>0?180:0,g)
   box(side,'#eeeae0',0,3.35,0,9.32,6.59,.13)
   const back=anchor(16.94*s,entrance,15.49*j,90*s,g)
   box(back,'#ede9da',0,2.77,0,5.38,5.6,.17)
   box(back,'#8a9495',0,.19,.105,5.32,.35,.085)
   box(back,'#bd5943',0,1.18,.103,5.32,.084,.048)
   box(g,'#f0ecd9',26.31*s,(level+6.67)/2,15.48*j,.13,6.67-level,5.33)
  }
  // A glazed return inside each wing, backed by the outer brick spandrel.
  const wing=anchor(0,level,0,0,g)
  const side=anchor(49.89*s,0,4.13,s*90,wing)
  box(side,'#d4d4ca',0,(6.61-level)/2,0,18.72,6.61-level,.18)
  curtain(side,0,2.08,.13,17.89,2.79,14,2,'#56879b')
  curtain(anchor(40.1*s,0,19.88,180,wing),0,2.08,0,6.18,2.79,5,2,'#56879b')
  box(wing,'#d0d1ca',40.1*s,.38,19.85,6.49,.75,.35)
  // The three banks of serving windows leave an open queuing lane in front.
  servingLine(g,38.04*s,-7.39,level,6,s<0?1:16)
  for(const [x,w] of [[26.72,.44],[49.57,.76]])box(g,'#edeae2',s*x,(6.57+level)/2,-9.96,w,6.57-level,5.44)
  for(const x of [3.96,11.88,19.8,28.91,37.73,45.65]){
   const floor=x<lip?entrance:level
   for(const z of x>lip?[-5.14,2.48,10.1]:[-9.6,-1.25,7.1])
    pillar(g,s*x,z,floor)
  }
  ceiling(g,s*37.89,4.14,23.66,28.61)
  ceiling(g,s*21.52,0,9.14,25.89)
 }
 servingLine(g,0,-14.2,entrance,9,7)
 ceiling(g,0,1.62,33.91,32.98)
 flooring(center,0,2.8,33.66,30.4)
 for(const s of [-1,1]){
  flooring(center,s*19.46,.2,4.85,25.01)
  flooring(anchor(0,wingLevel(s),0,0,g),s*37.5,5.18,22.83,23.96)
 }
 tables(g)
}
function flooring(f,x,z,w,d){
 for(let i=-Math.floor(w/3);i<=Math.floor(w/3);i++)
  box(f,'#c4c5be',x+i*1.5,.001,z,.016,.005,d)
 for(let i=-Math.floor(d/3);i<=Math.floor(d/3);i++)
  box(f,'#c4c5be',x,.001,z+i*1.5,w,.005,.016)
}
function fixture(g,x,z){
 box(g,'#abbaba',x,6.34,z,2.5,.095,.69)
 box(g,'#fffef2',x,6.284,z,2.41,.064,.59,0,'light')
}
function ceiling(g,x,z,w,d){
 box(g,'#f1efe5',x,6.538,z,w,.15,d)
 for(let i=-Math.floor(w/3.6);i<=Math.floor(w/3.6);i++)box(g,'#c0c5c6',x+i*1.8,6.452,z,.035,.034,d)
 for(let j=-Math.floor(d/3.6);j<=Math.floor(d/3.6);j++)box(g,'#c0c5c6',x,6.452,z+j*1.8,w,.034,.035)
 const cols=w<10?2:x?4:5
 for(let i=0;i<cols;i++)for(let j=-2;j<=2;j++)fixture(g,x+(i-(cols-1)*.5)*w/cols,z+j*5.4)
}
function pillar(g,x,z,floor){
 const p=anchor(x,floor,z,0,g),h=6.62-floor
 box(p,'#edece4',0,h/2,0,.846,h,.846)
 box(p,'#bbcac7',0,.71,0,.89,1.42,.89)
 box(p,'#83989d',0,.107,0,.93,.21,.93)
 for(const y of [.45,.83,1.21])box(p,'#a8b8b3',0,y,0,.899,.028,.899)
 box(p,'#a8382a',0,1.39,0,.912,.078,.912)
 box(p,'#e2e0d7',0,h-.31,0,1.17,.37,1.17)
 box(p,'#e5e4db',0,h-.19,0,1.51,.29,1.51)
}
function servingLine(g,cx,z,floor,count,first){
 const f=anchor(cx,floor,z,0,g),h=6.6-floor,w=count*3.74
 box(f,tile,0,h/2,-3.48,w+.25,h,.36)
 box(f,metal,0,.46,-.73,w,.95,1.48)
 box(f,'#d2d8da',0,.96,-.68,w+.14,.093,1.67)
 box(f,'#a72f28',0,.78,.045,w,.198,.076)
 box(f,'#e7e5dc',0,3.15+(h-3.15)/2,-.32,w+.12,h-3.15,.53)
 box(f,metal,0,3.18,-.053,w+.1,.1,.097)
 for(const side of [-1,1]){
  box(f,'#d9d6c7',side*w*.5,h/2,-1.77,.147,h,3.55)
  box(f,'#b14135',side*(w/2-.08),1.12,-1.78,.047,.14,3.5)
 }
 for(let i=0;i<count;i++){
  const x=(i-(count-1)/2)*3.74
  box(f,'#7c898c',x,1.86,-3.26,3.56,1.43,.21)
  box(f,'#fff7e7',x,3.21,-.98,1.59,.16,.38,0,'light')
  box(f,'#909e9f',x,3.63,-.98,1.64,.79,.42)
  box(f,'#d7dcdd',x,1.39,-3,3.56,.1,.55)
  box(f,metal,x,2.09,-.079,.068,2.21,.069)
  box(f,metal,x-1.87,2.09,-.079,.108,2.21,.122)
  box(f,metal,x,2.39,-.079,3.74,.064,.072)
  box(f,'#61717a',x-1.02,1.063,-.65,.92,.115,.51)
  box(f,'#e8c58b',x-1.02,1.122,-.65,.85,.032,.45)
  for(let n=0;n<5;n++){
   const dx=x+.32+n*.269
   shape(f,'pedestal','#91a5b1',dx,1.061,-.52,.243,.111,.243)
   round(f,'#ced9d9',dx,1.112,-.52,.25,.018)
   round(f,n%2?'#ad6034':'#b68c50',dx,1.121,-.52,.224,.013)
   shape(f,'shrub','#e6bd7a',dx+.031,1.134,-.52,.086,.054,.074,30)
  }
 }
 const shades=new T.Mesh(new T.PlaneGeometry(w,1.77),
  new T.MeshLambertMaterial({color:'#b3d1d4',transparent:true,opacity:.19,side:T.DoubleSide,depthWrite:false}))
 shades.position.set(0,2.267,-.08);shades.applyMatrix4(f);root.add(shades)
 const labels=texture(2048,128,(c,w,h)=>{
  c.fillStyle='#176b76';c.fillRect(0,0,w,h)
  c.fillStyle='white';c.textBaseline='middle';c.textAlign='center';c.font='bold 72px Arial'
  for(let i=0;i<count;i++)c.fillText(String(i+first).padStart(2,'0'),w*(i+.5)/count,66)
 })
 plane(f,labels,0,3.67,-.008,w+.11,.82)
}
function tables(g){
 // Steel communal tables and attached round stools. Share the table surface
 // texture and keep one collision shape for each physical part of the table.
 const tableMap=texture(768,280,(c,w,h)=>{
  c.fillStyle='#b7c1c5';c.fillRect(0,0,w,h)
  for(let i=0;i<h;i++){
   c.fillStyle='rgba(255,255,255,'+(.095+.072*Math.cos(i*46))+')';c.fillRect(0,i,w,.6)
  }
  const shine=c.createLinearGradient(0,0,w,h)
  shine.addColorStop(0,'#889295');shine.addColorStop(.5,'#f0f5f7');shine.addColorStop(1,'#8e9698')
  c.fillStyle=shine;c.globalAlpha=.54;c.fillRect(0,0,w,h);c.globalAlpha=1
  c.fillStyle='#929b9b';c.fillRect(w/2,0,1,h)
  for(let i=0;i<2;i++){
   c.fillStyle='#bb382f';c.fillRect(110,227,548,49)
   c.fillStyle='white';c.font='bold 32px Microsoft YaHei';c.textAlign='center';c.fillText('文 明 就 餐',w/2,263)
   c.translate(w,h);c.rotate(Math.PI)
  }
 })
 // All long edges point towards the entrance doors (+Z). The two main
 // side doors share an uninterrupted axial aisle at x = ±32 m.
 const coords=[]
 for(const s of [-1,1]){
  for(const x of [2.64,5.28,7.92,10.56,13.2,15.84,18.48]){
   for(const z of [-9.5,-6.18,-2.86,.46,8.5,11.82,15.14]){
    if(z>10&&x>17||z>13&&x>10.56)continue
    coords.push([s*x,z,entrance])
   }
  }
  for(const x of [27.59,30.23,33.77,36.41,39.05,41.69,44.33,46.97]){
   for(const z of [-3.5,-.18,8.5,11.82,15.14])coords.push([s*x,z,wingLevel(s)])
  }
 }
 const tableTops=new T.InstancedMesh(new T.PlaneGeometry(2.46,.89),new T.MeshLambertMaterial({map:tableMap}),coords.length)
 tableTops.name='远航楼 · 餐桌桌面'
 tableTops.userData.noWalk=true;tableTops.receiveShadow=true
 const horizontal=new T.Matrix4().makeRotationX(-Math.PI/2)
 coords.forEach(([x,z,level],i)=>{
  const a=anchor(x,level,z,90,g)
  box(a,'#abb8bb',0,.745,0,2.5,.081,.91)
  tableTops.setMatrixAt(i,anchor(0,.79,0,0,a).multiply(horizontal))
  for(let j=-1;j<=1;j++){
   box(a,'#738997',j*.825,.376,0,.108,.73,.1)
   box(a,'#758594',j*.825,.16,0,.093,.093,1.47)
   for(const s of [-1,1]){
    box(a,'#7d8d94',j*.825,.27,.66*s,.083,.32,.083)
    round(a,'#5d788c',j*.825,.451,.66*s,.386,.076)
   }
  }
  if(i%3===0){
   box(a,'#4a9bce',.78,.86,0,.26,.14,.14)
   box(a,'#f7f3e7',.78,.947,0,.165,.073,.026)
   box(a,'#597d94',-.31,.805,.19,.29,.027,.205)
   box(a,'#eee7d7',-.31,.827,.19,.281,.027,.195)
  }
  if(i%4===1){
   shape(a,'pedestal','#fff1df',1,.855,.139,.252,.128,.252)
   round(a,'#d8aa61',1,.922,.139,.222,.011)
   for(const d of [-1,1])box(a,'#936a43',1,.948,.14+d*.019,.344,.014,.012,16)
  }
 })
 root.add(tableTops)
}

export function yuanhang(){
 const g=onMap(356,1421,-77)
 forecourt(g)
 flowerbeds(g)
 entranceHall(g)
 for(const s of [-1,1]){
  diningWing(g,s)
  curvedEnd(g,s)
 }
 poolWing(g)
 diningRoom(g)
}
