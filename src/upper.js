import {schoolWing,teachingBridge} from './school-floors.js'
// 720yun: XjLk5GeQbY6VC5ns (远翔楼), EjcPXYnN7BdMqD4Z (体育馆),
// xzLtU8RXEW9g7guz (高三园区航拍). See upper-layout.js for the footprints.
import {box,anchor,onMap,sign,round,shape} from './shapes.js'
import {unit,rad,X,Z} from './places.js'
import {upperLayout as upperSite} from './upper-layout.js'
import {gymDoor} from './gym-route.js'
import {gymMap} from './gym-access.js'
import {elevation} from './hill.js'
import {guideDetails} from './guide-details.js'
import {rearCourt} from './xiang-stairs.js'

const brick='#b64c37',deep='#993c2d',light='#f6efdf',roof='#e2d7bf',steel='#839ba6',glass='#335e78'
const frame=([x,y,,,a])=>onMap(x,y,a)
const sides=[-1,1]
function glazing(g,x,y,z,w,h,n=2,c=light){
 box(g,c,x,y,z,w+.13,h+.15,.13)
 box(g,glass,x,y,z+.08,w,h,.08,0,'windows')
 for(let i=1;i<n;i++)box(g,c,x+w*(i/n-.5),y,z+.14,.065,h,.07)
}
function parapet(g,w,d,h,color=brick){
 box(g,roof,0,h,0,w+.03,.24,d+.03)
 for(const s of sides){
  box(g,color,0,h+.26,s*(d/2-.11),w,.63,.22)
  box(g,color,s*(w/2-.11),h+.26,0,.22,.63,d-.44)
 }
}
function rail(g,x,y,z,w){
 for(const h of [.23,.58,1])box(g,steel,x,y+h,z,w,.067,.085)
 for(const s of [-.47,0,.47])box(g,steel,x+s*w,y+.52,z,.064,1.05,.075)
}
function stairs(g,w,z,count){
 for(let i=0;i<count;i++){
  const y=(count-i)*.17
  box(g,'#b6a396',0,(y-.32)/2,z+i*.35,w,y+.32,.35)
 }
}
const pitch=3.87
// Inferred connections at the two 23° bends. The central hall is four
// risers above the classroom wings, and remains double-height at its centre.
function hallSide(g,s){
 const brickWall=(colour,x,y,z,w,h,d)=>{
  // Leave an actual 3 m opening through all layers of the pier.
  const lo=z-d/2,hi=z+d/2
  for(const [a,b] of [[lo,Math.min(hi,3.82)],[Math.max(lo,6.82),hi]]){
   if(b>a)box(g,colour,s*x,y,(a+b)/2,w,h,b-a)
  }
  const left=Math.max(lo,3.82),right=Math.min(hi,6.82)
  if(right<=left)return
  let bottom=y-h/2
  for(const j of [0,2,3,4,5]){
   const floor=j===0?.84:j===5?y+h/2:j*pitch+.16
   const end=Math.min(floor,y+h/2)
   if(end>bottom)box(g,colour,s*x,(end+bottom)/2,(left+right)/2,w,end-bottom,right-left)
   bottom=end+2.77
  }
 }
 brickWall(brick,10.56,13.37,0,2.35,26.92,16)
 brickWall(deep,9.85,14.2,5.16,.48,28.55,5.12)
 brickWall(light,9.21,4.22,-.58,.42,6.9,14.1)
 brickWall(light,9.18,13.59,-.52,.42,11.80,14.2)
 for(const j of [0,2,3,4]){
  const y=j===0?.84:.16+j*pitch
  box(g,'#c4b3a4',s*10.58,y-.132,5.285,3.29,.264,3.19)
  const f=anchor(s*8.975,y,5.32,s*90,g)
  for(const t of [-1,1])box(f,'#774637',t*1.471,1.415,.015,.086,2.83,.133)
  box(f,'#774637',0,2.775,.015,3.044,.099,.133)
  sign(f,(s<0?'左翼':'右翼')+'教室  ·  楼梯',0,3.074,.044,2.505,.392,'#fff9db','#185782')
 }
 // Red display boards visible from the plaza. Only the graphic layout
 // is reconstructed, with no names or real student photographs.
 const board=anchor(s*7.31,0,3.47,0,g)
 box(board,light,0,2.21,-.10,3.47,3.93,.222)
 box(board,'#6b473b',0,1.03,.031,3.44,.38,.064)
 box(board,'#d39b59',0,2.346,.073,3.18,1.762,.079)
 box(board,'#a82825',0,2.346,.118,3.09,1.668,.042)
 sign(board,s<0?'高三年级 · 学习园地':'高三年级 · 班级风采',0,2.971,.144,2.11,.236,'#ffda86','transparent')
 for(let k=0;k<7;k++)for(let j=0;j<2;j++){
  const x=(k-3)*.412,y=1.917+.54*j
  box(board,'#f8dfaf',x,y,.144,.33,.414,.012)
  box(board,j===0?'#9bb6cc':'#cb9364',x,y+.051,.154,.268,.254,.012)
  box(board,'#9d5037',x,y-.141,.154,.162,.026,.012)
 }
}
function hallLink(g,w,d,s){
 // Positive t points from the lobby towards each wing's stairwell.
 const a=anchor(-s*w/2,0,0,0,g)
 const near=11.7-d/2,far=d/2-.21,z=(near+far)/2
 box(a,'#c4b3a4',s*.8,.481,z,1.6,.718,far-near)
 for(let k=0;k<4;k++){
  const y=.84-.17*(k+1),edge=1.6+.373*k
  box(a,'#cbbca9',s*(edge+.1865),(y-.1)/2,z,.373,y+.1,far-near)
  box(a,'#807667',s*(edge+.325),y+.002,z,.058,.008,far-near-.22)
 }
 for(const k of [near+.068,far-.11]){
  for(const [t,y] of [[1.36,.84],[3.1,.16]])box(a,steel,s*t,y+.48,k,.063,.96,.065)
  box(a,steel,s*2.23,1.47,k,1.9,.068,.071,0,'body',-s*21.34)
 }
 // Mark the corner on the wall facing the traveller returning to the hall.
 for(const j of [0,2,3,4]){
  const y=j*pitch+.16
  sign(a,j?(s>0?'← 中央连廊':'中央连廊 →'):(s>0?'← 中央门厅':'中央门厅 →'),s*3.08,y+2.31,near+.026,2.15,.331,'#fff9db','#185782')
 }
}
function entrance(g){
 // Open two-storey passage. The narrow blades continue above the terrace roof.
 box(g,'#c4b3a4',0,.4,0,21.7,.88,17.6)
 stairs(g,21.7,8.92,5)
 rearCourt(g)
 for(const s of sides){
  hallSide(g,s)
  box(g,brick,s*10.96,13.55,-6.1,3.3,27.1,5.1)
  box(g,deep,s*9.59,16.35,7.78,.11,22,.2)
  for(let j=1;j<7;j++)box(g,light,s*10.84,3.9*j+.33,8.03,1.93,.3,.16)
  for(const [x,z] of [[5.9,6.7],[3.67,.4],[4.2,-6.1]]){
   box(g,light,s*x,4.24,z,.93,7,.96)
   box(g,'#6e5449',s*x,1.02,z,1,.36,1.02)
  }
  box(g,'#723935',5.9*s,4.2,7.2,.58,5.94,.1)
  // Two matching branched lights on the approach to the entrance.
  const lamp=anchor(s*14,0,12,0,g)
  round(lamp,steel,0,3.57,0,.19,7.15)
  for(const branch of [-1,0,1]){
   box(lamp,steel,.45*branch,7.24,0,.14,1.6,.14,0,'body',-branch*34)
   shape(lamp,'ball','#fff6cd',.88*branch,branch?8.02:8.42,0,.48,.91,.48,0,'light')
  }
 }
 box(g,'#231d22',0,6.57,1.12,7.25,.83,.37)
 sign(g,'远翔楼   高三年级',0,6.57,1.317,4.83,.56,'#ff5044','#231d22')
 for(const s of sides){
  const x=4.217*s
  box(g,'#174b6d',x,4.33,6.69,2.36,.5,.088)
  sign(g,s<0?'← 左翼教室':'右翼教室 →',x,4.33,6.74,2.295,.463,'#fff0c4','#174b6d')
  for(const k of [-.938,.938])box(g,steel,x+k,5.878,6.69,.039,2.62,.041)
  box(g,steel,s*2.68,7.141,1.12,.05,.355,.07)
 }
 teachingBridge(g,pitch)
 box(g,brick,0,21.38,-1.12,19.58,3.92,12.87)
 box(g,light,0,7.678,-1.015,19.58,.393,13.08)
 parapet(g,19.7,14.8,23.34)
 box(g,brick,0,26.59,-7.36,20.7,.72,.72)
 const rear=anchor(0,0,0,180,g)
 for(let i=-1;i<=1;i++){
  glazing(rear,i*5.29,21.68,7.62,4.39,2.32,4)
 }
 // Chords of a shallow circular arc. Four bays, four enclosed storeys, open gallery above.
 const radius=24,step=12,arc=t=>anchor(0,0,-15.32,-t,g)
 const chord=2*radius*Math.tan(step*.5*rad)
 for(let i=0;i<4;i++){
  const a=arc((i-1.5)*step),xframe=i===0||i===3
  box(a,brick,0,21.39,radius-1.73,chord,3.86,2.27)
  box(a,light,0,7.465,radius-1.59,chord+.05,.87,3.42)
  box(a,brick,0,26.92,radius-1.88,chord+.29,.49,4.96)
  box(a,roof,0,27.19,radius-1.88,chord+.33,.1,5.02)
  box(a,roof,0,23.34,radius-1.72,chord+.08,.23,3.72)
  rail(a,0,23.48,radius-.23,chord)
  for(let j=0;j<4;j++){
   const y=8.04+j*3.9
   if(j<3){
    const top=.16+(j+2)*pitch
    box(a,'#ddd8ca',0,top-.104,radius-1.46,chord+.055,.208,3.19)
    if(!xframe){
     box(a,brick,0,top+.488,radius-.47,chord,.976,.2)
     box(a,'#accddd',0,top+1.922,radius-.594,chord-.17,1.967,.048,0,'windows')
     for(let k=-3;k<=3;k++)box(a,light,k*.791,top+1.891,radius-.633,.054,1.94,.093)
    }
   }
   if(!xframe)glazing(a,0,y+1.39,radius-.48,chord-.61,2.7,5)
   box(a,light,0,y+2.29,radius-.32,chord-.54,.1,.09)
   box(a,brick,0,y+3.39,radius-.35,chord+.06,1.11,.81)
   if(xframe){
    for(const s of sides)box(a,light,0,y+1.39,radius+.04,.098,5.41,.11,0,'body',s*59)
   }
   rail(a,0,y,radius+.14,chord-.14)
  }
  sign(a,['修德','养正气','乐学','入佳境'][i],0,8.56,radius+.28,chord-.7,1.31,'#b62922','transparent')
 }
 for(let j=-2;j<=2;j++)box(arc(j*step),brick,0,17.44,radius+.03,.49,19.05,.64)
 for(let j=-1;j<=1;j++)sign(arc(j*6.2),'远翔楼'[j+1],0,15.43,radius+.41,1.78,1.48,'#ffdc7a','transparent','KaiTi')
}
function wing(part,side){
 const g=frame(part),w=part[2]*unit,d=part[3]*unit,h=19.75
 schoolWing(g,{id:'xiang',w,d,n:5,pitch,side,ends:side>0?[5.68,.5]:[.5,5.68],closed:true,door:side*(w/2-13.3)})
 hallLink(g,w,d,side)
 parapet(g,w,d,h)
 box(g,roof,0,h+.36,0,w-.55,.5,.28)
 box(g,brick,side*(w/2-5.7),h+1,-3.8,7,2.06,5.4)
 box(g,light,side*(w/2-5.7),h+2.05,-3.8,7.4,.21,5.68)
 const end=anchor(0,0,0,-side*90,g)
 // An exterior door and a small, bracketed canopy face the striped lane.
 // Seen from the far end of the garden in the downhill walk (frames 5–6).
 if(side<0){
  const door=anchor(0,0,w/2,0,end)
  box(door,'#cab9a1',0,1.46,.093,2.23,2.92,.18)
  box(door,'#283f45',0,1.42,.203,1.99,2.63,.075)
  for(const s of sides){
   box(door,'#826053',s*.509,1.28,.276,.978,2.31,.068)
   box(door,'#456678',s*.509,1.78,.313,.75,.92,.035)
   box(door,'#decab1',s*.107,1.16,.363,.045,.43,.048)
   box(door,steel,s*1.43,2.92,.68,.071,.078,1.46,0,'body',0,-24)
  }
  box(door,'#899da1',0,3.238,.847,3.69,.121,1.68)
  box(door,'#bacac8',0,3.313,.846,3.76,.046,1.72)
  box(door,'#d6c7b4',0,.119,.61,2.52,.214,1.28)
  box(door,'#c8b397',0,.064,1.394,2.66,.134,.36)
  for(let i=0;i<9;i++){
   const z=anchor(-2.06-i*.6,0,.383,0,door)
   box(z,'#256aab',0,.32,0,.544,.63,.56)
   box(z,'#3f87bc',0,.671,0,.573,.088,.596)
  }
 }
 for(let j=0;j<5;j++){
  const y=j*3.87+2.12
  if(j>0||side>0)glazing(end,0,y,w/2+.04,1.25,2.4,1)
  box(end,light,0,y+1.52,w/2+.05,d,.134,.14)
 }
 for(const face of sides){
  const a=anchor(0,0,0,face===1?0:180,g)
  for(let i=0;i<17;i++)box(a,deep,(i-8)*(w-1.8)/17,19.14,d/2+.08,1.94,.51,.21)
  for(let i=0;i<4;i++)box(a,brick,side*face*(i*10.38-11.08),9.91,d/2+.21,.55,19.7,.55)
 }
 // Projecting stairway breaks the horizontal classroom rhythm on the approach side.
 const x=side*(w/2-13.3)
 box(g,brick,x,12.21,d/2+1.04,5.08,16.65,2.31)
 for(const s of sides)box(g,brick,x+s*2.1,1.935,d/2+1.04,.88,3.91,2.31)
 box(g,'#d5cbbb',x,.028,d/2+1.04,3.4,.23,2.31)
 for(let j=0;j<5;j++){
  box(g,light,x,j*3.87+3.64,d/2+1.08,5.2,.14,2.42)
  if(j)glazing(g,x,j*3.87+2.1,d/2+2.25,1.68,2.09,2)
 }
 box(g,roof,x,20.6,d/2+1.04,5.33,.19,2.57)
}
// Both thresholds are world elevations. The hill conceals the back of the
// lower hall, so neither doorway can be located from the centre's terrain.
const gymBase=upperSite.gym.base
function gymGallery(wall,z){
 const y=gymDoor.level-gymBase,d=gymDoor.depth-gymDoor.half-z
 // The downhill Vlog passes a short stair below the upper glass doors.
 // Keep all four risers within the apron so the uphill lane stays level.
 const apron=anchor(-gymDoor.x,y,z,0,wall),rise=.16,tread=.335,depth=d-4*tread
 const g=anchor(0,4*rise,0,0,apron)
 box(apron,deep,0,-y/2,d/2,12.24,y-.72,d-.08)
 box(apron,'#b5a491',0,-.193,d/2,12.4,.38,d)
 box(apron,'#ae9d8d',0,2*rise-.01,depth/2,12.4,4*rise+.02,depth)
 for(let i=-5;i<=5;i++)box(g,'#bfb6a7',i,.002,depth/2,.022,.004,depth)
 for(let i=0;i<4;i++){
  const h=(i+1)*rise,edge=d-i*tread
  box(apron,'#a89788',0,h/2-.01,edge-tread/2,12.4,h+.02,tread)
  box(apron,'#d8cebf',0,h-.012,edge-.041,12.39,.03,.085)
 }
 for(const x of [-4.08,0,4.08]){
  box(g,brick,x,2.31,.22,4.07,4.92,.55)
  glazing(g,x,1.85,.54,3.76,3.63,4)
  box(g,light,x,2.78,.69,3.88,.096,.086)
  for(const t of sides)box(g,'#f0ce82',x+t*.13,1.24,.75,.047,.72,.055)
  for(let i=-3;i<=3;i++)box(g,'#632e28',x+i*.32,-1.09,d+.005,.13,.56,.055)
 }
 for(const x of [-5.91,5.91]){
  box(g,brick,x,1.83,depth-.25,.44,3.66,.47)
  box(g,light,x,.41,depth-.25,.55,.79,.58)
  rail(anchor(x,0,depth/2,90,g),0,0,0,depth)
 }
 box(g,steel,0,3.74,1.64,12.92,.31,3.31)
 box(g,light,0,3.85,1.66,13.1,.19,3.37)
 box(g,deep,0,4.37,3.01,5.36,1.08,.23)
 sign(g,'体育馆',0,4.37,3.14,3.35,.81,'#ffeab4','#993c2d')
}
function gymLobby(g,w,d){
 // The downhill wall is flush with the approach. No risers or kerbs are
 // inserted in front of the three pairs of glass doors.
 const z=d/2,f=anchor(9,0,z,0,g)
 box(g,brick,0,2.49,0,w,5.88,d)
 for(const [lo,hi,n] of [[-w/2,3.1,5],[14.9,w/2,1]]){
  const width=hi-lo
  box(g,'#aa9987',(lo+hi)/2,.28,z+.04,width,.56,.15)
  for(let i=0;i<n;i++){
   const x=lo+width*(i+.5)/n
   glazing(g,x,2.63,z+.08,width/n-1.01,3.42,4,steel)
   box(g,steel,x,3.53,z+.245,width/n-.95,.09,.1)
   box(g,light,x,.88,z+.2,width/n-.72,.13,.47)
  }
 }
 for(const x of [-3.4,0,3.4]){
  box(f,'#357289',x,1.95,.025,3.38,3.9,.09,0,'windows')
  for(const dx of [-1.68,-1.14,0,1.14,1.68])
   box(f,'#d0d7d5',x+dx,1.95,.103,.068,3.9,.085)
  for(const y of [2.65,3.84])box(f,light,x,y,.11,3.39,.1,.099)
  for(const s of sides){
   box(f,'#e2c594',x+s*.14,1.19,.193,.051,.8,.074)
   box(f,'#b2c2c4',x+s*.57,.17,.14,1.07,.23,.061)
  }
 }
 for(const s of sides){
  box(f,deep,5.5*s,2.39,.17,.8,4.78,.56)
  box(f,light,5.52*s,2.17,.48,.21,4.3,.11)
 }
 box(f,steel,0,4.12,1.62,12.6,.27,3.54)
 box(f,'#9fc4cc',0,4.29,1.64,12.48,.14,3.38)
 for(let i=-4;i<=4;i++)box(f,light,i*1.53,4.39,1.65,.089,.092,3.4)
 for(const x of [-4.76,4.76])
  box(f,steel,x,4.84,1.38,.068,.068,2.96,0,'body',0,22)
 box(f,deep,0,4.42,3.47,5.79,1.21,.23)
 sign(f,'体育馆',0,4.42,3.61,3.73,1.02,'#ffe9ab','transparent','KaiTi')
}
function gymnasium(part){
 const [u,v,l,b,angle]=part,w=l*unit,d=b*unit
 const g=anchor(X(u),gymBase,Z(v),angle)
 gymLobby(g,w,d)
 // The hall steps back from the lower lobby. A narrow terrace, tall
 // sports-hall windows and a clerestory express the three distinct volumes.
 const setback=3.14,span=w-1.64,depth=d-setback
 const hall=anchor(0,0,-setback/2,0,g)
 box(g,'#ded6c6',0,5.48,0,w+.34,.29,d+.28)
 box(g,light,0,5.21,0,w+.29,.13,d+.26)
 box(hall,brick,0,10.79,0,span,10.58,depth)
 box(hall,'#376478',0,18.45,0,span-.43,5.16,depth-.46,0,'windows')
 for(const s of sides){
  const flank=anchor(0,0,0,-90*s,g)
  // Only the downhill bay clears the embankment on the lowest floor.
  glazing(flank,-s*11.34,2.57,w/2+.1,4.41,3.17,4,steel)
  box(flank,'#b5a18b',s*(d/2-8.55)/2,2.4,w/2+.06,d/2+8.55,5.32,.16)
  box(flank,'#ded6c6',s*(d/2-8.55)/2,5.11,w/2+.08,d/2+8.55,.13,.21)
  const a=anchor(0,0,0,-90*s,hall),b=anchor(0,0,0,s===1?0:180,hall)
  for(const [wall,length,z,n] of [[a,depth,span/2,6],[b,span,depth/2,9]]){
   const bay=(length-1.2)/n,uphill=wall===b&&s<0
   if(!uphill)for(let i=0;i<n;i++){
    const x=bay*(i+.5-n/2)
    // Step the window sills up the slope, keeping the lintels level.
    const edge=-s*x-setback/2-(bay-.84)/2
    const grade=wall===a?elevation(...gymMap(s*(z+.2),edge),true)-gymBase:0
    const sill=Math.max(7.085,grade+.57)
    glazing(wall,x,(sill+14.395)/2,z+.08,bay-1.07,14.395-sill,3,steel)
    for(const y of [9.18,12.43])if(y>sill+.38)box(wall,steel,x,y,z+.24,bay-1.04,.12,.1)
    box(wall,light,x,sill-.045,z+.19,bay-.84,.14,.44)
   }
   if(!uphill)for(const y of [6.21,6.58,15.13,15.55])box(wall,light,0,y,z+.07,length,.14,.17)
   for(const y of [17.76,19.89])box(wall,steel,0,y,z-.17,length-.3,.12,.16)
   for(let i=0;i<=n*3;i++){
    const x=(i/3-n/2)*bay,major=i%3===0
    box(wall,major?brick:steel,x,18.41,z-.16,major?.64:.081,5.03,.39)
    if(major&&!uphill)box(wall,brick,x,10.74,z+.16,.58,10.28,.46)
   }
  }
  if(s<0){
   // Measure the projection from the original uphill wall, not from the
   // recessed hall's shifted origin. It ends at the inside road kerb.
   const back=anchor(0,0,0,180,g)
   box(back,brick,0,16.14,d/2-.16,span,.73,.38)
   gymGallery(back,d/2)
  }
  for(let j=0;j<3;j++)rail(flank,-s*(d/2-(j+.5)*5),5.63,w/2-.09,5)
  // The silver roof follows a shallow, continuous ridge with standing seams.
  const half=depth/2+1.19,slope=4
  const y=22.08-half*Math.tan(slope*rad)/2
  box(hall,'#c7d3d7',0,y,s*half/2,span+2.88,.48,half/Math.cos(slope*rad)+.02,0,'body',0,s*slope)
  box(hall,'#96a8b3',0,20.86,s*half,span+2.91,.57,.23)
  for(let i=-9;i<=9;i++)box(hall,'#adbbc4',i*2.34,y+.27,s*half/2,.083,.079,half,0,'body',0,s*slope)
  for(const e of sides)box(hall,'#b6c7cd',e*(span/2-.15),21.27,s*depth/4,.33,1.32,depth/2,0,'body',0,s*slope)
 }
 for(let j=-4;j<=4;j++)rail(g,j*w/9,5.63,d/2-.08,w/9)
 box(hall,'#dbe2e3',0,22.39,0,span+2.98,.19,.44)
}
function dorm(part,index){
 const g=frame(part),w=part[2]*unit,d=part[3]*unit
 const end=index===0?1:-1, pitch=3.26
 const portions=index===1?[[0,w,6]]:[[-end*w*.13,w*.74,6],[end*w*.37,w*.26,5]]
 for(const [x,width,levels] of portions){
  const a=anchor(x,0,0,0,g),height=levels*pitch
  const bays=Math.round(width/3.3),step=width/bays
  if(levels===6)schoolWing(a,{id:['yiqing','yiyuan','yixin'][index],w:width,d,n:levels,pitch,closed:true})
  else box(a,brick,0,height/2-.33,0,width,height+.66,d)
  parapet(a,width,d,height)
  box(a,brick,0,height+1.23,-2.38,4.72,2.43,4.45)
  box(a,light,0,height+2.47,-2.38,4.99,.21,4.68)
  for(let j=1;j<levels;j++)for(const s of sides)box(a,light,0,j*pitch+.12,s*d/2,width+.12,.13,.16)
  if(levels===6)continue
  for(const s of sides){
   const face=anchor(0,0,0,s===1?0:180,a)
   for(let i=0;i<bays;i++){
    const bx=(i+.5)*step-width*.5,thin=i%4===2
    if(i%3===1)box(face,light,bx-step*.5,height/2,d/2+.17,.11,height,.13)
    for(let j=0;j<levels;j++){
     const y=j*pitch+1.88
     glazing(face,bx,y,d/2+.07,thin?1.06:2.16,thin?2.08:1.8,thin?1:2)
     if(i%3===0)box(face,'#eedfce',bx+.97,y-1.12,d/2+.27,.89,.52,.6)
    }
   }
  }
 }
 for(const s of sides){
  const f=anchor(0,0,0,-90*s,g)
  const n=index!==1&&s===end?5:6
  for(let i=0;i<n;i++)glazing(f,0,i*pitch+1.72,w/2+.08,1.35,1.96,2)
 }
 for(const z of sides)box(g,'#eef1dc',0,2.79,z*(d/2+.86),5.43,.2,1.87)
}
function staffHouse(part){
 const g=frame(part),w=part[2]*unit,d=part[3]*unit,pitch=3.18,h=6*pitch
 const sun='#efcf98',tile='#cc4f38',blue='#438abe'
 // The southwest block extends beyond the flat part of the lower street.
 // Sink the plinth below its downhill corner without moving the windows.
 box(g,'#bbab94',0,-1.75,0,w-.04,2.9,d-.04)
 box(g,sun,0,h/2-.3,0,w,h+.6,d)
 box(g,'#d7aa7b',0,.49,0,w+.21,1.3,d+.21)
 for(const s of sides){
  const f=anchor(0,0,0,s===1?0:180,g)
  const end=anchor(0,0,0,-90*s,g)
  for(let j=0;j<6;j++){
   const y=j*pitch+1.82
   glazing(end,0,y,w/2+.06,1.11,1.48,1)
   box(end,blue,0,y+.83,w/2+.26,1.66,.16,.71)
   for(let i=0;i<8;i++){
    const x=w*((i+.5)/8-.5),bay=i%4===0||i%4===3
    if(bay)box(f,'#f4e2c3',x,y-.59,d/2+.28,3.4,2.88,.81)
    glazing(f,x,y,d/2+(bay?.74:.06),bay?2.81:1.67,1.72,bay?3:2)
    if(bay)box(f,blue,x,y+.98,d/2+.63,3.56,.22,1.36,0,'body',0,8)
   }
  }
  for(let i=0;i<8;i++){
   const dw=d*(1-i/8)
   box(end,sun,0,h+i*.31,w/2-.19,dw,.39,.38)
  }
  box(f,tile,0,h+1.22,d/4+.27,w+1,.35,d/2+1.03,0,'body',0,16)
  box(f,'#ae4231',0,h, d/2+.7,w+1.03,.29,.28)
  for(const x of [-w/4,w/4]){
   box(f,'#e7c294',x,h+1.56,d*.29,3.57,1.61,3.04)
   glazing(f,x,h+1.91,d*.29+1.56,2.66,.67,2)
   box(f,tile,x,h+2.49,d*.29,4,.26,3.59,0,'body',0,7)
  }
 }
 box(g,deep,0,h+2.53,0,w+1.18,.32,.47)
}
function dining(part){
 // ZdrEUTUVSviRvpyy resolves the playing-field side: recessed ground
 // floor, three entrances and paired strips of pale stone on the upper floors.
 const g=anchor(0,0,0,180,frame(part)),w=part[2]*unit,d=part[3]*unit
 box(g,brick,0,1.44,-1.49,w,4.19,d-2.98)
 box(g,brick,0,8.19,0,w,9.32,d)
 parapet(g,w,d,12.85)
 box(g,brick,w*.19,13.82,-d*.21,7.66,2.1,5.07)
 box(g,light,w*.19,14.91,-d*.21,7.97,.23,5.37)
 const back=anchor(0,0,0,180,g)
 for(const y of [3.64,7.57,11.54])box(g,light,0,y,0,w+.18,.17,d+.12)
 for(const s of sides){
  box(g,brick,s*(w/2-2),1.76,d/2-1.48,4,3.53,3)
  const end=anchor(0,0,0,s*90,g)
  for(let j=0;j<3;j++)for(const x of [-7.8,0,7.8])glazing(end,x,1.76+3.92*j,w/2+.1,6.51,1.56,4)
 }
 for(let j=0;j<3;j++)for(let i=-3;i<=3;i++)glazing(back,i*5.56,1.79+j*3.92,d/2+.09,4.59,1.91,3)
 for(const x of [-11,0,11]){
  glazing(g,x,1.74,d/2-2.86,6.95,3.05,6)
  for(const s of sides)box(g,brick,x+s*4.71,1.73,d/2-.67,1.42,3.63,1.24)
 }
 for(let i=-2;i<=2;i++)for(let k=-1;k<=1;k++){
  const x=6.45*i+k*1.71,z=d/2+.11
  box(g,'#eedac2',x,7.65,z,1.25,9.09,.22)
  for(const y of [5.58,9.5])glazing(g,x,y,z+.16,1.31,2.22,2,'#8d8f88')
 }
}
// The westernmost of the three low wings faces Yuanxiang. Positive Z is
// the teaching-block side. Only this elevation has the roller shutters.
function hillShop(part){
 const g=frame(part),w=part[2]*unit,d=part[3]*unit,z=d/2,n=6,bay=w/n
 const back=anchor(0,0,0,180,g)
 box(g,brick,0,1.94,-.12,w,5.05,d-.24)
 box(g,'#866459',0,.17,0,w+.04,.36,d-.16)
 parapet(g,w,d,4.53)
 box(g,light,0,4.96,0,w+.27,.14,d+.28)
 box(g,roof,0,5.04,0,w-.62,.028,d-.62)
 for(const s of sides){
  const end=anchor(0,0,0,90*s,g)
  for(const dx of [-3.29,0,3.29])glazing(end,dx,2.22,w/2+.06,2.16,1.83,3)
  box(end,light,0,3.53,w/2+.04,d,.18,.19)
  box(end,deep,0,.26,w/2+.04,d,.37,.16)
 }
 for(let i=0;i<=n;i++){
  const x=(i-n/2)*(w-1.16)/n
  box(g,brick,x,2.24,z-.083,1.16,4.48,.57)
  box(g,deep,x,.23,z+.055,1.18,.36,.36)
  box(g,light,x,3.08,z+.145,1.24,.18,.25)
 }
 for(let i=0;i<n;i++){
  const x=(i+.5-n/2)*(w-1.16)/n,sw=bay-1.64
  glazing(back,x,2.14,z+.067,bay-2.05,2.08,4)
  glazing(g,x,3.62,z-.141,sw,.72,6)
  box(g,'#554d48',x,1.55,z-.125,sw+.26,2.94,.24)
  box(g,'#9a9e9f',x,1.54,z+.01,sw,2.83,.092)
  // Actual raised horizontal slats, metal tracks and a weighted bottom rail.
  for(let k=0;k<29;k++){
   box(g,k%3?'#c5c5be':'#c0c1bd',x,.214+.094*k,z+.066,sw-.09,.083,.045)
  }
  for(const s of sides){
   box(g,'#ddd8cc',x+s*(sw/2+.019),1.56,z+.056,.14,2.94,.16)
   box(g,'#615d59',x+s*.52,.67,z+.122,.42,.052,.051)
  }
  box(g,'#645f5a',x,.156,z+.07,sw,.108,.108)
  box(g,light,x,3.015,z+.062,sw+.28,.204,.36)
  box(g,'#b9ac98',x,.061,z+.105,sw+.26,.125,.37)
 }
 box(g,light,0,3.53,-z-.04,w,.18,.19)
 box(g,deep,0,4.19,z-.035,w,.38,.46)
 box(g,light,0,4.41,z+.18,w+.34,.17,1.04)
 box(g,'#852e23',0,4.18,z+.772,6.67,.97,.19)
 sign(g,'小卖部',0,4.18,z+.878,5.18,.81,'#fbe2a1','#852e23')
}
function classroom(part){
 const g=frame(part),w=part[2]*unit,d=part[3]*unit
 box(g,'#efe2b0',0,1.83,0,w,5.24,d)
 for(const s of sides){
  const f=anchor(0,0,0,s===1?0:180,g)
  for(let i=-3;i<=3;i++)glazing(f,i*w/7,2.45,d/2+.08,w/8.85,2.27,3)
  box(f,'#79bbaa',0,4.88,d/4,w+1.21,.25,d/2+1.55,0,'body',0,10)
  for(let i=-5;i<=5;i++)box(f,'#64a998',i*w/11,5.03,d/4,.095,.085,d/2+1.55,0,'body',0,10)
  const end=anchor(0,0,0,-s*90,g)
  for(let i=0;i<6;i++)box(end,'#efe2b0',0,4.47+i*.15,w/2-.12,d*(1-i/6),.2,.24)
  glazing(end,0,1.6,w/2+.1,2.16,2.98,2)
  box(end,'#548d87',0,3.43,w/2+.6,3.47,.21,1.39)
 }
 box(g,'#51998a',0,5.52,0,w+1.2,.22,.45)
}
export function upper(){
 const {xiang,gym,northres,staff,canteen,annex}=upperSite
 entrance(frame(xiang.parts[0]))
 wing(xiang.parts[1],-1)
 wing(xiang.parts[2],1)
 gymnasium(gym.parts[0])
 northres.parts.forEach(dorm)
 staff.parts.forEach(staffHouse)
 dining(canteen.parts[0])
 hillShop(upperSite.hillshop.parts[0])
 annex.parts.forEach(classroom)
 guideDetails()
}
