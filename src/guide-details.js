// In the second field's frame, one horizontal unit is one guide pixel.
// 720yun xzLtU8RXEW9g7guz shows the round tree pits, patterned paving,
// benches and trimmed gardens. The boundaries and bay count are estimates.
import {localHill} from './hill.js'
import {anchor,onMap,box,shape,round,texture,plane} from './shapes.js'

const frame=(l,c)=>onMap(...localHill(l,c),-14)
const stone='#d6c8b5',cream='#f4eedc'
const greens=['#52874a','#70a345','#92b544','#3e824f','#7eab4d']

function parking(){
 const g=frame(-307,-114)
 const pitch=2.58
 // Ten bays parallel to the wall. The apron overlaps the outer lane
 // edging but never projects into the neighbouring refectory.
 box(g,'#949c9f',0,-.076,-.61,26.72,.36,6.74)
 box(g,cream,0,.111,2.6,25.8,.014,.085)
 box(g,stone,0,.14,2.82,26.72,.28,.23)
 for(let i=-5;i<=5;i++)box(g,cream,i*pitch,.111,0,.082,.014,5.17)
 for(let i=0;i<10;i++){
  const x=(i-4.5)*pitch
  for(const side of [-1,1])box(g,'#495059',x+side*.69,.166,2.06,.56,.124,.17)
  const color=['#f8f4e8',null,'#46718b','#e5e6e7',null,null,'#b84e3b',null,'#f7f6ef','#385267'][i]
  if(!color)continue
  const f=anchor(x,.105,-.2,0,g)
  box(f,color,0,.637,0,1.83,.75,4.27)
  box(f,'#384f5d',0,1.197,.18,1.72,.51,2.58)
  box(f,color,0,1.48,.18,1.69,.102,2.27)
  for(const s of [-1,1]){
   box(f,'#f7eec9',s*.66,.711,-2.14,.426,.17,.04)
   box(f,'#9c3027',s*.67,.76,2.14,.37,.17,.041)
   for(const t of [-1,1])shape(f,'cylinder','#333743',s*.866,.31,t*1.36,.621,.218,.621,0,'body',90)
  }
 }
}
function tree(g,h,c){
 round(g,'#795d42',0,h*.25,0,.265,h*.5)
 round(g,'#eee6d8',0,.73,0,.286,1.45)
 shape(g,'crown',c,0,h*.7,0,h*.68,h*.64,h*.66,0,'leaves')
 shape(g,'shrub',c,-h*.23,h*.62,h*.14,h*.49,h*.48,h*.49,28,'leaves',21)
 shape(g,'shrub',c,h*.21,h*.61,-h*.12,h*.42,h*.43,h*.46,32,'leaves',19)
}
function bench(g){
 for(const x of [-.76,.76])box(g,'#716c63',x,.29,0,.16,.58,.48)
 for(const z of [-.196,0,.196])box(g,'#b36943',0,.567,z,2.12,.085,.18)
}
function mosaic(){
 return texture(512,512,c=>{
  c.beginPath();c.arc(256,256,254,0,Math.PI*2);c.clip()
  c.fillStyle='#f4ebdf';c.fillRect(0,0,512,512)
  for(let i=0;i<31;i++)for(let j=0;j<31;j++){
   const n=(i*331+j*307+i*j*79)%109
   c.fillStyle=['#b7967e','#829091','#e7d6bd','#d0bfa6','#adc0ba','#dbd2c4'][n%6]
   c.beginPath()
   c.moveTo(i*17+1,j*17+1)
   c.lineTo(i*17+15,j*17+2)
   c.lineTo(i*17+16,j*17+12+n%4)
   c.lineTo(i*17+4,j*17+16)
   c.closePath();c.fill()
  }
 })
}
function treeCourt(g,map){
 round(g,stone,0,-.037,0,6.92,.282)
 plane(g,map,0,.116,0,6.82,6.82,0,true)
 round(g,'#b5a791',0,.216,0,2.67,.24)
 round(g,cream,0,.362,0,2.72,.082)
 round(g,'#80a351',0,.4,0,2.36,.04)
 tree(g,6.38,greens[3])
}
export function guideDetails(){
 parking()
 const map=mosaic()
 treeCourt(frame(67,133),map)
 treeCourt(frame(20,221),map)
 for(const [l,c,a] of [[60,133,90],[72,138,-41],[14,225,57],[26,225,-56],[20,267,12]]){
  bench(anchor(0,0,0,a,frame(l,c)))
 }
 // Keep the crowns and clipped shrubs on the verges. In particular the
 // first garden's western edge stops short of the basketball sidelines.
 const grove=[[59,108],[72,115],[59,123],[71,146],[57,157],[58,166],
  [7,233],[38,208],[37,231],[32,239],[24,245],[3,251],[27,266]]
 grove.forEach(([l,c],i)=>tree(frame(l,c),4.53+i%4*.64,greens[i%5]))
 const borders=[[58,113,58,128],[75,112,76,127],[73,144,68,155],
  [57,138,57,152],[8,236,3,243],[26,233,22,249],[23,251,24,262],
  [4,248,4,258],[33,210,43,213],[27,224,37,225]]
 for(const [l,c,L,C] of borders){
  const count=Math.ceil(Math.hypot(L-l,C-c)/2.3)
  for(let i=0;i<=count;i++){
   const g=frame(l+(L-l)*i/count,c+(C-c)*i/count)
   shape(g,'shrub',greens[(i+1)%5],0,.405,0,1.55,1.05,1.46,i*51,'leaves')
  }
 }
}
