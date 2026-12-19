import * as T from 'three'
import {flights,stairLink,shortcut} from './hill.js'
import {X,Z,rad} from './places.js'
import {anchor,box,root,shape} from './shapes.js'

const width=2.48,half=width/2,depth=3.2
const direction=({x,z,u,v})=>Math.atan2(v-z,u-x)

// The stairs change heading slightly. The landing is drawn along the
// bisector, but each end meets the exact tread and rail line of its flight.
function middleLanding(){
 const [down,up]=flights,[u,v]=shortcut[1]
 const angle=(direction(down)+direction(up))/2
 const g=anchor(X(u),stairLink(0,1,true),Z(v),angle/rad)
 function end(f,x,z){
  const a=direction(f)-angle
  return [x*Math.cos(a)-z*Math.sin(a),x*Math.sin(a)+z*Math.cos(a)]
 }
 function edge(s,inset=0){
  const z=(half-inset)*s,wide=(2.02-inset)*s
  return [end(down,-down.finish,z),end(down,-3.21,z),[-2.1,wide],[2.1,wide],
    end(up,3.21,z),end(up,up.start,z)]
 }
 const contour=[...edge(1),...edge(-1).reverse()]
 const outline=new T.Shape(contour.map(([x,z])=>new T.Vector2(x,-z)))
 // Extend the retaining base into the hillside below the lowest corner.
 const base=new T.ExtrudeGeometry(outline,{depth,bevelEnabled:false})
 base.rotateX(-Math.PI/2);base.translate(0,-depth,0)
 const slab=new T.Mesh(base,[new T.MeshLambertMaterial({color:'#dccdb4'}),
   new T.MeshLambertMaterial({color:'#a69782'})])
 slab.applyMatrix4(g);slab.castShadow=slab.receiveShadow=true;root.add(slab)
 for(let i=-6;i<=6;i++){
  const x=.725*i,d=half+.78*Math.min(1,Math.max(0,(3.21-Math.abs(x))/1.11))
  box(g,'#beae98',x,.002,0,.018,.005,2*d-.35)
 }
 for(const s of [-1,1]){
  const side=edge(s,.055)
  for(let j=1;j<side.length;j++){
   const [a,b]=side[j-1],[x,z]=side[j]
   const frame=anchor(a,0,b,Math.atan2(z-b,x-a)/rad,g)
   const len=Math.hypot(x-a,z-b),n=Math.ceil(len/1.65)
   const beam=(color,y,h,d)=>box(frame,color,len/2,y,0,len+.05,h,d)
   beam('#958b7c',-1.32,2.82,.24)
   beam('#e2d6c0',.139,.105,.27)
   beam('#5b5449',1.083,.077,.088)
   beam('#847969',.677,.058,.058)
   // Both stair flights already supply their end post.
   for(let i=j===1?1:0;i<n;i++)box(frame,'#6e685d',i*len/n,.593,0,.072,.981,.072)
  }
 }
 // Keep the full stair width clear alongside the recessed planting bed.
 box(g,'#b29f84',0,.173,-1.56,3.76,.346,.56)
 box(g,'#f1dfc2',0,.36,-1.56,3.83,.072,.6)
 box(g,'#779c49',0,.413,-1.56,3.63,.07,.45,0,'leaves')
 for(let i=-3;i<=3;i++)shape(g,'shrub',i%2?'#8bb451':'#568747',
   i*.505,.545,-1.56,.615,i%2?.53:.41,.48,0,'leaves')
}

export function narrowStairs(){
 middleLanding()
 for(const [j,f] of flights.entries()){
  const {x,z,length,start,finish,count,steps,pad,run}=f
  const g=anchor(X(x),0,Z(z),direction(f)/rad)
  const rise=(stairLink(j,1,true)-stairLink(j,0,true))/count
  function rail(a,b,h,dh){
   const tilt=Math.atan2(dh,b-a)/rad,l=Math.hypot(b-a,dh)
   for(const s of [-1,1]){
    const at=s*(width/2-.055)
    const beam=(c,y,t,w)=>box(g,c,(a+b)/2,h+dh/2+y,at,l+.035,t,w,0,'body',tilt)
    beam('#958b7c',-.88,1.99,.24)
    beam('#e2d6c0',.139,.105,.27)
    beam('#5b5449',1.083,.077,.088)
    beam('#847969',.677,.058,.058)
    const n=Math.ceil((b-a)/1.65)
    for(let i=0;i<n;i++)box(g,'#6e685d',a+i/n*(b-a),h+.593+i/n*dh,at,.072,.981,.072)
    if(b>=length-finish-.01)box(g,'#6e685d',b,h+.593+dh,at,.072,.981,.072)
   }
  }
  // Keep the same buried foundation beneath both flights, the rest pads
  // and the short transitions to the two roads.
  const solid=(tone,start,end,h,w=width)=>box(g,tone,(start+end)/2,h-depth/2,0,end-start,depth,w)
  for(let i=0;i<count;i++){
   const a=start+i*(run+pad),y=stairLink(j,0,true)+rise*i
   rail(a,a+run,y,rise)
   const d=run/steps
   for(let k=0;k<steps;k++){
    const h=y+rise*(k+1)/steps
    solid(k%2?'#dfd1b9':'#e1d7c3',a+d*k,a+d*(k+1),h)
    box(g,'#fff5de',a+d*k+.025,h+.007,0,.053,.023,width-.31)
   }
   if(i<count-1){
    solid('#c3ac90',a+run,a+run+pad,y+rise)
    rail(a+run,a+run+pad,y+rise,0)
   }
  }
  // Only the bottom and the very top still meet a road.
  if(j===0)solid('#c5b39c',start-.745,start,stairLink(j,0,true)-.012)
  else{
   const h=stairLink(j,1,true)
   solid('#dfd5bc',length-finish,length-finish+1.17,h-.009)
   solid('#ae9c83',length-finish+1.17,length+.44,h-.034,width+.31)
  }
 }
}
