// Cross-checks: BV1cM411V7QK, the gym crossing, uphill retaining bank
// and switchback. Tree spacing, barrier lengths and sign offsets inferred.
import {anchor,shape,box,round,texture,plane} from './shapes.js'
import {rad} from './places.js'

export function shadeTree(g,x,y,z,i=0,k=1){
 const f=anchor(x,y,z,37*i,g)
 const trunk=.24*k
 round(f,'#ede8d8',0,.2,0,trunk,1.94)
 round(f,'#6f543d',0,2.24,0,trunk,2.17)
 for(const s of [-1,1]){
  box(f,'#6c5238',s*.52,3.05,0,.157,1.82,.16,0,'leaves',-s*36)
  shape(f,'shrub',s>0?'#44824a':'#619743',s*k,4.28,-.15,2.95*k,2.47*k,3.22*k,0,'leaves',s*13)
 }
 shape(f,'shrub',i%3?'#578b3d':'#497e4b',0,5.15,.56,3.27*k,2.65*k,3.63*k,0,'leaves',11)
}
export function flower(g,x,y,z,i){
 shape(g,'shrub',i%4?'#588445':'#6e9844',x,y+.33,z,1.22,.69,.86,0,'leaves')
 if(i%3!==2)shape(g,'shrub',i%2?'#aa4e46':'#be6048',x,y+.52,z,.72,.31,.57,0,'leaves')
}
export function lamp(g,x,y,z){
 const f=anchor(x,y,z,0,g)
 round(f,'#b7c0c2',0,2.62,0,.113,5.52)
 for(const s of [-1,1]){
  box(f,'#c1c5c5',s*.43,5.44,0,1.06,.075,.08,0,'body',s*19)
  box(f,'#537993',s*1.08,5.65,0,.78,.124,.268)
  box(f,'#efecdb',s*1.08,5.58,0,.71,.055,.22)
 }
}
const graphics=new Map()
export function warning(g,x,y,z,bend=false){
 const frame=anchor(x,y,z,90,g)
 round(frame,'#c6cbd0',0,1.49,0,.081,3.07)
 box(frame,'#c4c8cb',0,2.47,0,1.02,1.16,.072)
 if(!graphics.has(bend))graphics.set(bend,texture(240,276,c=>{
  c.fillStyle='#eeeee6';c.fillRect(0,0,240,276)
  c.beginPath();c.moveTo(120,16);c.lineTo(222,188);c.lineTo(18,188);c.closePath()
  c.fillStyle='#f4cb24';c.fill();c.lineWidth=12;c.strokeStyle='#242629';c.stroke()
  c.beginPath()
  if(bend){c.moveTo(120,162);c.lineTo(120,132);c.lineTo(92,110);c.lineTo(135,81)}
  else{
   c.arc(118,83,10,0,2*Math.PI);c.fill()
   c.moveTo(115,99);c.lineTo(113,131);c.lineTo(89,160)
   c.moveTo(113,126);c.lineTo(144,158)
   c.moveTo(89,120);c.lineTo(111,103);c.lineTo(145,123)
  }
  c.stroke()
  c.fillStyle='#f3c725';c.fillRect(8,204,224,64)
  c.fillStyle='#262724';c.font='bold 42px Microsoft YaHei';c.textAlign='center'
  c.fillText(bend?'急弯慢行':'注意行人',120,253)
 }))
 plane(frame,graphics.get(bend),0,2.47,.04,1.02,1.16)
}
// Blue, red and yellow tyre planters back the outside of the lower bend.
// The gap to the foot of the narrow stairs is left unobstructed.
export function tyreBend(g,a,b,r){
 const n=Math.floor((b-a)*r/.606)
 const p=(i,R)=>[R*Math.cos(a+(b-a)*i/n),R*Math.sin(a+(b-a)*i/n)]
 for(let i=0;i<n;i++){
  const [x,z]=p(i+.5,r),tint=['#ba4939','#e9c635','#4063ad'][i%3]
  round(g,'#6c655b',x,-.19,z,.54,.83)
  for(let j=0;j<4;j++)round(g,tint,x,.306+j*.201,z,.59,.194)
  shape(g,'shrub',i%4?'#427643':'#629446',x,1.15,z,.88,.566,.88,0,'leaves')
  for(let j=0;j<3;j++){
   const [u,v]=p(i+j/3,r+.32)
   round(g,'#ebebdc',u,1.07,v,.035,2.19)
  }
  const [u,v]=p(i+.5,r+.32)
  box(g,'#edece0',u,1.992,v,(r+.32)*(b-a)/n+.015,.062,.064,90+(a+(b-a)*(i+.5)/n)/rad)
 }
 const [x,z]=p(n*.67,r+.39)
 round(g,'#bbbab1',x,1.23,z,.078,3.26)
 const mirror=anchor(x,2.8,z,110,g)
 shape(mirror,'cylinder','#c96435',0,0,0,.78,.13,.78,0,'body',0,90)
 shape(mirror,'ball','#adc3c9',0,0,.064,.692,.692,.156)
}
