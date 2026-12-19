// 720yun blL1ahHq4zDxsAea (road facade), W4LLgcZGQut5S3kh and 458XlZb9sP7QLwU3 (opposite ends).
// Local +Z faces the promenade. Local -X points downhill towards the pool and the school gate.
import {box,round,shape,anchor,onMap,sign} from './shapes.js'
import {rad} from './places.js'

const red='#bd4a30', warm='#cf5939',white='#f8efdc',glass='#155061',steel='#617d85',silver='#d7e1e9',ash='#abb5b8'
function curtain(g,x,y,z,w,h,n,m){
 box(g,glass,x,y,z,w,h,.23,0,'windows')
 for(let j=0;j<=m;j++)box(g,steel,x,y+h*(j/m-.5),z+.17,w+.08,.102,.14)
 for(let i=0;i<=n;i++)box(g,steel,x+w*(i/n-.5),y,z+.17,.088,h,.15)
}
function arch(g,half,depth,y,rise,steps,color){
 // Piecewise tangent panels along a low, barrel-vaulted roof, capped with standing seams.
 const profile=x=>y+rise*(1-(x/half)**2)
 for(let i=0;i<steps;i++){
   const left=half*(2*i/steps-1),right=left+2*half/steps
   const mid=(left+right)*.5,avg=(profile(left)+profile(right))*.5
   const tilt=Math.atan2(profile(right)-profile(left),right-left)/rad
   box(g,color,mid,avg,0,Math.hypot(right-left,profile(right)-profile(left))+.055,.34,depth,0,'body',tilt)
   box(g,'#acb9c4',left,profile(left)+.17,0,.067,.093,depth+.03)
   for(const s of [-1,1])box(g,red,mid,(avg+y-1.2)/2,s*(depth/2-.27),right-left+.03,avg-y+1.21,.36)
 }
}
function shaft(g,x,z){
 const frame=anchor(x,0,z,0,g),w=9.6,d=9.05
 box(frame,red,0,13,0,w,27.4,d)
 box(frame,warm,0,26.35,0,w+.69,2.63,d+.72)
 box(frame,'#816b5a',0,27.71,0,w-.02,.15,d-.01)
 for(const s of [-1,1]){
  box(frame,white,0,27.91,(d/2+.16)*s,w+.86,.4,.34)
  box(frame,white,(w/2+.16)*s,27.91,0,.34,.4,d+.86)
 }
 for(const level of [6.9,12.2,18.35,25.76])box(frame,white,0,level,0,w+(level>25?.87:.22),.25,d+(level>25?.88:.21))
 for(const a of [z>0?0:180,x>0?-90:90]){
  const f=anchor(0,0,0,a,frame),l=(a%180===0?d:w)*.5
  for(const [y,h,wid] of [[4.07,5.5,3.2],[9.51,4.89,3.2],[15.1,5.46,3.46],[21.22,4.56,5.12]]){
    curtain(f,0,y,l+.13,wid,h,4,3)
    box(f,'#0d4b59',0,y+h*.5,l+.31,wid+.15,.35,.46)
  }
  for(let j=-1;j<=1;j++)box(f,white,0,13.47+j*.53,l+.39,3.5,.26,.24)
 }
}
function drum(g,x,r,h,base){
 const f=anchor(x,base,0,0,g)
 round(f,glass,0,h/2,0,r*2,h,r*2,'windows')
 for(let i=1;i<=9;i++)round(f,'#a5b9b5',0,i*h/10,0,r*2+.16,.116)
 for(let i=0;i<26;i++)box(anchor(0,0,0,i*360/26,f),steel,0,h/2,r,.09,h,.12)
 // Sloping metal cap, with vertical cladding cut to meet the oblique top.
 const angle=x>0?14:-14
 for(let i=0;i<36;i++){
  const t=i*10,extra=2.2+r*Math.cos(t*rad)*Math.tan(angle*rad)
  box(anchor(0,0,0,t,f),silver,r,h+extra/2-.08,0,.27,extra+.2,2*Math.PI*r/36+.04)
 }
 shape(f,'cylinder','#edf3f6',0,h+2.22,0,r*2.13,.44,r*2.08,0,'body',angle)
 for(let i=-3;i<=3;i++){
   const tx=i*r*.26
   box(f,'#a9b4be',tx,h+2.48+tx*Math.tan(angle*rad),0,.068,.07,2*Math.sqrt(r*r-tx*tx),0,'body',angle)
 }
}
function lowWing(g,x,w,depth,h,base){
 const f=anchor(x,base,0,0,g)
 box(f,red,0,h*.5-1.4,0,w,h+2.8,depth)
 box(f,ash,0,h+.12,0,w+.21,.32,depth+.75)
 for(const s of [-1,1]){
   const a=anchor(0,0,0,s>0?0:180,f)
   for(let j=0;j<2;j++){
    const y=(j+.55)*h/2
    curtain(a,0,y,depth/2+.17,w-1.5,h*.27,Math.round(w/1.55),3)
    for(let i=-1;i<=1;i++)box(a,red,i*w*.255,y,depth/2+.42,.46,h*.34,.84)
    box(a,white,0,y+h*.172,depth/2+.24,w,.23,.55)
   }
   box(a,red,0,h+.35,depth/2,w+.18,.7,.41)
   const end=anchor(0,0,0,s*90,f)
   for(let j=0;j<2;j++)curtain(end,0,(j+.55)*h/2,w/2+.13,depth-2.5,h*.26,24,3)
 }
}
export function yuanhang(){
 const g=onMap(356,1421,-77)
 // The adjoining pool and the two low terraces share the longitudinal axis of the auditorium.
 lowWing(g,-38.3,25.2,42.2,12,-.86)
 lowWing(g,37.3,23.2,42.2,12,.76)
 lowWing(g,-69.1,36.8,41,9.1,-2)
 const pool=anchor(-69.1,-2,0,0,g)
 arch(pool,13.8,31.7,9.52,1.5,22,'#c1cbd0')
 for(const x of [-13.8,13.8])for(let i=-5;i<=5;i++){
   box(pool,'#d4dcdd',x,9.94,i*2.86,1.9,1.3,1.62)
   round(pool,'#7c8e96',x,10.61,i*2.86,1.08,.08)
 }
 drum(g,-50,6.55,14.6,-1.26);drum(g,48.7,6.5,14.5,.87);drum(g,-87.1,5.35,12.7,-2.12)
 const lobby=anchor(-93,0,0,90,g)
 box(lobby,'#407f85',0,1.13,0,36,7.5,5.9,0,'windows')
 box(lobby,'#5a7080',0,5.4,0,37,1.3,6.3)
 for(let i=-9;i<=9;i++)box(lobby,'#b5c2c1',i*1.96,1.08,3.06,.14,7.35,.23)
 sign(lobby,'恒温游泳馆',0,5.48,3.24,14.8,1.18)
 // Recessed central hall and four red corner stair towers.
 box(g,'#aa452b',0,9.8,0,51.5,22.3,40.7)
 box(g,red,0,20.4,0,36.5,4.4,38.75)
 arch(g,18.2,38.9,22.35,3.1,48,'#e0e9f0')
 for(const s of [-1,1]){
   for(const j of [-1,1])shaft(g,21.67*s,17.44*j)
   const end=anchor(0,0,0,90*s,g)
   for(let j=0;j<3;j++)curtain(end,0,4.96+j*4.1,25.84,24,2.65,14,2)
   for(let i=-4;i<=4;i++){
     curtain(end,i*2.64,17.5,25.89,1.36,2.76,1,2)
     box(end,white,i*2.64,19.93,25.99,1.16,1.21,.28)
   }
   box(end,white,0,19.02,25.94,26,.18,.24)
 }
 for(const s of [-1,1]){
   const facade=anchor(0,0,0,s===1?0:180,g)
   box(facade,red,0,19,21.05,35,3.33,1.02)
   box(facade,white,0,18.87,21.63,35.1,.18,.14)
   for(let i=-10;i<=10;i++){
    const x=i*1.58
    box(facade,white,x,19.86,21.62,.92,.98,.19)
    box(facade,'#d0bdae',x,19.86,21.73,.62,.65,.09)
    box(facade,'#c7c6ac',x,16.75,20.49,1.05,2.54,.21)
    curtain(facade,x,16.75,20.66,.86,2.37,1,3)
   }
   curtain(facade,0,10.42,20.52,33.71,5.54,20,8)
   for(let i=-4;i<=4;i++)round(facade,red,3.36*i,10.47,21.04,.61,5.68)
   box(facade,white,0,13.37,20.91,34.3,.21,.58)
   curtain(facade,0,4.25,20.53,33,5.8,20,3)
 }
 sign(g,'远　航　楼',0,14.33,20.99,11.7,1.67,'#ffd571','#b6452c')
 for(const s of [-1,1]){
  const f=anchor(s*18,0,23,0,g)
  box(f,red,0,2.96,0,16,8.3,5)
  curtain(f,0,3.5,2.64,14.42,4.89,9,2)
  const c=anchor(-s*8.12,0,1.06,-s*39,f)
  box(c,red,0,3.9,0,5,6.66,3.75)
  curtain(c,0,3.86,2.04,4.63,4.15,3,2)
  for(let k=0;k<3;k++)box(f,'#aab1b4',0,7.29+k*.26,2.45,16,.115,.11)
  round(g,red,s*3.69,4.25,24.16,.83,6.39)
  round(g,white,s*3.69,1.56,24.16,1.02,.59)
 }
 // The entrance canopy bows out over the recessed portico.
 for(let i=-19;i<=19;i++){
  const p=i*.86,depth=2.87+2.5*Math.cos(p*Math.PI/36)**2
  box(g,'#b8b9b5',p,7.63,20.44+depth*.5,.89,.49,depth)
  box(g,white,p,7.73,20.53+depth,.94,.25,.27,Math.sin(p*Math.PI/18)*-12)
  box(g,red,p,7.37,20.51+depth,.94,.34,.29,Math.sin(p*Math.PI/18)*-12)
 }
 box(g,'#bf8c79',0,.04,24,24.3,2.19,7.64)
 for(let j=0;j<8;j++){
  // Continuous plinth on the falling grade along the avenue.
  const h=1.16-j*.16,base=-1.12
  box(g,'#ba8975',0,(h+base)/2,27.99+j*.41,24.3,h-base,.41)
  for(const s of [-1,1])box(g,'#53626a',s*3.73,1.17-j*.16,27.99+j*.41,.31,.036,.47)
 }
 for(const x of [-10,-3.73,3.73,10]){
   round(g,'#92513b',x,1.57,26.84,1.25,.8)
   shape(g,'shrub','#5b9647',x,2.27,26.84,1.72,1.39,1.72,0,'leaves')
 }
}
