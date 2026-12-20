// Visual references: BV1Te4y1c75r, BV1Px4y1N7hz and BV1mmahzYEdQ.
// Dimensions and the lesson on the boards are illustrative.
export function classroom({box,trim,surface,shadow,floor,lamp,upper}){
 const w=8.6,d=10.5,h=3.65,wall='#faf9ee',steel='#ccd1ce',wood='#d5a363'
 floor(w,d)
 for(const s of [-1]){
  for(const z of [-3.27,0,3.27]){
   for(const a of [-1,1])for(let j=0;j<5;j++)
    trim(['#87b3d4','#6392bd','#81a6cf'][j%3],s*(4.08+j%2*.048),2.065,z+a*(1.41-j*.082),.095,2.21,.105)
   trim('#8f989b',s*4.1,3.2,z,.07,.045,3.17)
   if(s<0){
    box(wood,-4,.47,z,.46,.94,3.24)
    for(let j=0;j<5;j++){
     trim('#e2b474',-3.76,.47,z+(j-2)*.642,.038,.79,.627)
     trim('#7e6245',-3.72,.76,z+(j-2)*.642,.06,.036,.124)
    }
    trim('#c18646',-3.98,.965,z,.51,.055,3.26)
   }
  }
 }
 for(const z of [-3.23,0,3.23])for(const x of [-2.67,0,2.67])lamp(x,z,3.18,1.58)
 for(const z of [-1.65,1.65])trim('#e8e6df',0,3.485,z,8.55,.25,.24)
 // Chalkboards, inset teaching screen and stacked tray.
 for(const s of [-1,1]){
  box('#526268',0,1.86,s*5.105,5.54,1.52,.13)
  trim('#d7d6c9',0,1.09,s*4.975,5.55,.054,.18)
  surface(0,1.86,s*5.03,5.46,1.44,s>0?Math.PI:0,(c,a,b)=>{
   c.fillStyle='#131519';c.fillRect(0,0,a,b)
   c.fillStyle='#f0eee0';c.font='32px KaiTi,serif'
   if(s<0){
    const t=[upper?'高三数学  ·  导数专题':'函数的单调性','f (x) = x² − 2x','f ′(x) = 2x − 2','x > 1 时， f ′(x) > 0']
    t.forEach((v,j)=>c.fillText(v,35,72+72*j))
    // In the senior classroom the display is right of the writing area.
    if(upper)c.translate(-750,0)
    c.strokeStyle='#edf4dd';c.lineWidth=3;c.beginPath()
    c.moveTo(1180,205);c.lineTo(1504,205);c.moveTo(1270,40);c.lineTo(1270,353)
    // The zeros are at 0 and 2 (x = 1270 and 1410 on this canvas).
    const vertex=48+(205-48)*135**2/(135**2-70**2)
    c.moveTo(1205,48);c.quadraticCurveTo(1340,2*vertex-48,1475,48);c.stroke()
    c.fillText('O',1233,241);c.fillText('x',1480,246);c.fillText('y',1232,55)
   }else if(upper){
    c.textAlign='center';c.font='61px KaiTi,serif';c.fillStyle='#f5d391'
    c.fillText('高 三 复 习    ·    每 日 清 单',768,94)
    for(let i=0;i<3;i++){
     const x=264+i*504
     c.fillStyle='#d6eff6';c.font='47px KaiTi,serif'
     c.fillText(['早 读','午 间','晚 自 习'][i],x,194)
     c.fillRect(x-178,218,356,3);c.fillStyle='#eee8da';c.font='36px KaiTi,serif'
     c.fillText(['古诗文默写  ·  单词巩固','整理错题  ·  温习笔记','限时训练  ·  归纳总结'][i],x,289)
    }
   }else{
    c.font='68px KaiTi,serif';c.fillStyle='#f8d18f';c.fillText('乐 学 修 德      卓 行 天 下',381,146)
    for(let j=0;j<4;j++){
     c.font='33px KaiTi,serif';c.fillStyle='#d6f1ef';c.fillText(['读  书','思  考','实  践','分  享'][j],176+j*364,272)
     c.fillRect(130+j*364,302,222,3)
    }
   }
  },0,1536,405)
 }
 const screenX=upper?1.38:0
 box('#212629',screenX,1.85,-4.972,2.46,1.429,.11)
 surface(screenX,1.85,-4.912,2.38,1.34,0,(c,w,h)=>{
  const bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#153f62');bg.addColorStop(1,'#247f9d')
  c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle='#c1e2fb';c.font='27px Microsoft YaHei'
  c.fillText(upper?'高三数学     /     专题复习':'高中数学     /     函数与导数',65,95)
  c.fillStyle='#fff';c.font='bold 62px Microsoft YaHei';c.fillText('导数与函数的单调性',60,235)
  c.fillStyle='#9ee3de';c.fillRect(66,287,100,5)
  c.font='italic 30px Georgia';c.fillText('y = f (x)',66,358)
 },0,800,450)
 if(!upper){
  surface(0,3.246,-5.128,.82,.547,0,(c)=>{
   c.fillStyle='#d32620';c.fillRect(0,0,300,200)
   c.fillStyle='#ffdd50'
   for(const [x,y] of [[5,5],[10,2],[12,4],[12,7],[10,9]]){
    const a=x===5?0:Math.atan2(5-y,5-x)+Math.PI/2
    c.beginPath()
    for(let i=0;i<10;i++){
     const r=(x===5?30:10)*(i%2?.382:1),t=a+i*Math.PI/5
     c.lineTo(x*10+r*Math.sin(t),y*10-r*Math.cos(t))
    }
    c.fill()
   }
  },0,300,200)
  for(const x of [-1.366,1.366]){
   trim(wood,x,3.207,-5.15,1.078,.505,.04)
   surface(x,3.207,-5.122,1.022,.452,0,(c,w,h)=>{
    c.fillStyle='#fffaf0';c.fillRect(0,0,w,h);c.fillStyle='#8b3127'
    c.textAlign='center';c.textBaseline='middle';c.font='bold 89px KaiTi,serif'
    c.fillText(x<0?'乐 学 修 德':'卓 行 天 下',w/2,h/2)
   },0,512,222)
  }
 }
 const dial=upper?.49:.302
 surface(0,upper?2.997:2.794,-5.121,dial,dial,0,(c)=>{
  if(!upper){c.fillStyle='#414344';c.fillRect(0,0,256,256)}
  c.translate(128,128);c.fillStyle='#18262a';c.beginPath();c.arc(0,0,126,0,Math.PI*2);c.fill()
  c.fillStyle='#fcf9ee';c.beginPath();c.arc(0,0,111,0,Math.PI*2);c.fill()
  c.fillStyle='#263643';c.font='bold 21px Arial';c.textAlign='center'
  for(let i=1;i<=12;i++)c.fillText(i,91*Math.sin(i*Math.PI/6),7-91*Math.cos(i*Math.PI/6))
  c.fillRect(-3,-78,6,80);c.rotate(-Math.PI*2/3);c.fillRect(-5,-54,10,60)
 },0,256,256)
 for(const s of [-1,1]){
  trim(wood,s*3.46,1.79,5.137,1.06,1.5,.07)
  trim('#fbf7ea',s*3.46,1.79,5.095,.99,1.41,.04)
  for(let k=0;k<3;k++)trim('#b54b38',s*3.46,2.3-.39*k,5.07,.6,.054,.02)
  trim('#3b4344',s*3.93,2.97,-5.01,.26,.4,.25)
 }
 const lectern=upper?2.18:1.63
 box('#78372c',0,.56,-4,lectern,1.12,.65)
 trim('#9b5140',0,.59,-3.65,lectern-.21,.88,.058)
 trim('#d9bd94',0,1.14,-4,lectern+.07,.07,.71)
 shadow(0,-4,lectern+.13,.78)
 trim('#16232e',upper?-.802:-.47,1.308,-4,.54,.29,.04)
 trim('#f4f0e7',.43,1.19,-4,.362,.044,.26)
 if(upper){
  // BV1mmahzYEdQ, about 02:51. Clipped notice, pump bottle, tumbler
  // and chalk boxes. The printed marks are deliberately anonymous.
  trim('#f7f2df',0,.869,-3.611,.351,.57,.015)
  trim('#a1a6a2',0,1.139,-3.594,.07,.082,.015)
  for(let i=0;i<8;i++)trim('#999998',-.013,1.042-i*.053,-3.601,i%3?.265:.208,.008,.004)
  trim('#f9f8eb',-.56,1.266,-3.814,.106,.182,.113)
  trim('#304865',-.56,1.264,-3.754,.096,.064,.009)
  trim('#f9f8eb',-.56,1.397,-3.814,.037,.089,.047)
  trim('#f9f8eb',-.592,1.443,-3.814,.101,.027,.04)
  trim('#172731',-.105,1.302,-3.801,.088,.252,.095)
  trim('#6f807f',-.105,1.418,-3.801,.094,.021,.101)
  for(const [x,col] of [[-.33,'#d25f41'],[.42,'#4799ab'],[.867,'#fbebe5']]){
   trim(col,x,1.221,-3.787,.167,.098,.124)
   for(let i=0;i<5;i++)trim('#f8f1dd',x-.052+i*.025,1.268,-3.787,.017,.02+i%3*.017,.09)
  }
 }
 // Paired seats, two longitudinal aisles and an unobstructed back row.
 const covers=['#96c4c6','#587a9f','#cc6b48','#eac373','#f4e7cd','#8caa80']
 for(let j=0;j<7;j++)for(const [i,x] of [-3.02,-2.32,-1.07,-.37,.37,1.07,2.32,3.02].entries()){
  const z=-2.66+j*.948,k=j*8+i,blue=['#447aa0','#3e739f','#4b89ad'][k%3]
  shadow(x,z+.16,.595,.63,.21)
  box(blue,x,.646,z,.644,.17,.437)
  trim('#96b4c7',x,.756,z,.679,.056,.477)
  trim('#dbd8ca',x,.789,z,.629,.017,.439)
  for(const s of [-1,1]){
   trim(steel,x+s*.26,.312,z,.047,.585,.068)
   trim('#909692',x+s*.26,.04,z,.05,.064,.417)
   for(const t of [-1,1])trim('#a5adaf',x+s*.212,.235,z+.42+t*.137,.033,.47,.035)
  }
  box(blue,x,.461,z+.425,.47,.044,.354)
  box(blue,x,.677,z+.594,.46,.425,.05)
  for(let m=0;m<3;m++)trim('#2c516e',x,.726+m*.054,z+.622,.313,.012,.009)
  // Leave a writing strip in front of each stack. Alternate the bookend side.
  const side=k%2?1:-1,xx=x+side*.184
  let level=.8
  for(let m=0;m<7+((k*7+3*j)%9);m++){
   const a=.049*Math.cos(33*k+m*15),xx1=xx+.012*Math.sin(m*7+k)
   const height=.016+.004*((k+5*m)%4),t=level+height/2
   trim('#f8efd8',xx1,t,z-.03,.201,height,.279,a)
   trim(covers[(k+5*m)%6],xx1,level+height,z-.03,.212,.005,.288,a)
   trim(covers[(k+5*m)%6],xx1,t,z+.109,.21,height,.008,a)
   level+=height+.004
  }
  if(k%4!==3){
   const count=6+k%5
   for(let m=0;m<count;m++){
    const hh=.22+.013*((k+m*7)%8),xp=x-side*(.266-.028*m)
    trim(covers[(k+m)%6],xp,.8+hh/2,z-.117,.026,hh,.18)
    trim('#faf8f0',xp,.8+hh,z-.117,.018,.003,.169)
    trim('#faf4e6',xp,.862+(m%2)*.013,z-.026,.022,.035,.004)
   }
   for(const u of [-.28,.028*count-.28])trim('#586478',x+side*u,.9,z-.119,.009,.205,.19)
  }
  trim('#f6f6ed',x-side*.107,.805,z+.105,.315,.011,.212,.065)
  for(let row=0;row<4;row++)trim('#bebbb0',x-side*.173,.812,z+.04+.019*row,.116,.002,.004)
  trim(k%4?'#375678':'#ad5341',x-side*.09,.819,z+.15,.165,.01,.011,.15)
  if(k%4===3&&!upper){
   trim(covers[(k+2)%6],x-side*.229,.914,z-.15,.071,.236,.071)
   trim('#fafafa',x-side*.229,1.046,z-.15,.068,.028,.068)
  }
  if(upper){
   // Slim silver baskets under the desk lip leave the aisles unobstructed.
   const u=x+side*.274
   trim('#b4bbb9',u,.391,z,.119,.024,.352)
   trim('#728998',u,.469,z,.084,.145,.284)
   for(const t of [-1,1]){
    for(let b=0;b<5;b++)trim('#c7cfcb',u+t*.06,.478,z+(b-2)*.081,.01,.184,.012)
    trim('#c7cfcb',u+t*.06,.564,z,.017,.018,.357)
   }
   if(k%4===3){
    trim('#1d5291',x-side*.229,.914,z-.15,.077,.233,.078)
    trim('#88accf',x-side*.229,.905,z-.15,.079,.114,.08)
    trim('#173659',x-side*.229,1.049,z-.15,.075,.034,.075)
   }
  }
  if(k%7===0)box('#2b465d',x,.597,z+.687,.355,.395,.13)
 }
 return {w,d,x:-1.696,z:4.3,yaw:0,pitch:-5}
}
