// The building assignments are based on the visitor's account. Exhibition
// pieces and lettering are illustrative. No biographies or archival photos.
const ink='#242522',wood='#6c4434',gold='#c4a373',ivory='#fbf4e3'
function script(c,text,x,y,size,color=ink){
 c.font='bold '+size+'px KaiTi,STKaiti,serif';c.fillStyle=color
 c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y)
}
export function calligraphy({box,trim,shadow,surface,lamp}){
 const paper='#f4edda'
 for(const x of [-3.8,0,3.8])for(const z of [-2.7,0,2.7])lamp(x,z,3.36,1.8)
 for(let i=-2;i<=2;i++){
  const x=i*1.71
  box(i%2?'#785947':'#53675d',x,2.03,-4.915,1.18,2.78,.068)
  for(const y of [.61,3.45])trim(wood,x,y,-4.88,1.31,.082,.086)
  surface(x,2.03,-4.872,1.004,2.48,0,(c,w,h)=>{
   c.fillStyle=paper;c.fillRect(0,0,w,h)
   const motto=['宁静致远','学而不厌','翰墨书香','温故知新','厚德载物'][i+2]
   Array.from(motto).forEach((letter,q)=>script(c,letter,w*.53,109+q*182,143))
   c.fillStyle='#a23b2a';c.fillRect(44,725,35,38);script(c,'印',62,745,25,paper)
  },0,336,830)
 }
 for(const x of [-3.3,3.3]){
  box('#81573b',x,.439,-3.84,3.46,.878,.68)
  trim('#996945',x,.925,-3.84,3.62,.094,.8)
  for(const v of [-1.26,-.42,.42,1.26])trim('#b78352',x+v,.46,-3.49,.755,.71,.042)
  for(let j=0;j<6;j++)trim(paper,x-1.06,.996+j*.047,-3.88,.75,.04,.542)
  for(let j=0;j<13;j++)trim(j%3?wood:ink,x+.56+.048*j,1.19,-3.92,.026,.548,.027)
  trim('#879586',x+.85,1.046,-3.919,.716,.245,.14)
 }
 for(const x of [-4.1,-1.61,1.61,4.1])for(const z of [-2.21,-.59,1.04,2.65]){
  shadow(x,z,2.07,.74,.2)
  box(wood,x,.795,z,2.085,.108,.81)
  trim('#926441',x,.735,z,2.01,.091,.769)
  trim('#53645d',x,.858,z,1.88,.02,.686)
  for(const s of [-1,1])for(const h of [-1,1])trim(wood,x+s*.91,.37,z+h*.29,.085,.74,.085)
  for(const s of [-1,1]){
   const u=x+s*.487
   trim(wood,u,.446,z+.52,.53,.07,.39)
   for(const q of [-.196,.196])trim('#593222',u+q,.209,z+.52,.062,.42,.324)
   trim(paper,u-.054,.877,z-.012,.54,.014,.559)
   for(const d of [-.174,0,.174]){
    trim('#b99b83',u-.054,.885,z-.012+d,.512,.002,.004)
    trim('#b99b83',u-.054+d,.885,z-.012,.004,.002,.51)
   }
   trim(ink,u+.332,.903,z-.126,.148,.068,.223)
   trim('#090f15',u+.332,.941,z-.126,.121,.012,.173)
   trim('#c19a60',u+.307,.893,z+.143,.019,.017,.291,.19)
   trim(ink,u+.276,.896,z-.002,.027,.019,.071,.19)
  }
 }
 return {w:12,d:10,x:0,z:4.23,yaw:0,pitch:-10}
}

export function museum({box,trim,shadow,surface,lamp}){
 // Front and centre aisle open towards the foyer. A campus maquette
 // and low display cases leave a walking loop on both sides.
 for(let i=-2;i<=2;i++)for(const z of [-8,-4,0,4,8])lamp(i*4.45,z,3.31,2.31)
 const wine='#89362b'
 box(wine,0,1.84,-11.85,22.91,3.68,.19)
 for(const y of [.27,3.45])trim(gold,0,y,-11.69,22.94,.052,.087)
 surface(0,1.96,-11.726,11.14,2.5,0,(c,w,h)=>{
  c.fillStyle=wine;c.fillRect(0,0,w,h)
  script(c,'四 川 省 绵 阳 中 学 校 史 馆',w/2,h*.405,108,'#ffe2a1')
  c.fillStyle='#dcb874';c.fillRect(w*.18,h*.68,w*.64,2)
  script(c,'M I A N Y A N G    H I G H    S C H O O L     /     1 9 5 7',w/2,h*.815,29,ivory)
 },0,1792,402)
 for(const s of [-1,1]){
  for(let i=0;i<4;i++){
   const z=-8.1+i*5.31
   box(wood,s*11.32,1.96,z,.16,2.67,5.15)
   surface(s*11.216,1.96,z,4.96,2.465,-s*Math.PI/2,(c,w,h)=>{
    c.fillStyle='#f0dfc4';c.fillRect(0,0,w,h)
    c.fillStyle=wine;c.fillRect(0,0,248,h)
    const name=(s<0?['建校','校训','校园','教学']:['体育','艺术','科技','展望'])[i]
    script(c,'0'+(i+(s<0?1:5)),122,119,62,'#eac49e')
    script(c,name,124,268,81,ivory)
    // Elevation study printed as a duotone exhibition panel.
    for(let j=0;j<5;j++){
     const v=300+j*127,top=j===2?105:174
     c.fillStyle=j===2?'#934530':'#ba6646';c.fillRect(v,top,125,382-top)
     for(let k=0;k<4;k++)for(let t=0;t<3;t++){
      c.fillStyle='#664943';c.fillRect(v+11+k*28,top+11+t*57,18,35)
     }
    }
    c.fillStyle=wine;c.fillRect(285,382,672,6)
    script(c,'四 川 省 绵 阳 中 学',612,446,32,wine)
   },0,1024,512)
   box(wood,s*9.96,.45,z,1.043,.9,4.565)
   trim('#dbcaad',s*9.96,.926,z,1.153,.055,4.654)
   for(let k=-2;k<=2;k++){
    trim(k%2?'#814434':'#526066',s*9.94,.983,z+k*.844,.63,.054,.48)
    trim(gold,s*9.94,1.017,z+k*.844,.31,.014,.058)
   }
   trim('#c8dfe0',s*9.96,1.16,z,1.15,.035,4.654)
   shadow(s*9.96,z,1.19,4.65)
  }
  // Recessed exhibition cabinets with brass awards.
  for(const x of [4.5,7.5]){
   const u=s*x
   box(wood,u,1.27,3.9,2.96,2.54,.54)
   for(let j=0;j<3;j++){
    const y=.5+j*.661
    trim('#ead6a7',u,y+.23,3.611,2.75,.528,.063)
    trim('#dbb174',u,y,3.404,2.91,.073,.54)
    for(let k=-2;k<=2;k++){
     trim(ink,u+k*.5,y+.071,3.402,.25,.071,.2)
     trim(gold,u+k*.5,y+.198,3.402,.074,.203,.071)
     trim('#e3b352',u+k*.5,y+.323,3.402,.212,.146,.157)
    }
   }
  }
 }
 box(wood,0,.49,-3.54,6.55,.98,4.82)
 trim('#ece1c5',0,1.024,-3.54,6.61,.11,4.9)
 trim('#91ad78',0,1.091,-3.54,6.44,.057,4.72)
 for(const s of [-1,1])for(let i=0;i<6;i++){
  const x=s*2.26,z=-5.43+i*.74
  trim('#b7533b',x,1.295,z,1.23,.35,.397)
  trim('#e9dbb9',x,1.48,z,1.27,.046,.431)
 }
 trim('#cc5b39',0,1.156,-2.36,1.71,.065,1.41)
 trim('#8aa552',0,1.199,-2.36,1.42,.024,1.11)
 for(let i=0;i<5;i++)trim('#e0c7a4',0,1.122+i*.082,-3.62-i*.321,2.48,.09,.33)
 shadow(0,-3.55,6.69,4.97)
 return {w:23,d:24,x:0,z:6,yaw:0,pitch:-4}
}
