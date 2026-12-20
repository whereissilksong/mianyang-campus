import * as T from 'three'
import {anchor,box,plane,texture,root} from './shapes.js'
import {elbow,offset,ridgeBase,ridgePaving} from './academic-layout.js'

// Metres in the dome's plan. The red wings meet at an oblique angle here.
// The ground entry faces the courtyard, with a left turn to the first flight.
const finish=.16,rise=3.56,roof=21.74
const limit=1.83,edge=4.53,divider=2.15
const brick='#b64a36',cream='#fff4de',wall='#efe9dc',tile='#ded8cb'
const blue='#356782',steel='#7996a4',navy='#193a56',oak='#936346',gold='#e9b35a'
function start(id,name,x,z,y,yaw,pitch){
 const [u,v]=offset(elbow,x,z+.85)
 return {id,name,u,v,y,yaw:yaw-elbow[2],pitch}
}
export const towerEntry=start('tower','远志楼 · 天文台入口',0,17.2,ridgePaving,0,6)
export const towerTop=start('dome','天文台 · 穹顶观测室',-2.68,1.6,ridgeBase+roof,-59,12)

function artwork(g,x,y,z,w,h,angle,paint){
 const map=texture(768,Math.round(768*h/w),paint)
 const panel=plane(g,map,x,y,z,w,h,angle)
 panel.material.emissiveMap=map
 panel.material.emissive.set('#a0a3ae')
 return panel
}
function plate(g,text,x,y,z,w,h,angle=0){
 artwork(g,x,y,z,w,h,angle,(c,W,H)=>{
  c.fillStyle=navy;c.fillRect(0,0,W,H)
  c.fillStyle=gold;c.fillRect(.035*W,.17*H,.018*W,.66*H)
  c.fillStyle=cream;c.textAlign='center';c.textBaseline='middle'
  c.font='bold '+Math.round(.63*H)+'px Microsoft YaHei'
  c.fillText(text,.523*W,.52*H,W*.87)
 })
}

// An illustrated landmark on each half landing makes the stair easy to
// retrace. The dots are a decorative star field, not chart coordinates.
function skyPanel(g,y,j){
 const names=['月相','日冕','地球','火星','土星','银河']
 const tones=['#fff3cf','#ffd182','#82d0e8','#ed9169','#edc59e','#b0c7ff']
 artwork(g,edge-.098,y+1.64,2.08,2.32,1.37,90,(c,W,H)=>{
  c.fillStyle=navy;c.fillRect(0,0,W,H)
  c.fillStyle='#16304d';c.fillRect(W*.425,0,W*.575,H)
  const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  for(let i=0;i<185;i++)circle(330+(i*137)%436,(i*i*83)%H,.6+i%5*.4,'#d5e6ee')
  c.fillStyle=gold;c.font='600 28px Segoe UI';c.fillText('0'+(j+1)+'     /    06',42,66)
  c.fillRect(44,90,207,4)
  c.font='bold 78px Microsoft YaHei';c.fillStyle='#f5e8cb';c.fillText(names[j],39,231)
  c.fillStyle='#afd3e7';c.font='30px Microsoft YaHei';c.fillText('绵中天文台',45,H-48)
  c.save();c.translate(540,H*.51);c.rotate(-.32)
  if(j===5){
   for(let k=0;k<950;k++){
    const radius=Math.pow((k%200)/200,.78)*212
    const t=(k%3)*Math.PI*2/3+radius*.022+Math.sin(k*.73)*.26
    circle(radius*Math.cos(t),radius*Math.sin(t)*.58,1.4+k%4*.5,k%4?tones[j]:'#ffe5bb')
   }
   circle(0,0,9,cream)
  }else{
   if(j===1)for(let i=0;i<56;i++){
    c.rotate(Math.PI/28);c.fillStyle='#f8bf68'
    c.fillRect(-1,120,3,12+Math.sin(i*4)*11)
   }
   circle(0,0,108,tones[j])
   if(j===0)circle(35,-17,103,'#16304d')
   if(j===2||j===3){
    for(let k=0;k<30;k++){
     const r=16+Math.sin(32*k)*10
     circle(Math.cos(k)*Math.sin(k*8)*83,Math.sin(k)*66,r,j===2?'#8bb28a':'#cb6b4b')
    }
   }
   if(j===4){
    c.strokeStyle='#efdfc6';c.lineWidth=12
    c.beginPath();c.ellipse(0,0,183,35,0,-.97,4.09);c.stroke()
    c.strokeStyle='#a4927f';c.lineWidth=4
    c.beginPath();c.ellipse(0,0,196,43,0,-1.03,4.16);c.stroke()
   }
  }
  c.restore()
 })
}

function flatRail(g,x1,z1,x2,z2,y){
 const a=Math.atan2(z2-z1,x2-x1),d=Math.hypot(x2-x1,z2-z1)
 const p=anchor(x1,y,z1,a*180/Math.PI,g)
 for(const h of [.12,.62,1.02])box(p,h===1.02?oak:steel,d/2,h,0,d+.045,.064,.069)
 const n=Math.ceil(d/.26)
 for(let k=0;k<=n;k++)box(p,blue,d*k/n,.51,0,.04,1.02,.04)
}

function flight(g,from,to,z1,z2,direction,count,ground=false){
 const depth=(z1+z2)/2,width=z2-z1,len=limit*2
 const h=(to-from)/count,run=len/count,angle=direction*Math.atan2(h,run)*180/Math.PI
 for(let i=0;i<count;i++){
  const x=direction*(-limit+(i+.5)*run),y=from+(i+1)*h
  const thickness=ground?y+.24:.25
  box(g,tile,x,y-thickness/2,depth,run+.001,thickness,width)
  box(g,'#7b8685',x-direction*(run/2-.048),y-.009,depth,.042,.021,width-.085)
  box(g,cream,x-direction*(run/2-.105),y-.008,depth,.016,.02,width-.085)
  for(const z of [z1+.046,z2-.046]){
   box(g,steel,x,y+.47,z,.033,.946,.041)
   if(i%3===0)box(g,blue,x,y+.08,z,.069,.161,.077)
  }
 }
 const y=(from+to+h)/2
 for(const z of [z1+.046,z2-.046]){
  for(const up of [.17,.90,.982])box(g,up>.94?oak:blue,0,y+up,z,Math.hypot(len,to-from),.061,.071,0,'body',angle)
 }
 if(!ground)box(g,wall,0,y-.243,depth,Math.hypot(len,to-from)-.05,.118,width,0,'body',angle)
}

function stairs(g){
 // Six pairs of flights. The last lower flight is shorter, so that
 // the final half landing fits below the observing floor, with room for
 // a standing visitor. The only opening upstairs is over the upper run.
 const landingWidth=edge-limit
 const light=(x,y,z)=>{
  box(g,'#728794',x,y,z,.41,.068,1.22)
  box(g,'#fff4c6',x,y-.043,z,.332,.026,1.157,0,'light')
 }
 for(let j=0;j<6;j++){
  const y=finish+rise*j,mid=j===5?roof-2.34:y+rise/2,next=j===5?roof:y+rise
  const x=(limit+edge)/2
  box(g,tile,-x,y-.113,2.12,landingWidth,.226,3.66)
  box(g,tile,x,mid-.113,2.12,landingWidth,.226,3.66)
  flight(g,y,mid,.29,divider-.018,1,j===5?9:11,j===0)
  flight(g,mid,next,divider+.055,3.8,-1,j===5?13:11)
  if(j<5)light(x,mid+(j===4?2.94:3.28),2.24)
  light(-x,y+(j===5?3.51:3.28),2.15)
  for(const [side,a] of [[-1,y],[1,mid]]){
   const left=side===-1
   box(g,'#b3cacc',side*(edge-.054),a+.476,2.12,.018,.95,3.66)
   box(g,blue,side*(edge-.066),a+.947,2.12,.044,.053,3.66)
   if(!left)flatRail(g,side*limit,3.89,side*edge,3.89,a)
   if(left){
    plate(g,(j+1)+'F    天文台 ↑',-edge+.098,a+1.56,2.06,1.94,.65,-90)
   }else skyPanel(g,a,j)
  }
 }
 // The inner wall backs the rising flights. Avoid exposing a shaft beneath
 // the first return, with the direction of the stairs visible at the entry.
 box(g,wall,0,roof/2,.16,9.09,roof,.26)
 box(g,wall,1.35,1.14,3.86,6.36,2.28,.14)
 box(g,wall,-1.77,1.41,2.98,.136,2.82,1.81)
 box(g,blue,1.35,.49,3.946,6.36,.97,.061)
 plate(g,'←  天文台  ·  上楼',.02,1.56,3.955,2.97,.62)
}

// Divide the roof slab around the actual staircase; no walkable plate is
// left across the opening. The rim and top flight share one handrail.
function deck(g){
 const cut=2.205
 const slab=(a,b,c,d)=>box(g,'#c9c6b9',(a+b)/2,roof-.107,(c+d)/2,b-a,.214,d-c)
 slab(-4.86,4.86,-8.18,cut);slab(-4.86,4.86,3.8,8.46)
 slab(-4.86,-limit,cut,3.8);slab(limit,4.86,cut,3.8)
 slab(-2.82,2.82,8.46,10.77)
 for(const z of [2.166,3.838])flatRail(g,-limit,z,limit,z,roof)
 flatRail(g,limit,2.166,limit,3.838,roof)
}

// Behind the tower, the exposed ends of the two wings make unequal angles
// with the rear brick wall. Close those reveals all the way down to grade.
function junction(g,plan){
 const outline=new T.Shape(plan.map(([x,z])=>new T.Vector2(x,-z)))
 const geo=new T.ExtrudeGeometry(outline,{depth:21.82,bevelEnabled:false})
 geo.rotateX(-Math.PI/2);geo.translate(0,-.225,0)
 const m=new T.Mesh(geo,[new T.MeshLambertMaterial({color:'#b9b6af'}),new T.MeshLambertMaterial({color:brick})])
 m.applyMatrix4(g);m.castShadow=m.receiveShadow=true;root.add(m)
}
function shell(g){
 junction(g,[[-4.68,-8.01],[-8.73,-5.41],[-4.69,7.59]])
 junction(g,[[4.68,-8.01],[9.13,-4.54],[4.69,5.69]])
 const front=10.65
 box(g,'#cabaaa',0,-1.82,.18,9.76,3.84,16.72)
 box(g,'#cabaaa',0,-1.82,9.57,5.73,3.84,2.42)
 box(g,tile,0,.06,4.31,9.14,.2,8.04)
 box(g,tile,0,.06,9.52,5.58,.2,2.38)
 box(g,brick,0,roof/2,-8.02,9.54,roof,.29)
 // Red tower with a chamfered projecting window bay. Entrance left open.
 for(const s of [-1,1]){
  box(g,brick,s*4.66,roof/2,.08,.26,roof,16.47)
  box(g,wall,s*4.52,roof/2,4.27,.05,roof,8.09)
  box(g,brick,s*3.68,roof/2,9.46,.3,roof,3.4,s*42)
  box(g,wall,s*3.56,roof/2,9.33,.12,roof,3.28,s*42)
  // Line the polygonal lobby in front of the oblique classroom gables.
  box(g,wall,s*3.54,roof/2,7.11,.17,roof,5.55,s*21.5)
  box(g,wall,s*2.54,roof/2,10.09,.14,roof,.97)
  for(let j=0;j<6;j++){
   const y=finish+j*rise
   box(g,'#b3cacc',s*3.446,y+.454,7.064,.045,.908,5.52,s*21.5)
   box(g,blue,s*3.421,y+.909,7.054,.053,.045,5.51,s*21.5)
  }
  box(g,brick,s*2.36,roof/2,front,.84,roof,.26)
  box(g,cream,s*1.33,1.53,front+.08,.13,2.86,.21)
  box(g,steel,s*1.67,1.45,front,.58,2.56,.13,0,'windows')
  box(g,steel,s*1.26,1.53,front-.48,.096,2.72,1.12)
  box(g,'#436574',s*1.207,1.53,front-.48,.036,2.45,.98,0,'windows')
  box(g,'#ccb273',s*1.154,1.18,front-.89,.056,.58,.063)
 }
 for(let j=0;j<6;j++){
  const y=finish+rise*j
  if(j){
   box(g,brick,0,y+.456,front,4.13,.914,.27)
   for(let k=-2;k<=2;k++)box(g,'#42687b',k*.8,y+1.99,front,.774,2.16,.087,0,'windows')
   for(let k=-2.5;k<=2.5;k++)box(g,cream,k*.8,y+1.99,front+.052,.049,2.18,.14)
   box(g,cream,0,y+1.98,front+.055,4.11,.074,.16)
   box(g,tile,0,y-.093,6.14,9.05,.186,4.38)
   box(g,tile,0,y-.093,9.52,5.58,.186,2.38)
   flatRail(g,-limit,4.01,edge,4.01,y)
  }
  box(g,brick,0,y+3.234,front,4.15,.697,.275)
  box(g,cream,0,y+3.43,front+.14,5.55,.153,.154)
  for(const s of [-1,1])box(g,cream,s*3.76,y+3.43,9.52,3.44,.153,.16,-s*48)
 }
 box(g,'#a2c4c9',0,3.61,front+.74,5.52,.102,1.77)
 for(let k=-2;k<=2;k++)box(g,steel,k*1.31,3.546,front+.75,.051,.084,1.72)
 box(g,navy,0,3.212,front+.16,4.79,.71,.158)
 plate(g,'远 志 楼   ·   天 文 台',0,3.212,front+.255,4.72,.65)
 for(let j=0;j<6;j++){
  // Thin, chamfered front reveals match the pitched side walls.
  for(let k=0;k<8;k++){
   const width=4.55-.207*(k+1)
   for(const side of [-1,1])box(g,tile,side*(width+2.79)/2,finish+j*rise-.094,8.46+.26*k,width-2.79,.188,.26)
  }
 }
 for(const z of [5.84,8.74])box(g,'#fff7ce',0,3.502,z,1.52,.064,.29,0,'light')
}

export function observatoryTower(e){
 const g=anchor(0,0,.85,0,e)
 shell(g);stairs(g);deck(g)
 return anchor(0,roof,0,0,g)
}
