// A hand-composed imaginary sky. Coordinates are picture units, not ephemerides.
// Reproducible noise is shared by the dust lanes, star clusters and rocky terrain.
// Self-contained for the offline worker. Each render pass uses its own seed.
// The small preview pass keeps the eyepiece usable as the detailed pass arrives.
function skyWorkshop(){
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b))
function random(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function surface(w,h=w){
 if(typeof document==='undefined')return new OffscreenCanvas(w,h)
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 return c
}
function grain(){
 const rng=random(1957)
 const values=Float32Array.from({length:65536},()=>rng()*2-1)
 function noise(x,y){
  const u=Math.floor(x),v=Math.floor(y),a=u&255,b=(u+1)&255,c=(v&255)<<8,d=((v+1)&255)<<8
  const rx=x-u,ry=y-v,s=rx*rx*(3-2*rx),t=ry*ry*(3-2*ry)
  return (values[c+a]*(1-s)+values[c+b]*s)*(1-t)+(values[d+a]*(1-s)+values[d+b]*s)*t
 }
 function cloud(x,y){
  return noise(x,y)*.53+noise(y*2.09+67,x*2.09)*.275+noise(x*4.23,y*4.23)*.136+
   noise(y*8.53+70,x*8.53)*.074+noise(x*17.15,y*17.15)*.038+noise(x*34.8,y*34.8)*.02
 }
 return {noise,cloud}
}
const tint=['#92beff','#ffce98','#bfedff','#ffece1','#f5f3ff']
function dot(ctx,x,y,r,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()
}
function glow(ctx,x,y,r,color){
 const g=ctx.createRadialGradient(x,y,0,x,y,r)
 for(const [at,alpha] of [[0,'ff'],[.07,'f0'],[.15,'84'],[.28,'33'],[.55,'0e'],[1,'00']])g.addColorStop(at,color+alpha)
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function spark(ctx,x,y,r,color,ray){
 glow(ctx,x,y,r*9,color)
 if(ray){
  ctx.save();ctx.translate(x,y)
  for(let i=0;i<4;i++){
   const spread=r*(i%2?6:9)
   const g=ctx.createLinearGradient(0,0,0,spread)
   g.addColorStop(0,'#ffffff');g.addColorStop(.23,color+'93');g.addColorStop(1,color+'00')
   ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-r*.4,0);ctx.lineTo(0,spread);ctx.lineTo(r*.4,0);ctx.fill()
   ctx.rotate(TAU/4)
  }
  ctx.restore()
 }
 dot(ctx,x,y,r,'#fffefa')
}
// Several orders of magnitude of luminosity, from unresolved points to spikes.
function starTile(){
 const tile=surface(1536),ctx=tile.getContext('2d'),rng=random(8317)
 ctx.globalCompositeOperation='lighter'
 for(let i=0;i<17500;i++){
  const x=rng()*tile.width,y=rng()*tile.height,c=tint[Math.floor(rng()*tint.length)]
  const size=rng()**8
  ctx.globalAlpha=.22+rng()*.72
  if(size<.86)dot(ctx,x,y,.35+.7*size,c)
  else{
   const r=.65+rng()**3
   spark(ctx,x,y,r,c,false)
   if(x<16||x>tile.width-16)spark(ctx,x+(x<16?1:-1)*tile.width,y,r,c,false)
   if(y<16||y>tile.height-16)spark(ctx,x,y+(y<16?1:-1)*tile.height,r,c,false)
  }
 }
 return tile
}

// Draw three extended objects in a local image plane. Domain warp breaks
// the circular contours, then dark foreground filaments absorb the light.
function deepSky(which,{cloud,noise},q){
 const galaxy=which===0,spiral=which===3
 const w=Math.round((galaxy?1590:980)*q),h=Math.round((galaxy?814:spiral?660:980)*q)
 const out=surface(w,h),ctx=out.getContext('2d'),rgba=ctx.createImageData(w,h),p=rgba.data
 const rng=random(which+502),abs=Math.abs,exp=Math.exp,sin=Math.sin
 for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){
  const x=2*i/w-1,y=2*j/h-1
  const r2=x*x+y*y
  if(r2>=1)continue
  const radius=Math.sqrt(r2),edge=clamp((1-radius)*3.6)
  const u=x*5+10,v=y*4
  const drift=cloud(u+80,v)
  const warp=cloud(u-drift*1.8,v+drift*1.3+42)
  const fine=cloud(u*3+warp*1.7,v*3-drift*1.5)
  const grit=noise(u*32,v*32)
  let red,green,blue
  if(galaxy){
   const z=y+.06*sin(x*6)+.12*drift+.08*warp+.03*fine
   const density=clamp(.62+.41*drift+.52*fine+.1*grit,.06,1.3)
   const peak=exp(-x*x*8-z*z*8)
   const light=(24+60*density+80*peak)*exp(-z*z*5-x*x*1.4)
   const gaps=abs(z-.105*sin(7*x-1)+.17*warp+.085*fine+.014*grit)
   const veil=1-.83*exp(-gaps*gaps*150)
   const blueHaze=light*clamp(.71-1.05*warp+.3*fine)*density
   const core=peak*162*clamp(.84+.9*fine+.36*warp)*veil
   const pink=light*clamp(1.2*warp+.2-.5*drift)
   red=(blueHaze*.23+pink*.91)*veil+core*1.22
   green=(blueHaze*.55+pink*.28)*veil+core*.81
   blue=(blueHaze*1.21+pink*.69)*veil+core*.45
  }else if(spiral){
   const angle=Math.atan2(y,x)
   const phase=2*angle-5.9*Math.log(radius+.035)+drift*.58+warp*.5+.31*fine
   const arm=clamp(.5+.5*Math.cos(phase))
   const spiralBand=arm**1.8
   const split=clamp(.55+.4*Math.cos(3*angle-9*Math.log(radius+.061)+drift*1.4))
   const gas=(spiralBand+.4*split)*clamp(.75+.4*warp+.93*fine+.18*grit,.05,1.4)*exp(-2*radius)*280
   const dust=1-.71*clamp(.5+.5*sin(phase+.57+fine))**5
   const disk=exp(-6*radius)*240*dust
   const core=exp(-30*radius)*342
   const hot=clamp((fine+.25*warp-.25)*3)*gas
   red=core+disk*1.25+gas*.48+hot*.85
   green=core+disk*.81+gas*.77
   blue=core+disk*.55+gas*1.4+hot*.36
  }else{
   const distance=radius+.19*drift+.14*warp+.067*fine+.01*grit
   const band=abs(distance-.43)
   const filaments=clamp(.74+.29*warp+.98*fine+.17*grit,.08,1.2)
   const rim=exp(-band*7)*filaments*228
   const shell=exp(-band*band*11)*filaments*88
   const core=exp(-distance*distance*8)*clamp(.82+warp+drift*.3+fine*.33)*206
   const veil=clamp(.86+2.7*warp+.6*fine,.05,1)
   red=(rim*1.1+shell)*veil+core*.13
   green=(rim*.38+shell*.12)*veil+core*.74
   blue=(rim*.48+shell*.65)*veil+core*1.19
  }
  p[k]=red*edge;p[k+1]=green*edge;p[k+2]=blue*edge;p[k+3]=255
 }
 ctx.putImageData(rgba,0,0)
 ctx.globalCompositeOperation='lighter'
 const n=(galaxy?73000:spiral?42000:6800)*q*q
 for(let i=0;i<n;i++){
  let x,y
  const g=rng()+rng()+rng()+rng()-2
  if(galaxy){
   x=(rng()+rng()+rng()-1.5)*.56
   y=g*(.12+.34*rng())-.06*sin(x*6)
  }else{
   const r=rng()**(spiral?1.45:2)*.8
   const a=spiral?2.95*Math.log(r+.035)+g*.37+(rng()<.5?0:Math.PI):rng()*TAU
   x=r*Math.cos(a);y=r*sin(a)
  }
  if(x*x+y*y>.89)continue
  const px=Math.floor(w*(x+1)/2),py=Math.floor(h*(y+1)/2),k=4*(py*w+px)
  ctx.globalAlpha=clamp((.08+rng()**3*.57)*(.22+(p[k]+p[k+2])/198))
  const c=tint[Math.floor(rng()*tint.length)]
  if(i%253===0)spark(ctx,px,py,.65+rng()**4*1.7,c,i%5===0)
  else{
   ctx.fillStyle=c
   const l=.48+rng()**4*1.12
   ctx.fillRect(px,py,l,l)
  }
 }
 ctx.globalAlpha=.86*q
 if(spiral)glow(ctx,w/2,h/2,61,'#fff7cf')
 else if(!galaxy)for(let i=0;i<11;i++)spark(ctx,w/2+rng()*115-58,h/2+rng()*94-47,1+rng()*2,tint[i%3],i%3===1)
 return out
}

// Height-field craters. The lit rim and far wall receive opposite shading.
function moon({cloud,noise},q){
 const n=Math.round(810*q),r=n/2-4*q,rng=random(106)
 const out=surface(n),ctx=out.getContext('2d'),rgba=ctx.createImageData(n,n),p=rgba.data
 const relief=new Float32Array(n*n)
 for(let i=0;i<3800*q;i++){
  const cx=(rng()*2-1)*r,cy=(rng()*2-1)*r
  if(cx*cx+cy*cy>r*r)continue
  const size=1.25+Math.pow(rng(),8)*r*(i<160?.105:.023)
  const bound=size*1.57,z=Math.sqrt(1-(cx*cx+cy*cy)/(r*r))
  for(let j=Math.max(0,Math.floor(cy-bound+n/2));j<Math.min(n,cy+bound+n/2);j++){
   for(let k=Math.max(0,Math.floor(cx-bound+n/2));k<Math.min(n,cx+bound+n/2);k++){
    const x=k-cx-n/2,y=j-cy-n/2,t=(x*cx+y*cy)/(r*(z+.01))
    const d=Math.hypot(x,y,t)/size+.026*noise(k*.41,j*.41)
    if(d>=1.55)continue
    const rim=Math.exp(-((d-1)**2)*42)
    const bowl=clamp((1-d)*2.5)
    relief[j*n+k]+=size*(.13*rim-.21*bowl+.12*Math.exp(-d*d*25))
   }
  }
 }
 for(let j=2;j<n-2;j++)for(let i=2;i<n-2;i++){
  const x=(i-n/2)/r,y=(j-n/2)/r,k=j*n+i
  if(x*x+y*y>=1)continue
  const z=Math.sqrt(1-x*x-y*y)
  const rough=cloud(x*49,y*49)*.47+noise(x*320,y*320)*.21
  const maria=clamp((cloud(4*x+3,4*y-1)+.135*rough+.08)*5)
  const billow=cloud(x*15,y*15)
  const albedo=201-55*maria+rough*90+billow*42
  const reliefX=(relief[k+1]-relief[k-1])*.5,reliefY=(relief[k+n]-relief[k-n])*.5
  const angle=x*.735-y*.34+z*.587
  const diffuse=clamp(angle+(-.735*reliefX+.34*reliefY+.17*rough)*(1-.52*maria)*clamp(1+angle*6),0,1.23)
  const light=albedo*(.065+diffuse**.57)
  p[4*k]=light*1.034;p[4*k+1]=light*1.01+1;p[4*k+2]=light*.96+5;p[4*k+3]=255*clamp((1-x*x-y*y)*r)
 }
 ctx.putImageData(rgba,0,0)
 return out
}

// Orthographic projection of the planet and an inclined, partly transparent
// ring plane. Use the same light for both the ring and globe shadows.
function saturn({cloud,noise},q){
 const w=Math.round(1400*q),h=Math.round(660*q),r=283*q,tilt=.32,zAxis=Math.sqrt(1-tilt*tilt)
 const out=surface(w,h),ctx=out.getContext('2d'),rgba=ctx.createImageData(w,h),p=rgba.data
 const lx=-.772,ly=-.45,lz=.449
 function band(t){
  if(t<1.21||t>2.35)return 0
  const stripe=noise(t*130,46)*.1+noise(t*410,73)*.07
  if(t<1.49)return .23+stripe
  if(t>1.96&&t<2.03)return .052
  if(t>2.24&&t<2.26)return .09
  return (t<1.96?.86:.63)+stripe
 }
 for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){
  const x=(i-w/2)/r,y=(j-h/2)/r,zRing=y*zAxis/tilt
  const z2=1-x*x-y*y
  const z=z2>0?Math.sqrt(z2):-Infinity
  const ringR=Math.hypot(x,y/tilt)
  const opacity=clamp(band(ringR))
  if(z2>0){
   const phi=y*zAxis-z*tilt
   const turbulence=cloud(2*x,18*phi)
   const v=phi+turbulence*.011
   const belts=12*Math.sin(41*v)+7*Math.sin(118*v)+noise(8*v,32)*19+noise(v*204,1)*5
   const polar=clamp(Math.abs(phi)*1.3-.37)
   const lambert=clamp(lx*x+ly*y+lz*z)
   let lit=.063+lambert**.52
   const t=-phi/(ly*zAxis-lz*tilt)
   if(t>0)lit*=1-.76*clamp(band(Math.hypot(x+t*lx,(y+t*ly)/tilt)))
   const rim=24*(1-z)**3
   p[k]=(249+belts-48*polar)*lit+rim
   p[k+1]=(209+belts-18*polar)*lit+rim
   p[k+2]=(160+belts+27*polar)*lit+rim+7;p[k+3]=255
  }
  if(opacity&&(zRing>z||!Number.isFinite(z))){
   const delta=lx*x+ly*y+lz*zRing
   const shadow=delta<0?clamp((ringR*ringR-delta*delta-.96)*14):1
   const value=(.13+shadow*.85)*(.72+.21*opacity+noise(41*ringR,2)*.13+noise(182*ringR,33)*.08)
   const alpha=z2>0?opacity:1
   p[k]=p[k]*(1-alpha)+241*value*alpha
   p[k+1]=p[k+1]*(1-alpha)+217*value*alpha
   p[k+2]=p[k+2]*(1-alpha)+190*value*alpha
   p[k+3]=255*(z2>0?1:opacity)
  }
 }
 ctx.putImageData(rgba,0,0)
 return out
}

const prism=grain()
const render=(i,q)=>i===1?moon(prism,q):i===2?saturn(prism,q):deepSky(i,prism,q)
return {render,starTile,glow,spark,tint,random,clamp}
}
const {render,starTile,glow,spark,tint,random,clamp}=skyWorkshop()

// All destinations are in the same pannable composition.
const targets=[
 ['银河',0,0,2450,-.49],
 ['月球',1540,-130,425,0],
 ['土星',-1590,125,785,-.31],
 ['旋涡星系',535,1110,860,-.53],
 ['玫瑰星云',-520,-1110,905,.36]
]
const svg=path=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>'
const cross=svg('<path d="M5 5l14 14M19 5L5 19"/>')
const scope=svg('<circle cx="12" cy="12" r="7.4"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><circle cx="12" cy="12" r="1"/>')
const full=svg('<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/>')
const plus=svg('<path d="M5 12h14M12 5v14"/>'),minus=svg('<path d="M5 12h14"/>')
export function createSkyAtlas(onClose){
 const dialog=document.createElement('dialog')
 dialog.id='skyAtlas';dialog.setAttribute('aria-label','绵中天文台望远镜')
 dialog.innerHTML=
  '<canvas class="skyView" aria-label="拖动探索星空，用滚轮或双指缩放" tabindex="0"></canvas>'+
  '<div class="skyShade"></div>'+
  '<div class="skyBrand"><i>'+scope+'</i><div>绵中天文台<small>望远镜观测 · 艺术绘制</small></div></div>'+
  '<div class="skyExit"><button data-sky="hide" title="纯净视野 (H)" aria-label="纯净视野">'+full+'</button>'+
  '<button data-sky="leave" title="退出观测 (Esc)">'+cross+'<span>退出观测</span></button></div>'+
  '<div class="skyZoom"><button data-sky="in" aria-label="放大">'+plus+'</button><output></output>'+
  '<button data-sky="out" aria-label="缩小">'+minus+'</button>'+
  '<button data-sky="reset" title="对准当前天体 (R)" aria-label="对准当前天体">'+scope+'</button></div>'+
  '<div class="skyFinder"><div class="skyHints"><span>拖动寻星　·　滚轮缩放　·　按 1–5 定位</span><span>拖动寻星　·　双指缩放</span></div>'+
  '<div class="skyList">'+targets.map(([name],i)=>'<button data-sky="'+i+'" title="'+name+' ('+(i+1)+')"><canvas width="82" height="82"></canvas>'+name+'</button>').join('')+
  '</div></div><button class="skyRestore" data-sky="show" title="显示操作栏" aria-label="显示操作栏">'+scope+'</button>'
 document.body.append(dialog)
 const canvas=dialog.querySelector('.skyView'),ctx=canvas.getContext('2d',{alpha:false})
 const magnification=dialog.querySelector('output')
 const buttons=[...dialog.querySelectorAll('.skyList button')]
 const pointers=new Map(),reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const pose={x:0,y:0,z:1}
 let selected=0,base=1,width=1,height=1,ratio=1,worker,stars,patterns,bright=[]
 let textures=[],animate=0,load=0,flight
 function accept(i,texture){
  textures[i]?.close?.()
  textures[i]=texture
  const thumb=buttons[i].querySelector('canvas').getContext('2d')
  const scale=(i===0?172:i===2?80:i===1?72:117)/texture.width
  thumb.save();thumb.translate(41,41);thumb.rotate(targets[i][4])
  thumb.scale(scale,scale)
  thumb.fillStyle='#0b1c3a'
  thumb.fillRect(-41/scale,-41/scale,82/scale,82/scale)
  if(i!==1&&i!==2)thumb.globalCompositeOperation='lighter'
  thumb.drawImage(texture,-texture.width/2,-texture.height/2)
  thumb.restore()
  schedule()
 }
 function precache(){
  // Older browsers without OffscreenCanvas can still produce each picture
  // locally, in small successive passes at a lower resolution.
  function fallback(){
   worker?.terminate();worker=null
   let i=0
   function next(){
    if(!dialog.open)return
    accept(i,render(i,.68))
    if(++i<targets.length)load=setTimeout(next,90)
   }
   next()
  }
  if(typeof OffscreenCanvas==='undefined'||typeof Worker==='undefined')return fallback()
  const source='const make=('+skyWorkshop.toString()+')().render;'+
   'for (const q of [.26,1])for(let i=0;i<5;i++){'+
   'const image=make(i,q).transferToImageBitmap();postMessage({i,image,q},[image])}'
  const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
  try{
   const job=worker=new Worker(url)
   job.onmessage=({data:{i,image,q}})=>{
    if(worker!==job){image.close();return}
    accept(i,image)
    if(i===targets.length-1&&q===1){job.terminate();worker=null}
   }
   job.onerror=e=>{e.preventDefault();if(job===worker)fallback()}
  }catch{fallback()}finally{URL.revokeObjectURL(url)}
 }
 function resize(){
  if(!dialog.open)return
  width=canvas.clientWidth;height=canvas.clientHeight
  if(!width||!height)return
  ratio=Math.min(devicePixelRatio||1,2,2600/width,1900/height)
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)
  base=Math.min(width/775,height/790)
  draw()
 }
 function draw(){
  const s=pose.z*base,x=pose.x,y=pose.y
  ctx.setTransform(ratio,0,0,ratio,0,0)
  ctx.globalCompositeOperation='source-over'
  const sky=ctx.createLinearGradient(0,0,width,height)
  sky.addColorStop(0,'#050819');sky.addColorStop(.42,'#07112b');sky.addColorStop(.75,'#06122b');sky.addColorStop(1,'#100c24')
  ctx.fillStyle=sky;ctx.fillRect(0,0,width,height)
  ctx.translate(width/2,height/2);ctx.scale(s,s);ctx.translate(-x,-y)
  const rx=width/(2*s),ry=height/(2*s)
  ctx.globalCompositeOperation='lighter'
  ctx.fillStyle=patterns
  ctx.fillRect(x-rx,y-ry,2*rx,2*ry)
  for(const i of [0,3,4,1,2]){
   const [,cx,cy,w,angle]=targets[i]
   if(Math.abs(cx-x)>rx+w*.61||Math.abs(cy-y)>ry+w*.54)continue
   const t=textures[i]
   if(!t)continue
   const h=t.height*w/t.width
   ctx.save();ctx.translate(cx,cy);ctx.rotate(angle)
   if(i===1||i===2){
    glow(ctx,0,0,i===1?w*.99:w*.52,i===1?'#305383':'#583c2f')
    ctx.globalCompositeOperation='source-over'
   }
   ctx.drawImage(t,-w/2,-h/2,w,h)
   ctx.restore()
  }
  for(const star of bright){
   const [u,v,r,c,ray]=star
   if(Math.abs(u-x)>rx+30||Math.abs(v-y)>ry+30)continue
   if(Math.hypot(u-targets[1][1],v-targets[1][2])<222)continue
   if(Math.abs(u-targets[2][1])<402&&Math.abs(v-targets[2][2])<226)continue
   spark(ctx,u,v,r/(pose.z**.38),c,ray)
  }
  const label=+pose.z.toFixed(1)+'×'
  if(magnification.textContent!==label)magnification.textContent=label
  buttons.forEach((el,i)=>{
   const inside=Math.hypot(targets[i][1]-x,targets[i][2]-y)*pose.z<165
   if(inside)selected=i
   el.setAttribute('aria-pressed',String(inside))
  })
 }
 function refresh(now){
  animate=0
  if(!dialog.open)return
  if(flight){
   const a=clamp((now-flight.at)/flight.duration),q=a*a*(3-2*a)
   for(const key of ['x','y','z'])pose[key]=flight.from[key]*(1-q)+flight.to[key]*q
   pose.z-=.21*Math.sin(q*Math.PI)
   if(a>=1)flight=null
   else schedule()
  }
  draw()
 }
 function schedule(){if(!animate)animate=requestAnimationFrame(refresh)}
 function aim(i){
  const [,x,y]=targets[i]
  const to={x,y,z:1}
  flight=null
  if(reduced.matches)Object.assign(pose,to)
  else flight={from:{...pose},to,at:performance.now(),duration:690}
  selected=i
  schedule()
 }
 function move(dx,dy,mult=1,cx=width/2,cy=height/2){
  flight=null
  const s=base*pose.z
  pose.z=clamp(pose.z*mult,.7,4)
  const diff=1/s-1/(base*pose.z)
  pose.x=clamp(pose.x-dx/s+(cx-width/2)*diff,-2010,2010)
  pose.y=clamp(pose.y-dy/s+(cy-height/2)*diff,-1470,1470)
  schedule()
 }
 function location(){
  const a=[...pointers.values()],{x,y}=a[0]
  if(!a[1])return {x,y,d:0}
  return {x:(x+a[1].x)/2,y:(y+a[1].y)/2,d:Math.max(5,Math.hypot(x-a[1].x,y-a[1].y))}
 }
 canvas.onpointerdown=e=>{
  if(e.button!==0||pointers.size>=2)return
  e.preventDefault();flight=null
  canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)
 }
 canvas.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return
  const old=location()
  pointers.set(e.pointerId,e)
  const p=location()
  move(p.x-old.x,p.y-old.y,old.d?p.d/old.d:1,p.x,p.y)
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
 canvas.addEventListener('wheel',e=>{
  e.preventDefault()
  move(0,0,Math.exp(-clamp(e.deltaY*(e.deltaMode?24:1),-150,150)*.002),e.clientX,e.clientY)
 },{passive:false})
 function command(key){
  if(key==='leave')close()
  else if(key==='hide'||key==='show')dialog.classList.toggle('skyClean',key==='hide')
  else if(key==='in'||key==='out')move(0,0,key==='in'?1.25:.8)
  else if(key==='reset')aim(selected)
  else if(targets[+key])aim(+key)
 }
 dialog.onclick=e=>{
  const b=e.target.closest('[data-sky]')
  if(b)command(b.dataset.sky)
 }
 dialog.onkeydown=e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key==='Escape')close()
  else if(/^[1-5]$/.test(e.key))aim(+e.key-1)
  else if(e.key==='+'||e.key==='=')command('in')
  else if(e.key==='-')command('out')
  else if(e.code==='KeyH')dialog.classList.toggle('skyClean')
  else if(e.code==='KeyR')aim(selected)
  else if(e.key.startsWith('Arrow'))move(e.key==='ArrowLeft'?46:e.key==='ArrowRight'?-46:0,e.key==='ArrowUp'?46:e.key==='ArrowDown'?-46:0)
  else return
  e.preventDefault();e.stopPropagation()
 }
 dialog.oncancel=e=>{e.preventDefault();close()}
 function open(){
  if(dialog.open)return
  dialog.classList.remove('skyClean')
  dialog.showModal()
  canvas.focus({preventScroll:true})
  stars=starTile();patterns=ctx.createPattern(stars,'repeat')
  const rng=random(7021)
  for(let i=0;i<1220;i++)bright.push([rng()*6200-3100,rng()*4260-2130,.73+rng()**4*2.33,tint[i%5],i%4===0])
  selected=0;Object.assign(pose,{x:0,y:0,z:1})
  window.addEventListener('resize',resize)
  resize()
  precache()
 }
 function close(){
  if(!dialog.open)return
  dialog.close()
  cancelAnimationFrame(animate);clearTimeout(load);animate=0;flight=null
  window.removeEventListener('resize',resize);pointers.clear()
  ctx.fillStyle='#000';canvas.width=canvas.height=1
  worker?.terminate();worker=null
  textures.forEach(t=>t.close?.())
  patterns=stars=null;bright=[];textures=[]
  onClose?.()
 }
 return {open,close,get active(){return dialog.open}}
}

