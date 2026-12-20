import {handheld} from './render-budget.js'
import {hillSigns} from './hill-signs.js'
import {shadeTree,warning} from './hill-verges.js'
import {gymAngle} from './gym-route.js'
import {lowerLevel} from './gym-access.js'
import {switchbacks} from './switchbacks.js'
import * as T from 'three'
import {narrowStairs} from './shortcut.js'
import {allowSection} from './deck.js'
import {unit,X,Z,places,rad} from './places.js'
import {elevation,bends,roadLegs,stairs,RISE,BASE,nearest,cross,shortcut,crossing as landingAt} from './hill.js'
import {root,box,shape,round,onMap,anchor,random,pick,tree,row,hedge,texture} from './shapes.js'
const outline=[[55,138],[575,3],[700,170],[655,445],[800,503],[762,637],[640,632],[625,742],[476,768],[600,973],[696,1001],[858,1442],[814,1804],[755,1898],[567,1913],[525,2050],[93,2050],[160,1872],[245,1466],[302,1264],[243,1025],[103,743],[160,657],[110,539],[145,457],[48,287],[108,243]]
const avenue=[[-850,15],[-440,322],[55,707],[122,842],[221,1115],[243,1253],[164,1600],[109,1836],[-95,2190],[-446,2673]]
function paint(c,w,h){
 c.scale(w/2080,h/2660);c.translate(608,305)
 c.lineCap='round';c.lineJoin='round'
 function path(pts){c.beginPath();pts.forEach(([u,v],i)=>i?c.lineTo(u,v):c.moveTo(u,v))}
 function band(pts,width,color){path(pts);c.lineWidth=width;c.strokeStyle=color;c.stroke()}
 function area(pts,color){path(pts);c.closePath();c.fillStyle=color;c.fill()}
 function rect(x,y,W,H,a,color){c.save();c.translate(x,y);c.rotate(a*rad);c.fillStyle=color;c.fillRect(-W/2,-H/2,W,H);c.restore()}
 c.fillStyle='#dceaf5';c.fillRect(-608,-305,2080,2660)
 for(let x=-580;x<1510;x+=184){
   band([[x,-389],[x-155,565],[x+60,1212],[x-76,2369]],12,'#f7fafb')
 }
 for(let y=-200;y<2410;y+=195)band([[-650,y+100],[539,y-76],[1599,y+199]],18,'#f9fbfc')
 for(let i=0;i<60;i++){
   const y=626+i*18
   const edge=y<1025?568+Math.max(0,(850-y)*.24):620+Math.min(225,(y-1025)*.47)
   const pct=Math.min(1,i/11,(60-i)/12)
   band([[edge+135,y],[edge+220,y]],110*pct,'#b4ce99')
 }
 const outer=[[261,-161],[690,-8],[852,190],[1031,622],[951,897],[1225,1453],[1082,1922],[745,2012],[282,2162],[-236,2229]]
 for(const pts of [outer,avenue]){
  band(pts,71,'#fdfefe');band(pts,56,'#c0d2d9');band(pts,3,'#eff6f6')
  c.setLineDash([10,8])
  for(const s of [-1,1])band(pts.map(([x,y])=>[x+s*14,y]),1.3,'#fbfefa')
  c.setLineDash([])
 }
 band([...outline,outline[0]],17,'#f9fcfd');area(outline,'#accc80')
 for(let i=0;i<30000;i++){
   const x=random()*855,y=random()*2060
   if(!inside(x,y))continue
   rect(x,y,1+random()*6,1+random()*4,random()*100,pick(['#709f4814','#fffdbb28']))
 }
 area([[165,1708],[242,1284],[311,1288],[441,1323],[383,1645],[359,1838],[194,1886]],'#e5e2ce')
 area([[539,1146],[605,1103],[665,1112],[697,1183],[603,1181],[569,1170]],'#e8dac6')
 band([[578,1135],[624,1154],[655,1227],[673,1272],[640,1311]],11,'#eee1c8')
 area([[400,1530],[476,1334],[687,1380],[742,1524],[679,1824],[637,1887],[491,1887],[381,1818]],'#e9e4d2')
 rect(522,1715,226,373,13,'#f6eddb')
 rect(450,169,372,194,-14,'#e8e5d5')
 area([[85,260],[259,220],[330,297],[356,304],[385,422],[145,482],[58,287]],'#dcd9c7')
 for(const p of places)for(const [x,y,l,d,a] of p.parts){
   rect(x,y,l+13,d+17,a,'#ebe2d2')
   c.save();c.shadowColor='#35433b66';c.shadowBlur=17;c.shadowOffsetX=6;c.shadowOffsetY=-4
   rect(x,y,l+1,d+3,a,'#8e977c');c.restore()
 }
 for(const j of roadLegs)band([bends[j],bends[j+1]],23,'#83a952')
 // Brick and concrete shoulders around the lowered rear gate.
 area([[106,714],[166,666],[218,696],[207,760],[133,765]],'#a5c678')
 rect(117,738,64,18,64,'#d0c6b7')
 band([[117,738],[167.8,713.2],[212,688.6]],19,'#bfb6a9')
 band(stairs,34,'#e6d7bf')
 rect(495,308,94,72,-14,'#eae7d8')

}
function inside(x,y){
 let hit=false
 for(let i=0,j=outline.length-1;i<outline.length;j=i++){
   const [a,b]=outline[i],[c,d]=outline[j]
   if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit
 }
 return hit
}
function ground(){
 const map=handheld?texture(1560,1995,paint):texture(3120,3990,paint)
 const geo=new T.PlaneGeometry(2080*unit,2660*unit,300,406)
 geo.rotateX(-Math.PI/2)
 const pts=geo.attributes.position
 for(let i=0;i<pts.count;i++)pts.setY(i,elevation(pts.getX(i)/unit+432,pts.getZ(i)/unit+1025,true))
 geo.computeVertexNormals()
 const surface=new T.Mesh(geo,new T.MeshLambertMaterial({map}))
 surface.userData.campusGround=true
 allowSection(surface.material);surface.receiveShadow=true;root.add(surface)
 box(null,'#e1edf1',0,-9,0,7000,1,7000,0,'back')
 for(let y=-500;y<=2700;y+=97)for(let x=-1040;x<1860;x+=103){
   const a=x+random()*33,b=y+random()*31
   if(a>-43&&a<896&&b>-62&&b<2090&&(inside(a,b)||outline.some((p,i)=>nearest(a,b,p,outline[(i+1)%outline.length])[1]<124)))continue
   if(avenue.slice(1).some((p,i)=>nearest(a,b,p,avenue[i])[1]<81))continue
   if(a>95&&a<(b>610&&b<1760?1170:884)&&b>-130&&b<2100)continue
   const w=random()*21+12,d=random()*17+9,h=3+random()*20,rot=pick([12,12,12,-9])
   const f=onMap(a,b,rot)
   box(f,'#cbdce3',2,-1,-2,w+4,2.2,d+5,0,'back')
   box(f,pick(['#eef6f8','#f4fafc','#eaf3f6']),0,h/2-1,0,w,h+2,d,0,'back')
   if(random()<.5)box(f,'#ecf5f7',0,h,0,w*.72,2,d*.78,0,'back')
 }
}
function forests(){
 for(const [x,y,u,v,g,s=1,k='normal'] of [
 [92,185,115,230,13],
 [642,590,738,616,14,.78],
 [164,613,214,647,15],[123,711,158,678,12,1.03],
 [287,1138,289,1246,15],
 [241,1633,300,1350,13,1.06,'fir'],[224,1633,282,1350,16,1.17],
 
 [839,1488,781,1812,12,1.26],[806,1554,774,1778,13,1.08],[597,1033,675,1014,15,1],
 [685,1028,834,1453,14,.95,'fir']
 ])row(x,y,u,v,g,s,k)
 row(367,1632,394,1524,14,1.08)




 for(let i=0;i<235;i++){
   const v=1040+random()*745
   const u=(v<1380?723+.33*(v-1040):829-.072*(v-1380))+random()*107
   tree(u,v,.93+random()*.74,pick(['fir','normal','normal']))
 }
 for(let i=0;i<1270;i++){
   const v=576+random()*1175
   const edge=v<1025?568+Math.max(0,(850-v)*.24):620+Math.min(225,(v-1025)*.47)
   const x=edge+81+random()*204
   if(v<678&&x<804||v>1240&&x<842||v<1020&&x<623)continue
   tree(x,v,.73+random()*1.38,pick(['normal','normal','fir']))
 }
 for(let i=0;i<1300;i++){
   const u=random()*768+30,v=random()*448+294
   if(v>663&&u>155&&u<359)continue
   if(shortcut.slice(1).some((b,j)=>nearest(u,v,shortcut[j],b)[1]<10.7))continue
   if(!inside(u,v)||v<472||v>708||Math.abs(u-208)<74&&Math.abs(v-554)<70||v-.25*(u-375)<518)continue
   if(nearest(u,v,...cross)[1]<19||nearest(u,v,...stairs)[1]<24||roadLegs.some(j=>nearest(u,v,bends[j],bends[j+1])[1]<19))continue
   if(random()<.55)tree(u,v,.6+random()*.74,pick(['fir','normal','normal','normal','gold']))
 }
 for(const [u,v,rx,ry,n] of [[660,709,22,33,11],[153,507,17,20,11],[279,1325,20,26,12]]){
   for(let i=0;i<n;i++)tree(u+(random()-.5)*rx*2,v+(random()-.5)*ry*2,.77+random()*.52)
 }
 // Leave a gap for the pool lobby walk on the slope.
 hedge(274,1639,294,1644.68)
 hedge(313,1650.07,355,1662)

}
// The ascent in the graduation Vlog has a planted median with trees,
// clipped edge beds and a low stone curb. Plant heights follow the landings.
function paths(){
 switchbacks()
 hillSigns()
 const [[x,z],[x2,z2]]=stairs,l=Math.hypot(x2-x,z2-z)*unit
 const g=anchor(X(x),BASE,Z(z),Math.atan2(z2-z,x2-x)/rad)
 // Run from the gym road to the junction at the end of the lower switchback.
 const [[cu,cv],[du,dv]]=cross,axis=Math.atan2(dv-cv,du-cu),len=Math.hypot(du-cu,dv-cv)*unit
 const c=anchor(X(cu),BASE+RISE/2,Z(cv),axis/rad)
 const crossing=(x+(x2-x)*landingAt.centre-cu)*unit/Math.cos(axis)
 box(c,'#b4a28f',len/2,-1.74,0,len,4.11,8.41)
 // Keep the structural slab below the asphalt and inside its two side faces.
 box(c,'#93999b',len/2,.38,0,len,.19,8.06)
 // Keep the zebra and solid centre line flush with the carriageway.
 for(const s of [-1,1])box(c,'#f9f6e9',(len-4.7)/2,.509,s*3.86,len-4.7,.014,.17)
 for(const [a,b] of [[0,crossing-6.65],[crossing+6.65,len]]){
  box(c,'#e2ca8c',(a+b)/2,.509,0,b-a,.014,.13)
 }
 for(let i=-5;i<=5;i++)box(c,'#f8f7ef',crossing+i,.509,0,.57,.014,7.08)
 warning(c,crossing-9.25,.5,4.38)
 for(const s of [-1,1]){
  for(let i=0;i<6;i++){
   const d=4.2+i*8.86
   if(Math.abs(d-crossing)>10.2)shadeTree(c,d,.15,s*5.87,i,1.35)
  }
 }
 // A flush, skew crossing between the two staircase banks. Leave a
 // full-width landing beyond the diagonal edges of the carriageway.
 // Carry each riser below both edges of the triangulated bank. The steepest
 // exposed shoulder is over 2.3 m below the tread near the crossing.
 const footing=3.25
 box(g,'#d6c5ab',l*landingAt.centre,RISE/2+.48-footing/2,0,l*(landingAt.hi-landingAt.lo),footing,13.13)
 for(let i=0;i<12;i++){
   const upper=i>=6
   const run=l*(upper?1-landingAt.hi:landingAt.lo)/6,landing=upper?.95:1.22
   const ds=(run-landing)/16,dh=(RISE/2+(upper?-.21:.21))/96
   const start=(upper?l*landingAt.hi:0)+run*(i%6),y=(upper?RISE/2+.21:0)+(i%6)*dh*16
   const toe=i===0?.015:0
   box(g,'#e2c5a0',start+(landing-toe)/2,y+.27-footing/2,0,landing+toe,footing,13)
   for(let j=0;j<16;j++){
     const offset=start+landing+(j+.5)*ds
     const top=y+dh*(j+1)+.27
     box(g,j%2?'#ded4c2':'#e7dac6',offset,top-footing/2,0,ds,footing,13)
     box(g,'#f8f1df',offset-ds/2+.035,top-.009,0,.074,.026,12.38)
   }
   // Use the actual rest platforms and flight endpoints for the parapets
   // and rails. The previous diagonal cut straight through every landing.
   const Y=y+.27, rise=16*dh
   if(upper){
    const at=start+landing/2
    if(i%2===0)shadeTree(g,at,Y+.68,0,i,.97)
    shadeTree(g,at,Y+.43,i%2?7.38:-7.38,i+9,1.19)
   }
   for(const [from,length,climb] of [[start,landing,0],[start+landing,run-landing,rise]]){
    const angle=Math.atan2(climb,length)/rad,L=Math.hypot(length,climb)
    const strip=(shade,z,h,w,t,layer='body')=>box(g,shade,from+length/2,Y+climb/2+h,z,L+.022,t,w,0,layer,angle)
    if(upper){
     strip('#c8b89e',0,-.13,2.75,1.43)
     strip('#639343',0,.66,2.44,.55,'leaves')
     for(const s of [-1,1]){
      strip('#f5e5d0',s*1.28,.59,.21,.12)
      strip('#b4a890',s*7.22,-1.29,1.52,3.13)
      strip(i%3?'#588a40':'#507f39',s*7.23,.43,1.54,.55,'leaves')
      for(let k=.45;k<length;k+=.81){
       const h=Y+k*climb/length
       const green=(i+Math.floor(k))%5===0?'#865449':'#67983e'
       shape(g,'shrub',green,from+k,h+.69,s*7.11,1.13,.64,1.02,0,'leaves')
      }
     }
    }
    for(const s of upper?[-1,1]:[-1,0,1]){
     const z=s*6.26
     strip('#c2b195',z,-.28,s?.47:.31,1.09)
     strip('#f1e6d1',z,.307,s?.49:.33,.106)
     if(upper)continue
     strip('#766550',z,1.124,.106,.093)
     strip('#9d927d',z,.722,.059,.053)
     const posts=Math.ceil(length/1.87)
     for(let j=0;j<=posts;j++){
      if(j===posts&&from+length<start+run-.01)continue
      box(g,'#7e7363',from+length*j/posts,Y+climb*j/posts+.714,z,.082,.824,.082)
     }
    }
   }
 }
 // A shorter flight interrupts the gently rising entrance promenade.
 const artsRun=2.25*unit
 for(let i=0;i<16;i++){
   const v=1324-2.25*(i+.5),q=anchor(X(462),elevation(462,v-1.125)+.079,Z(v))
   box(q,'#e0d4bc',0,-.675,0,14,1.35,artsRun)
   box(q,'#f9efdc',0,-.009,artsRun/2-.065,14,.032,.13)
   for(const s of [-1,1]){
    box(q,'#eadac5',s*6.89,-.32,0,.39,1.74,artsRun)
    box(q,'#866245',s*6.89,1.18,0,.14,.16,1.11,0,'body',0,8.2)
    if(i%3===0)box(q,'#866245',s*6.89,.76,0,.15,.88,.15)
   }
 }
 // Both endpoints are finished surfaces. The terrain already includes
 // the rise to Fenghua, so adding another per-step offset made a drop.
 const low=elevation(439,1133)+.079,high=BASE+.09
 const tread=(9.5*2.7*unit+.635)/10
 for(let i=0;i<10;i++){
   const q=anchor(X(439),low+(high-low)*(i+1)/10,Z(1133)-(i+.5)*tread)
   box(q,i%2?'#dad6cd':'#e2ded6',0,-.675,0,15,1.35,tread)
   box(q,'#67666a',0,-.012,0,.8,.032,tread-.004)
   for(const s of [-1,1])box(q,'#b8b0a3',s*3.95,-.008,tread/2-.063,7.1,.026,.075)
 }
 // A buried landing closes both cheeks under the top paving.
 box(g,'#d6c5ab',l+.75,RISE+.204-footing/2,0,1.5,footing,13)
 for(const s of [-1,1]){
   round(g,'#e3dfcd',l,RISE+2.36,s*7.33,1.1,4.8)
   round(g,'#fdf3db',l,RISE+4.82,s*7.33,1.76,.57)
 }
 const gym=anchor(X(207),lowerLevel,Z(554),gymAngle)
 box(gym,'#b5a18b',0,-2.8,2.225,43.6,5.5,38.65)
 box(gym,'#dfd8c2',0,-.11,2.225,43.6,.22,38.65)
 // Open the forecourt over the full width of the new road.
 for(const [x,w] of [[-9.59,24.2],[18.65,6.04]]){
  box(gym,'#dbcfb9',x,.146,20.94,w,.32,1.16)
  box(gym,'#7da447',x,.51,20.94,w-.09,.44,1.01,0,'leaves')
 }
 for(let k=-10;k<=10;k++)box(gym,'#c7b9aa',k*1.97,.001,18.59,.032,.007,5.72)
 for(let k=0;k<5;k++)box(gym,'#c7b9aa',0,.001,16.39+k*1.14,43.23,.007,.032)
}
export function landscape(){ground();forests();paths();narrowStairs()}
