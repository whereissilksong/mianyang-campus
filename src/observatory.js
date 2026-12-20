import * as T from 'three'
import {anchor,box,round,root,texture,plane} from './shapes.js'
import {telescope} from './telescope.js'
const tau=Math.PI*2
const navy='#172d46',trim='#567089',brass='#deaa66',ivory='#f5e0bd'
let hatch

// Generate the shell in arcs about X. The missing strip follows the
// telescope meridian through the zenith. No sheet spans the open aperture.
function shell(g){
 const arc=(r,a,b,c,d,n,m)=>{
  const pts=[],idx=[]
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const u=a+(b-a)*i/n,v=c+(d-c)*j/m,k=j*(n+1)+i
   pts.push(r*Math.sin(u),3.15+r*Math.cos(u)*Math.sin(v),-r*Math.cos(u)*Math.cos(v))
   if(j&&i)idx.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  return geo
 }
 const half=1.571,slot=.232,end=1.88
 const sections=[[-half,-slot,0,Math.PI,14,36],[slot,half,0,Math.PI,14,36],[-slot,slot,end,Math.PI,6,16]]
 function patch(r,material,coords){
  const obj=new T.Mesh(arc(r,...coords),material)
  obj.applyMatrix4(g);obj.castShadow=obj.receiveShadow=true
  obj.userData.noWalk=true;root.add(obj)
 }
 const metal=new T.MeshLambertMaterial({color:'#d3e2ea',side:T.DoubleSide})
 const liner=new T.MeshLambertMaterial({color:'#29435e',side:T.DoubleSide})
 const rib=new T.MeshLambertMaterial({color:'#728ba0',side:T.DoubleSide})
 hatch=new T.MeshLambertMaterial({color:'#9eb6c7',side:T.DoubleSide})
 patch(4.55,hatch,[-slot-.018,slot+.018,0,end+.012,6,22])
 for(const coords of sections){
  patch(4.51,metal,coords)
  patch(4.43,liner,coords)
 }
 for(const side of [-1,1]){
  for(let i=0;i<6;i++){
   const a=side*(slot+.011+i*.221),w=i?.006:.014
   patch(4.525,rib,[a-w,a+w,0,Math.PI,1,36])
   patch(4.412,rib,[a-w,a+w,0,Math.PI,1,36])
  }
 }
 for(let i=1;i<8;i++){
  const angle=i*Math.PI/8
  for(const s of [-1,1])patch(4.404,rib,[s*slot,s*half,angle-.004,angle+.004,16,1])
 }
 // Twin guide rails with a crosspiece above the shutter.
 for(const s of [-1,1]){
  const x=4.48*Math.sin(slot)*s
  const geom=new T.TorusGeometry(4.48*Math.cos(slot),.072,6,36,Math.PI)
  geom.rotateY(Math.PI/2);geom.translate(x,3.15,0)
  const mesh=new T.Mesh(geom,rib)
  mesh.applyMatrix4(g);mesh.userData.noWalk=true;root.add(mesh)
 }
 box(g,trim,0,7.24,1.34,2.13,.15,.18)
}
function chart(kind){
 // Instrument face and wall prints are artwork, not a live ephemeris.
 return texture(768,424,(c,w,h)=>{
  c.fillStyle=kind?'#152538':'#0d1e33';c.fillRect(0,0,w,h)
  c.fillStyle='#d9b880';c.font='bold 26px "Microsoft YaHei",sans-serif'
  c.fillText(['绵中天文台   /   观测控制','月相变化   /   LUNAR PHASES','深空星图   /   STAR ATLAS'][kind],30,51)
  c.strokeStyle='#40617b';c.lineWidth=2;c.beginPath();c.moveTo(30,75);c.lineTo(738,75);c.stroke()
  if(kind===1){
   for(let i=0;i<7;i++){
    const x=88+i*98
    c.fillStyle='#35465d';c.beginPath();c.arc(x,213,40,0,tau);c.fill()
    const phi=(i+1)*Math.PI/4
    c.fillStyle='#eee4ca'
    for(let y=-39;y<=39;y++){
     const edge=Math.sqrt(40**2-y*y),len=edge*(1-Math.cos(phi))
     c.fillRect(x+(i<4?edge-len:-edge),213+y,len,1.3)
    }
   }
   c.fillStyle='#92c6da';c.font='20px sans-serif'
   ;['蛾眉月','上弦月','盈凸月','满月','亏凸月','下弦月','残月'].forEach((s,i)=>c.fillText(s,58+98*i,300))
  }else{
   const x=kind?384:202,y=242,r=144
   for(let i=1;i<=4;i++){
    c.beginPath();c.ellipse(x,y,i*r*(kind?2.26:1)/4,i*r/4,0,0,tau);c.stroke()
   }
   for(let i=1;i<330;i++){
    const t=i*2.39996,rr=Math.sqrt(i/330)*r
    c.fillStyle=i%5?'#cdeafa':'#f4c67d';c.beginPath()
    c.arc(x+Math.cos(t)*rr*(kind?2.26:1),y+Math.sin(t)*rr,i%11?1.4:3,0,tau);c.fill()
   }
   if(!kind){
    c.strokeStyle='#ea987a';c.beginPath();c.arc(238,171,16,0,tau);c.stroke()
    ;['TRACKING   /   跟踪','ALT      +53° 00′','FOV      1° 30′','OPTICAL   •   READY'].forEach((s,i)=>{
     c.fillStyle=i?'#b4d5f4':'#74efdf';c.font='bold 25px monospace';c.fillText(s,399,159+i*58)
    })
   }
  }
 })
}
function station(g){
 const consoleFrame=anchor(0,0,-4.04,0,g)
 box(consoleFrame,navy,0,.41,0,2.14,.82,.72)
 box(consoleFrame,'#a57656',0,.84,0,2.24,.075,.8)
 for(let i=-1;i<=1;i++){
  box(consoleFrame,trim,.69*i,.45,.366,.64,.65,.025)
  box(consoleFrame,brass,.69*i,.72,.39,.14,.025,.03)
 }
 box(consoleFrame,navy,-.27,1,0,.14,.25,.14)
 box(consoleFrame,'#08172b',-.27,1.38,-.04,1.33,.76,.078)
 const screen=plane(consoleFrame,chart(0),-.27,1.38,.005,1.27,.70)
 screen.material.emissiveMap=screen.material.map;screen.material.emissive.set('#d6eafa')
 box(consoleFrame,navy,-.27,.893,.235,.94,.03,.232)
 for(let i=0;i<14;i++)for(let j=0;j<4;j++)box(consoleFrame,'#55708b',-.68+i*.063,.917,.16+j*.048,.055,.018,.04)
 box(consoleFrame,navy,.75,1.08,-.025,.51,.39,.48)
 for(let i=0;i<4;i++){
  box(consoleFrame,'#7696a9',.71,1.22-i*.08,.224,.29,.019,.022)
  box(consoleFrame,ivory,.948,1.22-i*.08,.225,.021,.021,.024,0,'light')
 }
 for(const side of [-1,1]){
  const rack=anchor(0,0,0,side*61,g)
  for(const x of [-.68,.68])box(rack,trim,x,.41,-4.17,.11,.82,.56)
  box(rack,'#9b6446',0,.8,-4.17,1.62,.08,.59)
  box(rack,navy,0,.32,-4.17,1.45,.07,.49)
  for(let i=0;i<8;i++){
   const h=.23+.041*(i%3)
   box(rack,[brass,trim,'#ac5b49',ivory][i%4],-.57+i*.127,.36+h/2,-4.1,.112,h,.25)
  }
  if(side<0)for(let i=0;i<4;i++){
   const x=-.5+i*.33
   round(rack,navy,x,.94,-4.16,.20,.2)
   round(rack,brass,x,1.04,-4.16,.215,.036)
   round(rack,trim,x,1.08,-4.16,.15,.06)
  }
  else{
   box(rack,navy,0,.98,-4.1,1.02,.27,.42)
   box(rack,trim,0,1.08,-4.1,1.04,.045,.44)
   for(const x of [-.31,.31])box(rack,brass,x,1.05,-3.87,.075,.113,.042)
  }
  box(rack,brass,0,1.44,-4.50,1.46,.81,.046)
  plane(rack,chart(side<0?1:2),0,1.44,-4.471,1.41,.76)
 }
}

export function observatory(g){
 shell(g)
 const pane=new T.MeshLambertMaterial({color:'#618595',transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide})
 const stripe=new T.PlaneGeometry(1.20,.82)
 for(let n=0;n<24;n++){
  const s=anchor(0,0,0,n*15,g)
  box(s,'#b54a34',0,.94,4.775,1.272,1.88,.25)
  box(s,navy,0,.95,4.614,1.222,1.9,.08)
  box(s,trim,0,.112,4.544,1.211,.15,.063)
  // Keep the window sill within the standing capsule's wall probe.
  box(s,brass,0,1.751,4.567,1.222,.045,.042)
  box(s,'#85342a',.628,2.30,4.764,.108,.94,.22,-7.5)
  box(s,trim,0,2.806,4.73,1.265,.154,.285)
  box(s,ivory,0,3.017,4.726,1.294,.279,.482)
  box(s,navy,0,3.117,4.46,1.19,.22,.192)
  box(s,trim,0,2.927,4.44,1.185,.096,.18)
  if(n%3===1){
   box(s,'#92443c',0,2.85,4.40,.51,.11,.10)
   box(s,'#ffd9a8',0,2.826,4.337,.386,.049,.047,0,'light')
  }
  const window=new T.Mesh(stripe,pane)
  window.position.set(0,2.31,4.73);window.applyMatrix4(s)
  root.add(window)
 }
 // Inlaid compass and brass bearing scale stay clear of the stair well.
 for(let i=0;i<64;i++){
  const s=anchor(0,0,0,i*360/64,g)
  box(s,i%8?trim:brass,0,.012,1.095,.112,.016,.033)
  box(s,brass,0,.013,.996,.021,.014,i%8?.052:.153)
 }
 station(g);telescope(g)
}

export function shiftDome(on){
 if(hatch)hatch.visible=!on
}

