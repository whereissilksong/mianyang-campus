// Looking from the bunks towards -Z, the trough follows the right wall.
// Vlog frames lifed-03 and dayv-21 show the long mirror and towel rail.
// The stall, pipe run and reader follow the resident's description.
export const showerHead=[1.10,2.46,-5.46],showerReader=[1.951,1.314,showerHead[2]]
const steel='#949f9e',chrome='#c8d4d3',porcelain='#f5f6ef',enamel='#e4ebe7'

function washstand({box,trim,surface,shadow}){
 const z=-3.155
 shadow(1.84,z,.585,2.06,.34)
 // Recessed trough, glazed front and foot space between the end piers.
 box(enamel,1.84,.647,z,.615,.134,2.09)
 box(porcelain,1.568,.776,z,.078,.241,2.09)
 box(porcelain,2.082,.845,z,.116,.531,2.09)
 trim('#c7d4d1',1.815,.711,z,.417,.012,1.977)
 for(const side of [-1,1]){
  box(enamel,1.856,.441,z+side*1.003,.579,.875,.077)
  trim(porcelain,1.817,.883,z+side*1.002,.421,.027,.078)
  trim(steel,1.907,.723,z+side*.885,.065,.018,.065)
  trim('#5f7070',1.907,.734,z+side*.885,.04,.007,.04)
  trim('#c1c6be',1.907,.29,z+side*.885,.068,.58,.068)
 }
 trim('#bdc5be',1.565,.621,z,.082,.025,2.093)
 trim('#bec9bf',1.532,.823,z,.012,.012,2.086)
 for(let j=0;j<3;j++){
  const u=z+(j-1)*.639
  trim(chrome,2.015,1.015,u,.033,.086,.086)
  trim(steel,1.909,1.015,u,.215,.038,.038)
  trim(chrome,1.802,.994,u,.049,.071,.047)
  trim(steel,1.923,1.041,u,.037,.074,.035)
  trim(chrome,1.923,1.085,u,.035,.022,.129)
  trim('#608fac',1.923,1.097,u,.022,.005,.022)
 }
 trim(steel,2.102,1.629,z,.088,1.043,2.054)
 surface(2.055,1.629,z,2.023,1.009,-Math.PI/2,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,h)
  for(const [v,color] of [[0,'#c0d0d3'],[.22,'#e5eade'],[.47,'#b8cdbd'],[.82,'#cde0eb'],[1,'#e1eee9']])g.addColorStop(v,color)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.fillStyle='#fafffa36'
  for(const [x,b] of [[220,23],[265,89],[681,37]]){
   c.beginPath();c.moveTo(x,0);c.lineTo(x+b,0);c.lineTo(x+b-184,h);c.lineTo(x-184,h);c.fill()
  }
  c.fillStyle='#97adaa';c.fillRect(w/2,0,2,h)
 })
 for(const s of [-1,1])trim(steel,1.963,1.875,z+s*.95,.24,.035,.032)
 trim(chrome,1.858,1.875,z,.026,.025,2.008)
 for(const [j,color] of ['#f6edc8','#90bacb','#f7faf8','#e4b261','#97c5bb'].entries()){
  const u=z+(j-2)*.334,drop=.441-.043*(j%3)
  trim(color,1.852,1.903-drop/2,u,.046,drop,.267)
  for(const y of [.032,.061])trim(porcelain,1.827,1.903-drop+y,u,.006,.014,.267)
 }
 // Bottles on the dry ledge at the end of the washstand.
 trim(porcelain,1.822,.929,-2.171,.467,.06,.184)
 for(const [i,tone] of ['#b3dce0','#68a6b2','#eedf9d','#f2f3e0','#79a793'].entries()){
  const x=1.64+i*.09,h=.112+.027*((2*i+1)%4)
  trim(tone,x,.956+h/2,-2.17,.067,h,.071)
  trim('#fffef6',x,.961+h,-2.17,.042,.027,.04)
  trim('#f7f6eb',x,.958+h/2,-2.207,.05,h*.34,.006)
 }
}

function cubicle({box,trim,shadow}){
 const wall='#edf0e9'
 // Leave the outside brickwork and its high frosted opening in place.
 // Lining and glazing face the room even in the shallowest of the wings.
 trim(wall,1.13,1.463,-6.398,2.098,2.926,.111)
 trim(wall,2.117,1.463,-5.36,.108,2.926,2.066)
 trim('#a2afb1',1.094,2.385,-6.325,1.362,.455,.041)
 trim('#c5dce1',1.094,2.385,-6.3,1.298,.384,.013)
 trim('#ecf2ee',1.094,2.385,-6.284,.039,.39,.022)
 trim('#ecf2ee',1.094,2.148,-6.303,1.408,.033,.092)
 box(wall,.059,1.565,-5.434,.118,3.13,2.232)
 box(wall,.204,1.565,-4.33,.192,3.13,.132)
 box(wall,1.785,1.565,-4.33,.79,3.13,.132)
 box(wall,.845,2.702,-4.33,1.091,.856,.132)
 for(const x of [.287,1.403])trim(steel,x,1.151,-4.33,.053,2.302,.167)
 trim(steel,.845,2.282,-4.33,1.164,.055,.167)
 trim('#b2c4c4',.845,.012,-4.33,1.073,.016,.165)
 // Door fully open against the inner wall, with a clear walk-through.
 box('#d5e1df',.328,1.128,-4.928,.05,2.244,1.061)
 trim('#a3c4ca',.356,1.54,-4.928,.02,1.146,.884)
 for(let j=0;j<5;j++)trim('#96a6a3',.364,.25+j*.061,-4.928,.02,.027,.708)
 trim(steel,.403,1.023,-5.354,.117,.055,.054)
 trim(steel,.455,1.023,-5.293,.031,.035,.153)
 shadow(.31,-4.928,.053,1.061,.24)
 // Pale ceramic tiles with a single cool-toned course above the skirting.
 for(const x of [.124,2.066]){
  trim('#d6e3de',x,1.027,-5.447,.017,2.045,2.101)
  for(let i=1;i<=6;i++)trim('#bfcfc9',x+(x<1?.009:-.009),1.014,-4.398-.30*i,.006,2.023,.005)
  for(let i=1;i<=7;i++)trim('#bfcfc9',x+(x<1?.009:-.009),.29*i,-5.445,.006,.006,2.095)
  trim('#86adae',x,.127,-5.44,.031,.138,2.079)
 }
 trim('#d6e3de',1.1,1.027,-6.33,1.955,2.045,.019)
 for(let i=1;i<7;i++)trim('#bfcfc9',.117+.28*i,1.027,-6.318,.006,2.045,.005)
 for(let i=1;i<=7;i++)trim('#bfcfc9',1.1,.29*i,-6.318,1.957,.006,.005)
 trim('#86adae',1.1,.127,-6.314,1.95,.138,.023)
}

function squatPan({box,trim,surface}){
 const [x,,z]=showerHead
 // Smaller floor tiles and a stainless floor drain in the wet area.
 surface(1.1,.016,-5.351,1.957,1.934,0,(c,w,h)=>{
  c.fillStyle='#adb7b4';c.fillRect(0,0,w,h)
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   c.fillStyle=['#d6dcd4','#d9ddd6','#d5d8d2'][(j+i*i)%3]
   c.fillRect(i*64+1,j*64+1,63,63)
  }
  c.fillStyle='#8a9695';c.fillRect(439,48,32,32)
  c.fillStyle='#394f52'
  for(let i=0;i<5;i++)c.fillRect(443+i*5,51,2,24)
 },-Math.PI/2,512,512)
 // The bunks run along Z. The pan's long axis runs across them along X,
 // with the flush button and the shower reader on the same side wall.
 trim('#acb9b6',x,.021,z,.788,.015,.527)
 trim(porcelain,x,.034,z,.766,.021,.506)
 surface(x,.046,z,.304,.726,-Math.PI/2,(c,w,h)=>{
  c.fillStyle=porcelain;c.fillRect(0,0,w,h)
  function oval(x,y,a,b,tone){
   c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=tone;c.fill()
  }
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#a3b6b6');g.addColorStop(.31,'#e9f0ec');g.addColorStop(.91,'#b6ceca');g.addColorStop(1,'#849797')
  oval(128,321,109,307,'#bac6c4');oval(128,319,103,299,g)
  oval(128,513,64,84,'#849fa1');oval(128,514,54,71,'#46676d');oval(128,521,45,59,'#749ca2')
 },-Math.PI/2,256,640)
 for(const s of [-1,1]){
  trim('#e7eeeb',x,.052,z+s*.184,.58,.024,.087)
  for(let j=0;j<11;j++)trim('#fdfcf6',x-.258+j*.051,.068,z+s*.188,.022,.009,.092)
 }
 trim(enamel,x+.349,.092,z,.068,.129,.309)
 trim(porcelain,x+.349,.151,z,.069,.022,.31)
 const tank=showerReader[0]-.01
 box(enamel,tank,.847,z,.202,.351,.427)
 trim(porcelain,tank,1.029,z,.224,.042,.451)
 trim(steel,tank,1.056,z,.055,.015,.068)
 trim(chrome,tank,.408,z,.044,.555,.042)
 trim(chrome,(tank+x+.35)/2,.135,z,tank-x-.35,.044,.044)
}

function shower({box,trim,surface}){
 const [x,y,z]=showerHead,[rx,ry,rz]=showerReader
 const pipeX=2.023,pipeY=2.815
 box(chrome,(x+pipeX)/2,pipeY,z,pipeX-x,.037,.037)
 trim(chrome,x,(pipeY+y)/2,z,.037,pipeY-y,.037)
 trim(chrome,pipeX,(pipeY+ry)/2,z,.037,pipeY-ry,.037)
 for(const a of [x,pipeX])trim(steel,a,pipeY,z,.057,.056,.055)
 for(const b of [1.67,2.32,2.73])trim(steel,2.049,b,z,.104,.04,.067)
 for(const a of [1.228,1.858])trim(steel,a,2.88,z,.03,.167,.032)
 box(steel,x,y+.03,z,.151,.056,.151)
 trim(steel,x,y+.085,z,.067,.089,.067)
 for(let j=0;j<5;j++){
  const a=Math.PI*j/5
  trim(chrome,x,y+.035,z,.239,.045,.077,a)
  trim('#516668',x,y+.01,z,.222,.019,.073,a)
 }
 surface(x,y,z,.225,.225,0,(c,w,h)=>{
  c.fillStyle='#4c5f61';c.beginPath();c.arc(128,128,124,0,Math.PI*2);c.fill()
  for(let r=0;r<5;r++){
   const n=Math.max(1,6*r)
   for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n
    c.fillStyle='#e8e6cf';c.beginPath();c.arc(128+r*26*Math.cos(a),128+r*26*Math.sin(a),4.3,0,Math.PI*2);c.fill()
   }
  }
 },Math.PI/2,256,256)
 // Drop directly down the right wall into the reader above the tank.
 box('#c6cdca',rx+.052,ry,rz,.094,.319,.231)
 trim('#174a62',rx+.005,ry,rz,.009,.292,.216)
 surface(rx,ry,rz,.21,.284,-Math.PI/2,(c,w,h)=>{
  c.fillStyle='#275f77';c.fillRect(0,0,w,h)
  c.textAlign='center';c.font='bold 35px Microsoft YaHei,sans-serif'
  c.fillStyle='#f3fcf5';c.fillText('淋浴用水',192,55)
  c.fillStyle='#0f3038';c.fillRect(43,77,298,123)
  c.fillStyle='#acdac9';c.fillRect(53,88,278,101)
  c.fillStyle='#1e5146';c.font='bold 42px Microsoft YaHei,sans-serif';c.fillText('校园卡',192,154)
  c.fillStyle='#ddebe6';c.fillRect(28,224,328,266)
  c.strokeStyle='#2e7781';c.lineWidth=9
  for(let j=0;j<3;j++){
   c.beginPath();c.arc(161,327,38+j*26,-.78,.78);c.stroke()
  }
  c.fillStyle='#307680';c.fillRect(132,284,35,87)
  c.font='bold 37px Microsoft YaHei,sans-serif';c.fillText('感应区',192,450)
 },0,384,512)
}

export function bath(tools){
 washstand(tools)
 cubicle(tools)
 squatPan(tools)
 shower(tools)
}
