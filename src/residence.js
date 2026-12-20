import {schoolWing} from './school-floors.js'
import {entranceWing} from './dorm-entry.js'
import * as T from 'three'
import {dormWindows,aviationEntry} from './dorm-facades.js'
import {anchor,onMap,box,round,shape,root,sign,tree,texture,plane} from './shapes.js'
import {unit} from './places.js'
import {court,fromCourt,floor,residenceLayout,passageHalfWidth} from './residence-layout.js'

const brick='#b65443', trim='#8e3a32', stone='#f2eeea', rail='#218fc1'
const roof='#68727e', glass='#376382', top=floor*6

// A circular segment projecting into the garden, cut on the line of the gallery.
// The inner crescent has a solid roof. The outer corridor has open sides.
// Mitre both inclined legs on the same vertical plane. The end sections
// are level at the foot and meet face-to-face at the ridge.
function stairFrame(g){
  const v=[],rise=16.12,foot=11.2,half=.53
  const panel=(a,b,c,d)=>v.push(...a,...b,...c,...c,...d,...a)
  for(const s of [-1,1]){
    const toe=(i,j)=>[s*(foot+i*half),.06,7.4+j*.56]
    const ridge=(i,j)=>[0,rise*(1+i*half/foot),2.2+j*.56]
    for(const k of [-1,1]){
      panel(toe(k,-1),toe(k,1),ridge(k,1),ridge(k,-1))
      panel(toe(-1,k),toe(1,k),ridge(1,k),ridge(-1,k))
    }
    panel(toe(-1,-1),toe(-1,1),toe(1,1),toe(1,-1))
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
  geo.computeVertexNormals()
  const braces=new T.Mesh(geo,new T.MeshLambertMaterial({color:stone,side:T.DoubleSide}))
  braces.applyMatrix4(g)
  braces.name='风华苑 · 弧梯三角斜柱'
  braces.castShadow=braces.receiveShadow=true
  root.add(braces)
}
function terraces(site){
  const frames=[]
  for(const side of [-1,1])for(const end of [-1,1]){
    frames.push(anchor(side*29,0,end*18,side*90,site))
  }
  const R=15.8, inset=5.8, inner=R-2.45
  function band(r,inside,rows){
    const profile=new T.Shape()
    function arc(radius,reverse){
      const limit=Math.acos(inset/radius)
      for(let i=0;i<=32;i++){
        const a=limit*(i/16-1)*(reverse?-1:1)
        const x=radius*Math.sin(a), y=inset-radius*Math.cos(a)
        if(i===0&&!reverse)profile.moveTo(x,y)
        else profile.lineTo(x,y)
      }
    }
    arc(r,false)
    if(inside)arc(inside,true)
    profile.closePath()
    const geom=new T.ExtrudeGeometry(profile,{depth:1,bevelEnabled:false})
    geom.rotateX(-Math.PI/2)
    const mesh=new T.InstancedMesh(geom,new T.MeshLambertMaterial(),frames.length*rows.length)
    let index=0
    for(const g of frames)for(const [y,h,color] of rows){
      mesh.setMatrixAt(index,anchor(0,y,0,0,g).scale(new T.Vector3(1,h,1)))
      mesh.setColorAt(index++,new T.Color(color))
    }
    mesh.castShadow=mesh.receiveShadow=true
    root.add(mesh)
  }
  const floors=[1,2,3].map(i=>i*floor)
  // A roof over the stairwell, with openings between the lower landings.
  band(inner,0,[[3*floor-.35,.19,stone],[3*floor-.16,.17,roof]])
  band(R,inner-.08,floors.map(y=>[y-.2,.24,stone]))
  band(R-.04,R-.27,floors.map(y=>[y+.04,.57,brick]))
  band(R-.03,R-.17,floors.flatMap(y=>[[y+.73,.085,rail],[y+1,.1,rail]]))
  band(inner+.13,inner-.05,[[3*floor+.04,.23,stone]])
  for(const g of frames){
    for(let i=-8;i<=8;i++){
      const a=i*.148,x=Math.sin(a),z=Math.cos(a)
      if(i%2===0&&Math.abs(i)!==4)
        round(g,brick,15.37*x,1.5*floor,15.37*z-inset,.38,3*floor)
      for(const y of floors)round(g,rail,15.7*x,y+.82,15.7*z-inset,.09,.44)
    }
    // Offset the return flight so the outside landing has full headroom.
    // The two arms of the A run continuously to their common ridge, leaning
    // inwards in plan as well as in elevation, as seen above the curved roof.
    for(let level=0;level<2;level++){
      const sign=level%2?-1:1,y=level*floor,lane=level?3.63:1.37
      for(let j=0;j<20;j++){
        const x=sign*(j-9.5)*.65,h=y+(j+1)*floor/20
        // Both flights extend below the courtyard. The base of the
        // upper return stops at the edge of the lower lane.
        box(g,'#c3b7a5',x,(h-.24)/2,lane,.65,h,2.14)
        box(g,j%2?'#d4c6b7':'#dfd4c6',x,h-.06,lane,.65,.12,2.16)
        box(g,stone,x-sign*.29,h-.022,lane,.061,.045,2.16)
        if(j%2===0)round(g,rail,x,h+.47,lane+1.02,.061,.98)
      }
      box(g,rail,0,y+floor/2+1.02,lane+1.02,13.43,.079,.083,0,'body',sign*14.66)
      const landingZ=level?3.95:2.72,depth=level?2.86:5.46
      box(g,'#c3b7a5',sign*7.88,(y+floor-.32)/2,landingZ,2.76,y+floor-.08,depth-.015)
      box(g,stone,sign*7.88,y+floor-.10,landingZ,2.76,.2,depth)
      if(level===1){
        box(g,rail,0,y+floor/2+1.02,lane-1.02,13.43,.079,.083,0,'body',-14.66)
        for(let j=0;j<20;j+=2)round(g,rail,(9.5-j)*.65,y+(j+1)*floor/20+.47,lane-1.02,.061,.98)
      }
    }
    stairFrame(g)
    const rise=16.12,run=Math.hypot(11.2,5.2)
    for(const s of [-1,1]){
      const angle=Math.atan2(5.2,11.2*s)*180/Math.PI
      const frame=anchor(0,0,2.2,angle,g)
      box(frame,'#d8d2c6',run,.17,0,1.11,.27,1.24)
      const roofY=3*floor,base=run*(1-roofY/rise)
      const face=new T.Shape()
      face.moveTo(0,roofY);face.lineTo(base,roofY);face.lineTo(0,rise);face.closePath()
      const triangle=new T.Mesh(new T.ExtrudeGeometry(face,{depth:.44,bevelEnabled:false}),
        new T.MeshLambertMaterial({color:brick}))
      triangle.applyMatrix4(anchor(0,0,-.22,0,frame))
      triangle.castShadow=triangle.receiveShadow=true;root.add(triangle)
    }
  }
}

// A recessed passage behind the raised brick parapet. The rail returns around
// the free end of the entrance wings and into the side passage at mid-court.
function gallery(g,w,d,rounded=0,opening=0,levels=6){
  const z=d/2, rear=z-2.25
  const bays=Math.round(w/4)
  for(let f=0;f<levels;f++){
    const y=f*floor
    for(let i=0;i<bays;i++){
      const x=w*((i+.5)/bays-.5)
      if(opening&&f===0&&Math.abs(x)<opening+1.25)continue
      box(g,i%2?'#496b7c':'#355668',x-.66,y+1.21,rear+.04,1.06,2.33,.12,0,'windows')
      box(g,'#7196a6',x+.67,y+1.64,rear+.04,1.04,1.13,.12,0,'windows')
      box(g,stone,x,y+floor-.31,z-1.2,.18,.23,2.35)
    }
    for(const [dy,h,depth,c] of [[-.1,.22,2.34,stone],[.31,.61,.25,brick],[.71,.08,.13,rail],[1,.1,.13,rail]]){
      const y1=y+floor+dy
      box(g,c,0,y1,z-depth/2,w,h,depth)
      if(rounded){
        const radius=1.17
        if(c!==rail)round(g,c,rounded*w/2,y1,z-radius,2*radius,h)
        else for(let j=0;j<8;j++){
          const a=(j+.5)*Math.PI/8
          box(g,rail,rounded*(w/2+radius*Math.sin(a)),y1,z+radius*(Math.cos(a)-1),.51,h,.1,-rounded*a*180/Math.PI)
        }
      }
    }
    for(let i=0;i<=bays*2;i++)box(g,rail,w*(i/(2*bays)-.5),y+floor+.82,z-.065,.078,.4,.08)
  }
}
function windows(g,w,d,floors,bays,skip=()=>false){
  for(let i=0;i<bays;i++){
    const x=w*((i+.5)/bays-.5), span=Math.min(w/bays*.61,2.8)
    for(let f=0;f<floors;f++){
      if(skip(x,f))continue
      const y=f*floor+1.76
      box(g,'#f5ede4',x,y,d/2+.045,span+.19,1.99,.14)
      box(g,f%3===0?'#365c77':glass,x,y,d/2+.13,span,1.79,.08,0,'windows')
      box(g,stone,x,y,d/2+.18,.077,1.8,.08)
    }
  }
}
function tower(g,x,z,w,d,h,flat=roof){
  box(g,trim,x,h+1.43,z,w,3,d)
  box(g,stone,x,h+2.95,z,w+.3,.24,d+.3)
  box(g,flat,x,h+3.11,z,w-.34,.12,d-.34)
  box(g,glass,x,h+1.68,z+d/2+.03,w*.6,.84,.11,0,'windows')
}
function hall(g,w,d,tip=0,annex=false,opening=0,entryWing=false){
  const levels=entryWing?4:6,top=levels*floor
  // Split both the brick shell and the recessed door wall. The lintel and
  // the five storeys above are continuous across the pass-through.
  function wall(color,z,depth,bottom){
    if(!opening){
      box(g,color,0,(top+bottom)/2,z,w,top-bottom,depth)
      return
    }
    const side=w/2-opening,soffit=floor-.2
    for(const s of [-1,1])box(g,color,s*(opening+side/2),(soffit+bottom)/2,z,side,soffit-bottom,depth)
    box(g,color,0,(top+soffit)/2,z,w,top-soffit,depth)
  }
  wall(brick,-1.13,d-2.26,-.6)
  wall('#e2d5be',d/2-2.34,.18,0)
  const back=anchor(0,0,0,180,g)
  if(!entryWing)windows(back,w,d,levels,Math.round(w/4),(x,f)=>
    (opening&&f===0&&Math.abs(x)<opening+1.5)||(annex&&f<5&&Math.abs(x+1.5)<8.56))
  for(let i=1;i<=levels;i++){
    const cut=annex&&i<=5?.115:0
    box(g,stone,0,i*floor-.1,-1.17+cut/2,w+.1,.18,d-2.11-cut)
  }
  box(g,stone,0,top+.15,-1.1,w,.3,d-2.2)
  box(g,roof,0,top+.3,-1.1,w-.54,.17,d-2.83)
  gallery(g,w,d,tip,opening,levels)
}
function throughHall(rear){
  const a=passageHalfWidth
  hall(rear,58,15,0,false,a)
  // Keep the opening below the name board unobstructed, with the same
  // soffit, reveals and pier spacing on the two sides of the bay.
  box(rear,stone,0,3.175,-1.13,2*a,.05,12.74)
  for(const s of [-1,1]){
    box(rear,'#e2d5be',s*(a-.04),1.58,-1.13,.08,3.16,12.74)
    box(rear,'#b9afa0',s*(a-.09),.375,-1.13,.04,.75,12.74)
    for(const z of [-7.34,-3.16,1.02,5.2,7.26]){
      box(rear,stone,s*(a-.06),1.59,z,.43,3.18,.46)
      box(rear,'#b9afa0',s*(a-.06),.24,z,.46,.48,.49)
    }
  }
  for(const z of [-7.34,-3.16,1.02,5.2,7.26])box(rear,stone,0,3.055,z,2*a,.23,.46)
  for(const z of [-5.25,-1.07,3.11])for(const x of [-1.93,1.93]){
    box(rear,'#939a9a',x,3.11,z,1.31,.08,.25)
    box(rear,'#fff8df',x,3.058,z,1.24,.024,.19,0,'light')
  }
  sign(rear,'风 华 苑',0,3.66,7.54,5.3,.76)
}
function dorms(site){
  for(const s of [-1,1]){
    for(const e of [-1,1]){
      const g=anchor(s*36.5,0,e*26.5,s*90,site)
      const id=e>0?(s>0?'dorm1':'dorm2'):(s<0?'dorm3':'dorm4')
      schoolWing(g,{id,w:50,d:15,n:6,pitch:floor,colour:brick,x:e*s*7.75})
      box(g,stone,0,top+.15,-1.1,50,.3,12.8)
      box(g,roof,0,top+.3,-1.1,49.46,.17,12.17)
      const end=anchor(e*s*25,0,-1.1,-e*s*90,g)
      windows(end,12.8,0,6,3)
      tower(g,e*s*17,-.8,5.1,11.7,top)
      tower(g,-e*s*16.3,-.8,4.6,10.6,top)
      for(let i=0;i<3;i++)box(g,'#bcc4c7',-e*s*(20.3+i*1.44),top+.9,-4,1.02,.97,1.56)
    }
    const wing=anchor(20.8*s,0,44,180,site)
    hall(wing,16.4,15,0,false,0,true)
    box(wing,brick,s*6,4*floor+.83,-.64,4.03,1.18,10.28)
    box(wing,stone,s*6,4*floor+1.43,-.64,4.25,.13,10.53)
    box(wing,roof,s*6,4*floor+1.51,-.64,3.89,.086,10.1)
    entranceWing(site,s)
    const door=anchor(s*13.1,0,37.43,180,site)
    box(door,trim,0,1.39,5.43,3.54,2.78,.25)
    for(const dx of [-.76,.76])box(door,'#486574',dx,1.46,5.58,1.37,2.34,.077,0,'windows')
    box(door,'#c52839',0,3.03,9.02,7.45,.24,3.37,0,'body',0,8)
    box(door,'#b82035',0,2.66,10.64,7.5,.34,.15)
    for(const off of [-3.5,3.5])round(door,trim,off,1.4,10.51,.16,2.8)
  }
  const rear=anchor(0,0,-44,0,site)
  throughHall(rear)
  for(const x of [-24,24])tower(rear,x,-2,4.66,10.5,top)
  // Secondary projection on the side facing the hill.
  const side=anchor(48.5,0,28,-90,site)
  block(side,14,9,5,roof,{shared:-1})
  terraces(site)
}

// Secondary buildings beyond the end of the court. Only some elevations can
// be seen from the aerial. Repetitive windows are inferred on the hidden sides.
function block(g,w,d,n,c,{shared=0,flush=shared,skip=()=>false,front=''}={}){
  const h=n*floor
  box(g,brick,0,h*.5-.25,0,w,h+.5,d)
  // Trim the floor bands flush on the adjoining wall.
  const edge=flush?1:2
  for(let f=1;f<=n;f++)box(g,stone,0,f*floor-.085,-flush*.06,w+.24,.17,d+.12*edge)
  box(g,stone,0,h+.26,-flush*.01,w+.04,.54,d+.02*edge)
  box(g,c,0,h+.54,0,w-.67,.12,d-.64)
  for(const side of [-1,1]){
    if(side>0||front!=='dorm5')windows(anchor(0,0,0,side*90,g),d,w,n,Math.round(d/4.8))
    if(side!==shared&&(side>0||front!=='dorm6')){
      windows(anchor(0,0,0,side<0?180:0,g),w,d,n,Math.round(w/4.4),x=>skip(x*side,side))
    }
  }
}
function lettering(g,text,x,y,z,width,height,color,vertical=false){
  const map=texture(vertical?128:1024,vertical?768:128,(c,w,h)=>{
    c.fillStyle=color;c.textBaseline='middle';c.textAlign='center'
    c.font='bold 111px Microsoft YaHei'
    if(vertical)[...text].forEach((char,i)=>c.fillText(char,w/2,(i+.5)*h/text.length))
    else c.fillText(text,w/2,h/2,w)
  })
  plane(g,map,x,y,z,width,height)
}
// Lay out the external walls only. The short wing is flush with the
// street gable, with no windows or roof trim hidden at the internal joint.
function residencePair(id){
 const avi=id==='dorm5', [main,wing]=residenceLayout[id].parts
 const [u,v,L,D,a,n]=main,w=L*unit,d=D*unit,h=n*floor
 const W=wing[2]*unit,B=wing[3]*unit,s=avi?-1:1
 const g=onMap(u,v,a),roofTone=avi?'#5e6874':'#d6c7ac'
 const wall=(x,z,yaw,width,options)=>dormWindows(anchor(x,0,z,yaw,g),width,n,options)
 const brickTone=avi?'#ad4e40':'#a84c43'
 function mass(x,z,w,d){
   box(g,brickTone,x,h/2-.31,z,w,h+.62,d)
   box(g,roofTone,x,h+.055,z,w,.11,d)
 }
 schoolWing(g,{id,w,d,n,pitch:floor,colour:brickTone,closed:true,avi,door:W/2,x:avi?0:W/2,ends:avi?[.38,3.3]:[W+.18,.38],y0:avi?.46:.18})
 box(g,roofTone,0,h+.055,0,w,.11,d)
 mass((W-w)/2,s*(B+d)/2,W,B)
 const left=-w/2,corner=left+W
 const back=(x,z,side,len,opt)=>wall(x,z,side>0?0:180,len,opt)
 if(avi)back(0,d/2,1,w,{bays:12,style:'plain'})
 else back(W/2,d/2,1,w-W,{bays:5,name:'憩心园',nameTop:5,omit:(j,k)=>j===2&&k===0})
 back((W-w)/2,s*(d/2+B),s,W,{style:'slit',bays:3})
 wall(left,s*B/2,90,d+B,{bays:5})
 wall(corner,s*(d+B)/2,-90,B,{bays:2})
 if(avi)aviationEntry(anchor(w/2,0,0,-90,g),d,n)
 else{
   wall(w/2,0,-90,d,{bays:3,style:'plain'})
   const door=anchor(W/2,0,d/2,0,g)
   for(const t of [-1,1])box(door,'#f1e6d3',t*1.51,1.44,.075,.32,2.88,.15)
   box(door,'#d2c7b6',0,3,.47,3.72,.16,.97)
 }
 // A low parapet follows the actual six-sided outline of each roof.
 const loop=[[left,-s*d/2],[w/2,-s*d/2],[w/2,s*d/2],[corner,s*d/2],[corner,s*(d/2+B)],[left,s*(d/2+B)]]
 for(let i=0;i<loop.length;i++){
   const [x,z]=loop[i],[X,Z]=loop[(i+1)%loop.length]
   const f=anchor((x+X)/2,h,(z+Z)/2,x===X?90:0,g)
   const len=Math.hypot(X-x,Z-z)
   box(f,brickTone,0,.455,0,len+.06,.91,.32)
   box(f,stone,0,.97,0,len+.39,.12,.42)
 }
 for(const x of [avi?-17.25:-13.6,avi?16.2:14.4]){
   const z=avi?3.5:2.2
   box(g,brickTone,x,h+1.32,z,4.3,2.48,9.5)
   box(g,stone,x,h+2.59,z,4.6,.16,9.76)
   box(g,roofTone,x,h+2.71,z,4.31,.1,9.54)
   box(g,glass,x,h+1.65,z+4.8,1.26,.88,.14,0,'windows')
 }
 if(avi){
   for(let i=-3;i<=3;i++){
     const x=-5.5+i*1.18
     box(g,'#bfcbd0',x,h+.57,-3.45,.92,.95,3.15)
     for(const j of [-1,1])round(g,'#7c8c92',x,h+1.065,-3.45+j*.78,.68,.06)
   }
 }
}
function rearBuildings(){
  residencePair('dorm5');residencePair('dorm6')
  const [u,v,l,b,a,n]=residenceLayout.service.parts[0]
  const g=onMap(u,v,a),w=l*unit,d=b*unit,deck='#d8cbb0'
  block(g,w,d,n,deck)
  box(g,'#e8dac2',0,n*floor+.69,0,w*.78,.25,d*.5)
  for(const x of [-10,-6,6,10])round(g,stone,x,1.7,d/2+2,.56,3.4)
  box(g,glass,0,1.55,d/2+.2,6.5,3.1,.5,0,'windows')
  box(g,stone,0,3.29,d/2+1.24,w*.94,.27,2.95)
  box(g,trim,0,3.91,d/2+2.38,w*.94,1.1,.65)
  sign(g,'校服服务中心',0,3.91,d/2+2.72,9,1.04)
}

function paving(c){
  c.fillStyle='#dddcd6'
  c.fillRect(-30,-39,60,98)
  c.fillStyle='#c3c5bd'
  for(let x=-30;x<30;x+=1.5)c.fillRect(x,-39,.05,98)
  for(let z=-39;z<59;z+=1.5)c.fillRect(-30,z,60,.05)
  c.fillStyle='#b3857a'
  for(const s of [-1,1]){
    c.fillRect(11.8*s,-39,.24,98)
    c.fillRect(12.55*s,-39,.09,98)
    c.fillRect(s<0?-30:12,-.15,18,.3)
    c.fillRect(s<0?-30:12,34,18,.3)
  }
  c.fillStyle='#eae5d6'
  c.beginPath();c.arc(0,0,13,0,2*Math.PI);c.fill()
  c.lineWidth=.4;c.strokeStyle='#c7c8b6'
  c.fillStyle='#80a848'
  for(const s of [-1,1]){
    c.save();c.scale(s,s)
    c.beginPath()
    c.moveTo(9.4,-1.15)
    c.arc(0,0,10.7,-.105,-Math.PI+.105,true)
    c.closePath();c.fill();c.stroke()
    c.restore()
  }
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    c.beginPath();c.moveTo(10,-30)
    c.bezierCurveTo(10,-13,9,-10,5,-12)
    c.bezierCurveTo(2,-13,1,-21,1.6,-29)
    c.quadraticCurveTo(1.6,-33,10,-30)
    c.fill();c.stroke();c.restore()
  }
  c.beginPath();c.moveTo(-10,14);c.lineTo(10,14);c.lineTo(10,25)
  c.bezierCurveTo(10,37,-10,37,-10,25);c.closePath();c.fill();c.stroke()
  c.fillStyle='#e6e4db'
  c.save();c.translate(0,21.8);c.rotate(.7);c.fillRect(-15,-1.1,30,2.2);c.restore()
}
function garden(site){
  // End the broad slab at the return wings. The wide apron in front of the two poster cases extends
  // beyond them to meet the sloping promenade.
  function paved(z,w,d){
    const map=texture(Math.ceil(w*13),Math.ceil(d*13),(c,W,H)=>{
      c.scale(W/w,H/d)
      c.translate(w/2,d/2-z)
      paving(c)
    })
    // The street-side end of the apron projects over the descending lawn.
    const depth=z>51.5?1.16:.40
    box(site,'#c9c6bb',0,.06-depth/2,z,w,depth,d)
    plane(site,map,0,.09,z,w,d,0,true)
  }
  paved(0,58,73)
  paved(44,25.2,15)
  paved(55.25,58,7.5)
  const plant=(x,z,s)=>tree(...fromCourt(x,z),s)
  function hedge(x,z,w,d,color='#478251',angle=0){
    box(site,color,x,.53,z,w,.9,d,angle,'leaves')
  }
  for(const s of [-1,1]){
    hedge(s*18.5,-33.7,11.8,2)
    hedge(s*6,-30.45,7.1,.91)
    hedge(s*9.24,-22,.9,15)
    hedge(s*9.39,20.15,.81,11)
    for(let j=0;j<4;j++)plant(s*(4.7+j%2*2.25),-28.4+j*4.5,1.16+.24*(j%2))
    for(let j=0;j<4;j++){
      const z=j*4.6+12.8
      round(site,'#b8b8ad',12.23*s,.15,z,2.13,.16)
      round(site,'#83a654',12.23*s,.25,z,1.84,.12)
      plant(12.23*s,z,.55+j%2*.12)
    }
    for(let j=0;j<=12;j++){
      const a=(j/12*.88+.06)*Math.PI
      hedge(Math.cos(a)*9.72,Math.sin(a)*9.72*s,2.28,1.02,j%3===0?'#81973f':'#427842',s*(a*180/Math.PI-90))
    }
    for(const z of [-10.85,13]){
      const x=s*7.63
      round(site,'#586678',x,2.51,z,.135,5.04)
      round(site,'#fff4c7',x,5.08,z,.69,.21,.69,'light')
      round(site,'#444f5a',x,5.23,z,.94,.12)
    }
    for(const [x,z] of [[5.5,-5.4],[3.7,6.6],[7.8,2]])plant(s*x,z,s===1?1.04:.85)
  }
  plant(-5,23,1.17);plant(5.54,17.72,.92)
  for(const x of [-2.1,0,2.1])tree(...fromCourt(x,28.5),x===0?1.37:1.1,'fir')
  shape(site,'shrub','#bab9ab',0,.95,32.1,5.9,3.2,2.75,0,'body',13)
  lettering(site,'风华苑',0,1.15,33.52,2.74,.75,'#ab3026')
  round(site,'#f4e5ca',0,.18,0,6.72,.21)
  round(site,'#cdb58f',0,.47,0,5.82,.49)
  round(site,'#6bbec6',0,.73,0,5.42,.12)
  for(const [y,r] of [[1.44,3.7],[2.36,2.58],[3.23,1.36]]){
    round(site,'#ebd6b6',0,y-.47,0,r*.25,.94)
    shape(site,'pedestal','#fff1db',0,y,0,r,.38,r)
    round(site,'#77c3cc',0,y+.2,0,r*.93,.065)
  }
  shape(site,'ball','#fff5d9',0,3.75,0,.59,.7,.59)
}

export function residence(){
  const site=onMap(...court)
  dorms(site)
  garden(site)
  rearBuildings()
}
