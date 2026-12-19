import * as T from 'three'
import {anchor,box,root,sign} from './shapes.js'
import {X,Z} from './places.js'
import {academicLayout,clinicGable,clinicLength as length,clinicDepth} from './academic-layout.js'

// Local +X runs from the dorm-side road to the end wall of 铭志楼.
// The ridge is visible from above. Window divisions and signs are estimates.
const half=clinicDepth/2,brick='#b34c37',cream='#fff1da',frame='#cdd9d9',teal='#237878'

function pitchedRoof(g){
 const eave=7.36,rise=1.42,span=half+.37
 const profile=new T.Shape()
 profile.moveTo(-span,eave);profile.lineTo(0,eave+rise);profile.lineTo(span,eave);profile.closePath()
 const geo=new T.ExtrudeGeometry(profile,{depth:length-.04,bevelEnabled:false})
 geo.rotateY(Math.PI/2)
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({color:brick}))
 mesh.applyMatrix4(g);mesh.receiveShadow=mesh.castShadow=true;root.add(mesh)
 const slope=Math.hypot(span,rise),pitch=Math.atan2(rise,span)*180/Math.PI
 const mid=(length-.42)/2
 for(const side of [-1,1]){
  const z=side*span/2,y=eave+rise/2
  box(g,'#ac4334',mid,y,z,length+.26,.14,slope,0,'body',0,pitch*side)
  for(let j=0;j<46;j++){
   box(g,j%2?'#be5741':'#c3604d',.04+j*.48,y+.08,z,.065,.055,slope,0,'body',0,pitch*side)
  }
  box(g,cream,-.34,y,z,.17,.24,slope+.08,0,'body',0,pitch*side)
  box(g,cream,mid,eave-.045,side*span,length+.26,.2,.13)
 }
 box(g,'#efdbcb',mid,eave+rise+.08,0,length+.38,.18,.27)
}

function opening(g,x,y,z,w,h,door=false){
 box(g,frame,x,y,z,w+.16,h+.16,.13)
 box(g,door?'#214861':'#3e7187',x,y,z+.072,w,h,.05,0,'windows')
 box(g,frame,x,y,z+.125,.056,h,.067)
 box(g,frame,x,y+h/2-.41,z+.125,w,.056,.067)
 if(door){
  for(const s of [-1,1])box(g,cream,x+s*.12,y-.21,z+.192,.043,.53,.066)
 }else{
  box(g,cream,x,y-h/2-.08,z+.08,w+.24,.105,.24)
 }
}

export function clinic(){
 const [u,v,a]=clinicGable,g=anchor(X(u),academicLayout.clinic.base,Z(v),a)
 const back=anchor(0,0,0,180,g),end=anchor(0,0,0,90,g)
 // Return the cornices into the taller building, leaving its pilaster trim exposed.
 const w=length-.025
 box(g,brick,w/2,3.65,0,w,7.42,clinicDepth)
 box(g,'#c2b5a6',w/2,.18,0,w+.12,.31,clinicDepth+.16)
 for(const y of [3.6,7.23])box(g,cream,w/2-.11,y,0,w+.055,.205,clinicDepth+.44)
 pitchedRoof(g)

 const bay=length/6
 for(let j=0;j<6;j++){
  const x=(j+.5)*bay
  opening(g,x,5.42,half+.04,2.35,1.66)
  for(const y of [1.95,5.51])opening(back,-x,y,half+.04,2.16,1.73)
  const door=j===3
  opening(g,x,door?1.38:1.56,half+.04,door?2.04:2.97,door?2.36:2)
  if(!door){
   box(g,'#e7d2b1',x,1.11,half+.17,2.97,.093,.045)
   box(g,'#b74932',x,.94,half+.17,2.97,.22,.045)
  }
 }
 for(const y of [1.91,5.51])for(const x of [-1.82,1.82])opening(end,x,y,.04,2.15,1.74)

 // A single storefront occupies the entire ground floor.
 const canopy=length-.22
 box(g,'#b03b29',length/2,3.2,half+.47,canopy,.14,1.22,0,'body',0,11)
 box(g,'#b03b29',length/2,3.09,half+1.07,canopy,.34,.11)
 box(g,cream,length/2,2.94,half+1.08,canopy,.045,.13)
 box(g,'#892f23',3.5*bay,3.15,half+1.11,4.1,.83,.14)
 sign(g,'小卖部',3.5*bay,3.15,half+1.19,3.6,.76,'#ffedbb','#a53a2c')

 // The clinic belongs exclusively to the upper storey. Mount the sign
 // on the lintel above the second-floor windows, below the white eaves.
 const mid=length/2,lintel=6.74
 box(g,teal,mid,lintel,half+.10,4.28,.76,.20)
 box(g,cream,mid-1.66,lintel,half+.22,.52,.15,.07)
 box(g,cream,mid-1.66,lintel,half+.22,.15,.52,.07)
 sign(g,'校医院',mid+.38,lintel,half+.21,3.12,.71,'#ffffff',teal)
}
