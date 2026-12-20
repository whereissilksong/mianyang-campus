import {anchor,box,plane,texture,shape} from './shapes.js'
import {X,Z} from './places.js'
import {fromCourt} from './residence-layout.js'

// Lettering on open metal frames. Only the legible lines are represented.
// Footage BV1cM411V7QK around 04:30, guide and panorama 3Svcw9iYI1t8SUjV.
function letters(g,text,width,height,y,color){
 const map=texture(1536,236,(c,w,h)=>{
  c.font='bold 183px KaiTi, STKaiti, serif'
  c.textBaseline='middle';c.textAlign='center'
  for(let i=0;i<text.length;i++){
   const x=(i+.5)*w/text.length
   c.fillStyle='#6a2420';c.fillText(text[i],x+3,h*.551,w/text.length)
   c.fillStyle=color;c.fillText(text[i],x,h*.521,w/text.length)
  }
 })
 plane(g,map,0,y,.11,width,height)
 for(const k of [-1,0,1])box(g,'#455353',0,y+.342*k*height,0,width,.038,.044)
 for(let i=0;i<=text.length;i++)box(g,'#455353',(i/text.length-.5)*width,(y+.37*height)/2,0,.043,y+.37*height,.055)
}
export function hillSigns(){
 const g=anchor(X(332),14.93,Z(688.1),-3.4)
 box(g,'#af9d87',0,-2.64,-.14,13.36,5.98,3.06)
 box(g,'#e2d8c6',0,.355,1.36,13.51,.135,.22)
 box(g,'#5d8a46',0,.447,-.04,13.26,.254,2.68,0,'leaves')
 letters(g,'人生难得几回搏',12.2,2.05,2.17,'#df392d')
 for(let i=0;i<28;i++){
  const x=(i-13.5)*.468
  shape(g,'shrub',i%3?'#bc435f':'#e1677a',x,.629,.97,.72,.386,.83,18*i,'leaves')
  shape(g,'shrub','#446f36',x,.788,-.85,1.06,.913,.92,35*i,'leaves')
 }
 const [u,v]=fromCourt(11.21,-67.4)
 const a=anchor(X(u),10.49,Z(v),73)
 box(a,'#c3b9a9',0,.35,0,11.94,.93,1.72)
 box(a,'#587e43',0,.844,0,11.91,.27,1.69,0,'leaves')
 for(let i=0;i<11;i++)shape(a,'shrub',i%3?'#44754a':'#618d40',i*1.058-5.29,1.953,-.489,1.83,3.03,1.526,26*i,'leaves')
 for(const [x,name] of [[-2.95,'励志飞行'],[2.95,'献身国防']]){
  letters(anchor(x,.8,.796,0,a),name,5.23,1.26,1.544,'#dc302b')
 }
}
