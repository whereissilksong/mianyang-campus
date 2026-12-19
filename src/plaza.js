import {unit,rad} from './places.js'
import {onMap,anchor,texture,plane,box,shape,round} from './shapes.js'
import {entranceLayout} from './entrance-layout.js'
import {allowSection} from './deck.js'

// Parking frame follows the two rows of existing cars in landmarks.js.
// The apron is clipped at v=1746; the campus walk starts at that seam.
const angle=Math.atan2(3,11.4),pitch=Math.hypot(11.4,3)/2
const north=1746,west=69,width=485,depth=313
const islands=[[7,35],[51,78],[100,125],[137,155]]
const ivory='#faf4e6',asphalt='#818e93',gold='#f8d684'
function draw(c){
 c.scale(4,4);c.translate(-west,-north)
 const trace=pts=>{c.beginPath();for(const [x,y] of pts)c.lineTo(x,y)}
 const fill=(pts,color)=>{trace(pts);c.closePath();c.fillStyle=color;c.fill()}
 const band=(pts,lineWidth,color)=>{
  trace(pts);c.strokeStyle=color;c.lineWidth=lineWidth;c.stroke()
 }
 const rect=(x,y,w,h,color)=>{
  c.fillStyle=color;c.fillRect(x-w/2,y-h/2,w,h)
 }
 const lane=(pts,w)=>{
  band(pts,w+4,'#e8deca');band(pts,w+1.1,'#fdf9ed');band(pts,w,'#a2a9a8')
 }
 c.lineJoin='round'
 // A continuous sidewalk follows the public street up to both driveways.
 const edge=[[160,1746],[138,1836],[98,1904],[77,1940]]
 fill([...edge,[125,2032],[298,2057],[525,2052],[550,1901],[377,1887],[343,1812],[334,1746]],'#abc880')
 band(edge,12,'#f8f3e5');band(edge,10,'#e3dccb')
 // Paved courtyards and service walks between the two long buildings and
 // the four low gabled roofs. Keep the small grass strips along both rows.
 lane([[105,1860],[138,1865],[163,1871]],11)
 lane([[85,1922],[139,1948],[304,1980],[330,1984]],11)
 lane([[140,1888],[123,1963],[116,2015]],10)
 lane([[350,1875],[329,1987],[316,2042]],13)
 lane([[349,1886],[401,1884],[542,1896]],11)
 lane([[364,1886],[348,1951],[365,1974],[398,1982],[531,1998]],8)
 for(let i=0;i<3;i++)lane([[419+i*45,1885],[390+i*45,1983]],6)
 for(const [x,y,w,d,a] of entranceLayout.south.parts){
  c.save();c.translate(x,y);c.rotate(a*rad)
  rect(0,0,w+10,d+10,'#eadfca')
  rect(0,0,w+7,d+7,'#d8d3bf')
  rect(0,0,w+6,d+6,'#f0e6d3')
  for(const sign of [-1,1])for(let i=-w/2;i<w/2;i+=2.2)
   rect(i,sign*(d/2+2.37),.12,3.54,'#c2b8a7')
  c.restore()
 }
 c.save();c.translate(182,1800);c.rotate(angle)
 // Granite forecourt with running bond joints, darker inlaid bands and
 // circular lamp bases. The roadway curves up to the garage on the right.
 c.save()
 trace([[-34,-91],[140,-91],[142,-59],[183,-4],[181,78],[-23,78],[-21,21]])
 c.closePath();c.clip()
 rect(75,-8,228,178,'#ebdfcb')
 for(let j=-39;j<34;j++)for(let i=-9;i<40;i++){
  const x=(i+(j%2)*.5)*4.8,y=j*2.4
  rect(x,y,4.67,2.27,['#f3ebda','#f7efdd','#f3e9d5','#eee5d3'][(i*i+3*j*j+i*j+3000)%4])
 }
 for(const y of [-64,-47,-39,-13,68]){
  rect(74,y,227,1.43,'#bd9174');rect(74,y,227,.72,'#e6cfb6')
 }
 for(const x of [-6,27,60,93,116,170])rect(x,-60,.64,59,'#caac91')
 c.restore()
 for(const [x,y] of [[-5.8,-41.3],[115.9,-42.9]]){
  for(const [r,color] of [[5.2,'#be9475'],[4.6,'#f5ecdc'],[3.2,'#d8c5aa'],[1.7,'#e8dac6']]){
   c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
 }
 const apron=[[-42,-27],[153,-27],[163,-25],[169,-19],[171,-10],[171,35]]
 const ramp=[[100,-27],[102,-33],[104,-47],[104,-54],[106,-61],[111,-67],[118,-71.3],[142,-72.1]]
 const entry=[[-48,30],[-29,27],[-16,26],[177,26]]
 const rear=[[-18,31],[-17,53],[-13,65],[-6,72],[34,72],[163,69],[172,62],[174,26]]
 for(const [w,color] of [[3.3,ivory],[1,'#b9b5a5'],[0,asphalt]]){
  for(const [pts,d] of [[apron,17],[ramp,19.55],[entry,15],[rear,12]])band(pts,d+w,color)
  band([[-17,-27],[-17,34]],17+w,color)
  rect(76.6,26.95,167+w,70+w,color)
 }
 rect(76.6,26.95,166.4,69.55,'#818e93')
 for(const y of [0,53.86])rect(76.6,y,166,13.66,'#758488')
 c.setLineDash([5,4]);band([[-40,-27],[80,-27]],.46,ivory)
 band([[111,-27],[153,-27],[163,-25],[169,-19],[171,-10],[171,16]],.46,ivory)
 c.setLineDash([]);band(ramp.slice(2),.5,gold)
 // Existing cars are one space apart. Reserve the central empty space for
 // a continuous pedestrian route from the residential walk to the gate.
 const crossing=15*pitch
 for(const [j,y] of [0,53.86].entries()){
  const offset=-.29*j
  for(let i=-1;i<=27;i++){
   const x=offset+i*pitch
   if(i===15)continue
   rect(x-pitch/2,y,.36,13.65,gold)
   rect(x+pitch/2,y,.36,13.65,gold)
   rect(x,y+(j?6.66:-6.66),pitch,.37,gold)
   for(const s of [-1,1])rect(x+s*1.56,y+(j?5.65:-5.65),1.44,.55,'#eae3b4')
  }
 }
 rect(crossing,-52,6.4,53,'#ede3d1')
 rect(crossing,27,5.1,92,'#eadfcd')
 for(const y of [-27,13.5,40.5,71])for(let i=-3;i<=3;i++){
  rect(crossing,y+i*1.84,7.2,1.84,asphalt)
  rect(crossing,y+i*1.84,6.8,.93,ivory)
 }
 for(const s of [-1,1])rect(crossing+s*2.75,0,.26,13.2,ivory)
 for(const [x,y,rot] of [[14,-22.4,0],[67,-31.35,180],[53,14,0],[129,40,180],[126,-66.7,0],[125,-75.8,180]]){
  c.save();c.translate(x,y);c.rotate(rot*rad)
  fill([[-4,-.38],[.6,-.38],[.6,-1.7],[4.6,0],[.6,1.7],[.6,.38],[-4,.38]],ivory)
  c.restore()
 }
 for(const [a,b] of islands)rect((a+b)/2,27,b-a+1,9,'#e3dfce')
 c.restore()
 // Preserve the existing ramp floor and field cutaway in both display modes.
 c.save();c.translate(526,1714);c.rotate(13*rad);c.scale(1/unit,1/unit)
 c.clearRect(-79,38.48,47,9.04)
 c.restore()
}

export function plaza(){
 const map=texture(width*4,depth*4,draw)
 const surface=plane(onMap(west+width/2,north+depth/2),map,0,.046,0,width*unit,depth*unit,0,true)
 allowSection(surface.material)
 const lot=onMap(182,1800,angle/rad)
 const tree=(g,s)=>{
  round(g,'#77583d',0,1.9*s,0,.34*s,3.8*s,.34*s,'leaves')
  shape(g,'crown','#42845a',0,4.5*s,0,4.8*s,4.66*s,4.76*s,0,'leaves')
  shape(g,'crown','#7ca74a',-.74*s,5.7*s,.51*s,3.63*s,3.39*s,3.93*s,0,'leaves')
 }
 for(const [a,b] of islands){
  const g=anchor((a+b)*unit/2,0,27*unit,0,lot),l=(b-a)*unit
  box(g,'#efe7d4',0,.16,0,l,.27,3.69)
  box(g,'#8da953',0,.31,0,l-.41,.12,3.27,0,'leaves')
  for(let j=0;j<Math.floor(l/1.4);j++)for(const side of [-1,1])
   shape(g,'crown',j%3?'#679044':'#8eac4a',-l/2+1+j*1.4,.59,side*1.08,1.54,.87,1.06,0,'leaves')
  for(const side of [-1,1])tree(anchor(l*.25*side,.29,0,0,g),.79)
 }
 for(const [u,v,x,y,n] of [[170,1883,312,1910,9],[148,1955,295,1984,8],[128,2020,290,2048,9],[371,1911,364,1942,3],[462,1917,445,1973,4],[507,1917,490,1973,4]]){
  for(let j=0;j<n;j++){
   const t=j/(n-1),g=onMap(u+t*(x-u),v+t*(y-v),11)
   box(g,'#e8dfc7',0,.17,0,3.17,.34,2.09)
   box(g,'#80a64c',0,.41,0,2.92,.31,1.84,0,'leaves')
   tree(g,.86+.17*(j%3))
  }
 }
}
